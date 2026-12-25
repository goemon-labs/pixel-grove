window.pixelBatch("4201-iso",[
function(){
const corn_dog_iso = (() => {
  // アメリカンドッグ　12fps・48コマ（アイソメトリック立体）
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

  const dough = ramp("#e08a26"), crumb = ramp("#ffc250"), dark = ramp("#b8611a"), wood = ramp("#e0b376");
  const red = ramp("#e0302a"), yel = ramp("#ffd21f");
  function build(f, ph) {
    OY = 54; K = 0.82;
    const bob = Math.round(Math.sin(ph));
    const A = [3, 8, 14 + bob], B = [-5, -12, 37 + bob];
    const a = unit(sub(B, A)), v = unit([1, 1, 1]);
    const d = v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    const e1 = unit([v[0] - a[0] * d, v[1] - a[1] * d, v[2] - a[2] * d]), e2 = cross(a, e1);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), R = 10.5;
    S.chain([[A[0] - a[0] * 25, A[1] - a[1] * 25, A[2] - a[2] * 25], A], 2.6, 2.6, wood);
    const skin = (x, y, z) => { const n = noise(x / 2.2, y / 2.2, z / 2.2); return n > 0.86 ? crumb : n < 0.1 ? dark : dough; };
    S.chain([A, B], R, R, dough, skin, 1.2);
    function sauce(base, amp, shift, mat) {
      const pts = [];
      for (let s = -4; s <= L + 5; s += 1.4) {
        const over = s < 0 ? -s : s > L ? s - L : 0;
        const r = Math.sqrt(Math.max(4, R * R - over * over)) + 0.5, th = base + amp * Math.sin(s * 0.62 + shift);
        pts.push([0, 1, 2].map(k => A[k] + a[k] * s + (e1[k] * Math.cos(th) + e2[k] * Math.sin(th)) * r));
      }
      S.chain(pts, 1.7, 1.7, mat, null, 0.9);
    }
    sauce(0.42, 0.36, 0, red);
    sauce(-0.44, 0.3, 2.4, yel);
    const t = (f % 24) / 24 * (L - 4);
    const gl = s => [0, 1, 2].map(k => A[k] + a[k] * s + (e1[k] * 0.66 - e2[k] * 0.76) * (R + 0.3));
    S.line(gl(t), gl(t + 5), "#fff2c4", 5);
    S.steam([-14, 10, 22], f, 0, 15);
    S.steam([8, -16, 24], f, 0.5, 15);
    S.sparkle([-6, -14, 46 + bob], f, 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return corn_dog_iso;
},
function(){
const champon_noodles_iso = (() => {
  // 長崎ちゃんぽん　12fps・48コマ（アイソメトリック立体）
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

  const china = ramp("#e6ebf8", 0.42), band = ramp("#c8262c"), blue = ramp("#3f57a8"), soup = ramp("#f4e2b4", 0.3);
  const noodle = ramp("#f5c950"), cab = ramp("#a6d45c"), cab2 = ramp("#d8ee98", 0.4), carrot = ramp("#f47a24"), shroom = ramp("#5a4050");
  const ebi = ramp("#ec6430"), ebiW = ramp("#ffc7a0", 0.35), squid = ramp("#f4ecf4", 0.35), squidL = ramp("#c9b8d4"), pink = ramp("#ff6f96"), kama = ramp("#fff6ee", 0.3);
  function build(f, ph) {
    OY = 46; K = 0.95;
    S.cyl(0, 0, -19, -13, 11, 13, china);
    S.ell(0, 0, 0, 24, 24, 18, china, (x, y, z, nx, ny, nz) => {
      if (nz > 0.99) return soup;
      if (z < -5 && z > -8.5) return band;
      const a = Math.atan2(y, x) * 24;
      if (z < -1.5 && z > -4 && ((a % 7) + 7) % 7 < 3.5) return blue;
      return china;
    }, 0);
    const rim = [];
    for (let i = 0; i <= 48; i++) rim.push([Math.cos(i / 48 * TAU) * 23.4, Math.sin(i / 48 * TAU) * 23.4, 0.6]);
    S.chain(rim, 1.8, 1.8, china);
    for (let i = 0; i < 6; i++) {
      const u = -15 + i * 6;
      S.chain(bez(P(u - 3, 6 + (i % 2) * 4, 0), P(u + 2, 16 - Math.abs(u) * 0.4, 3), P(u + 5, 5 - (i % 3) * 2, 0)), 1.3, 1.3, noodle);
    }
    const veg = (x, y, z) => { const n = noise(x / 3, y / 3, z / 2); return n > 0.72 ? cab2 : cab; };
    S.ell(...P(-9, -3, 2), 9, 9, 7, cab, veg);
    S.ell(...P(8, -4, 2), 10, 10, 6.5, cab, veg);
    S.ell(...P(-1, -5, 6), 9, 9, 7, cab2, veg);
    for (let i = 0; i < 9; i++) {
      const u = -12 + (i * 11) % 25, w = -8 + (i * 7) % 12, z = 12.5 - Math.abs(u) * 0.25 - Math.abs(w) * 0.15;
      S.chain([P(u, w, z), P(u + 4, w + (i % 3) - 1, z + 0.6)], 0.9, 0.9, i % 2 ? carrot : kama);
    }
    S.ell(...P(-5, -8, 12), 3.5, 3.5, 2.4, shroom);
    S.ell(...P(11, 1, 9), 3.5, 3.5, 2.4, shroom);
    const curve = bez(P(10, 4, 7), P(13, -5, 22), P(1, -2, 14), 10);
    S.chain(curve, 4.2, 2.2, t => (Math.floor(t * 9) % 3 === 2 ? ebiW : ebi), null, 1.1);
    S.slab(P(1, -2, 14), [-1, 1, 0], [0, 0, 1], [[0, 0], [6, 3], [4, -1], [6, -3]], 2, ebi);
    S.chain(bez(P(-15, 1, 4), P(-16, -5, 17), P(-7, 0, 11)), 3.6, 3, squid, (x, y, z) => ((Math.floor((x - y) / 2.4) + Math.floor(z / 2.4)) % 2 ? squid : squidL));
    for (const k of [P(-6, 11, 3), P(9, 10, 3)]) {
      S.slab(k, [1, -1, 0], [-0.25, -0.25, 1], [[-6, 0], [-5, 4.5], [-2, 6.5], [2, 6.5], [5, 4.5], [6, 0]], 3.4, kama,
        (x, y, z) => {
          const u = ((x - k[0]) - (y - k[1])) * 0.7071, h = z - k[2];
          return u * u + h * h * 1.1 > 20 ? pink : kama;
        });
    }
    S.steam(P(-13, -6, 14), f, 0, 16);
    S.steam(P(1, -10, 18), f, 0.35, 16);
    S.steam(P(15, -4, 13), f, 0.68, 17);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return champon_noodles_iso;
},
function(){
const goya_champuru_iso = (() => {
  // ゴーヤチャンプルー　12fps・48コマ（アイソメトリック立体）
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

  const clay = ramp("#dcbc86"), under = ramp("#8a4e2e"), inner = ramp("#f0dcae", 0.3), blueD = ramp("#2f5c9a"), brownD = ramp("#8a4a22");
  const gout = ramp("#4f9a2c"), gin = ramp("#d4f094", 0.4), egg = ramp("#ffc820"), tofu = ramp("#fff0c4", 0.36), sear = ramp("#dc9a3c"), pork = ramp("#c4704c"), fat = ramp("#f4bb98", 0.4), flake = ramp("#eeb084", 0.4);
  function build(f, ph) {
    OY = 52;
    S.cyl(0, 0, -9, -3, 15, 23, under);
    S.cyl(0, 0, -3, 0.5, 23.5, 24.5, clay, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return clay;
      const r = Math.hypot(x, y), a = Math.atan2(y, x) / TAU * 24;
      if (r > 19.5 && r < 22.5 && (a + 24) % 1 < 0.45) return Math.floor(a + 24) % 2 ? blueD : brownD;
      return r < 18 ? inner : clay;
    });
    const cube = (u, v, z) => {
      const c = P(u, v, z);
      S.box(c[0], c[1], c[2], 4.5, 4.5, 3.8, tofu, (x, y, zz, nx, ny, nz) => (nz > 0.9 && noise(x / 2.5, y / 2.5) > 0.55 ? sear : tofu));
    };
    const goya = (u, v, z, rot, tilt) => {
      const c = P(u, v, z);
      const arc = r => {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const a = rot + i / 8 * 3.5;
          pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + Math.sin(a - rot) * tilt]);
        }
        return pts;
      };
      S.chain(arc(7.4), 2.3, 2.3, gout, (x, y, zz) => (noise(x / 1.7, y / 1.7, zz / 1.7) > 0.8 ? gin : gout));
      S.chain(arc(4.9).map(p => [p[0], p[1], p[2] + 0.6]), 1.6, 1.6, gin);
    };
    S.ell(...P(-10, -4, 2), 7, 7, 4.5, egg);
    S.ell(...P(10, -3, 2), 8, 8, 4.5, egg);
    cube(-1, -10, 4);
    S.slab(P(-15, 3, 4), [1, -0.3, 0], [0.2, 1, 0.25], [[-5, -3], [4, -4], [6, 2], [-3, 4]], 3, pork, (x, y) => (noise(x / 2, y / 2) > 0.75 ? fat : pork));
    goya(-9, -5, 7, 2.4, 3);
    goya(10, -6, 7, 3.9, 3);
    cube(-11, 6, 4);
    S.ell(...P(0, 0, 6), 7.5, 7.5, 4.5, egg);
    S.slab(P(11, 5, 4), [1, 0.4, 0], [-0.4, 1, 0.3], [[-6, -3], [5, -3], [5, 3], [-4, 4]], 3, pork, (x, y) => (noise(x / 2, y / 2) > 0.75 ? fat : pork));
    goya(-2, 7, 6, 0.3, 2.5);
    cube(5, 11, 3);
    goya(15, 1, 5, 4.6, 2);
    const flakes = [[-11, -6, 14, 0], [1, -9, 14, 1.7], [11, -5, 14, 3.1], [-2, 3, 14, 4.4], [13, 3, 11, 5.2]];
    for (const [u, v, z, o] of flakes) {
      const lift = 2 + 2 * Math.sin(ph * 2 + o), tw = Math.sin(ph * 3 + o) * 0.7, c = P(u, v, z + lift);
      S.slab(c, [Math.cos(o), Math.sin(o), tw * 0.5], [-Math.sin(o), Math.cos(o), tw], [[-5, -0.5], [-1, -3], [4, -1.5], [3, 2], [-2, 2.5]], 1, flake);
      S.line(c, P(u + 2.5, v, z + lift), "#fff0d6", 3);
    }
    S.steam(P(-18, -3, 8), f, 0.2, 17);
    S.steam(P(17, -6, 8), f, 0.7, 17);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return goya_champuru_iso;
},
function(){
const sata_andagi_iso = (() => {
  // サーターアンダギー　12fps・48コマ（アイソメトリック立体）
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

  const paper = ramp("#eef1fb", 0.36), stripe = ramp("#d9605a"), crust = ramp("#b4601a", 0.62), crustD = ramp("#8c420e", 0.62), crack = ramp("#ffd468"), crackD = ramp("#c87418"), sugar = ramp("#fff2cc", 0.3);
  function build(f, ph) {
    OY = 51; K = 0.82; OX = 40;
    S.box(0, 0, -1.5, 20.5, 20.5, 1.5, paper, (x, y, z, nx, ny, nz) => {
      const m = Math.max(Math.abs(x), Math.abs(y));
      return nz > 0.9 && m > 15.5 && m < 18 ? stripe : paper;
    });
    function ball(c, rx, rz, spin) {
      const axis = unit([0.55 + Math.sin(spin) * 0.2, 0.55 - Math.sin(spin) * 0.2, 0.72]);
      const e1 = unit(cross([0, 0, 1], axis)), e2 = cross(axis, e1);
      S.ell(c[0], c[1], c[2], rx, rx, rz, crust, (x, y, z) => {
        const d = [(x - c[0]) / rx, (y - c[1]) / rx, (z - c[2]) / rz];
        const h = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2];
        if (h > 0.45) {
          const a = Math.atan2(d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2], d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]);
          const w = Math.sqrt(Math.max(0, 1 - h * h));
          const edge = 0.26 + 0.42 * Math.pow(Math.abs(Math.cos(a * 2 + spin)), 3);
          if (w < edge) return w < 0.13 ? crackD : crack;
          if (w < edge + 0.09) return crustD;
        }
        const n = noise(x / 1.8, y / 1.8, z / 1.8);
        return n > 0.93 ? sugar : n < 0.16 ? crustD : crust;
      });
    }
    ball(P(-11, 2, 10), 11.5, 10.5, 0.4);
    ball(P(11, 2, 10), 11.5, 10.5, 2.2);
    const hop = Math.max(0, Math.sin(ph * 2)), squash = Math.sin(ph * 2) < -0.5 ? 1 : 0;
    ball(P(Math.sin(ph) * 1.5, -2, 25 + hop * 9 - squash), 11.5 + squash, 10.5 - squash, 1.2);
    S.sparkle(P(-18, 8, 14), f, 0, "#fff6cf");
    S.sparkle(P(15, 9, 16), f, 8, "#fff6cf");
    S.sparkle(P(3, 16, 4), f, 16, "#fff6cf");
    S.sparkle(P(16, -5, 36), f, 12);
    S.sparkle(P(-17, -5, 32), f, 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sata_andagi_iso;
},
function(){
const sasa_dango_iso = (() => {
  // 笹団子　12fps・48コマ（アイソメトリック立体）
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

  const leaf = ramp("#3f9a3a"), leafD = ramp("#2f7430"), vein = ramp("#a4d868", 0.4), straw = ramp("#e2bc48"), mochi = ramp("#86ac42"), mochiH = ramp("#d8ee98", 0.3);
  function build(f, ph) {
    OY = 65; K = 0.94;
    const sway = Math.sin(ph) * 4, top = [0, 0, 56];
    const at = (u, v, z) => P(u + sway * (56 - z) / 45, v, z);
    const hang = (u, v, z) => {
      const c = at(u, v, z), t = at(u * 0.8, v * 0.8, z + 14);
      S.chain([at(0, 0, 55), t], 0.9, 0.9, straw);
      S.group(() => {
        S.ell(c[0], c[1], c[2], 6.4, 6.4, 12, leaf, (x, y, zz) => {
          const a = Math.atan2(y - c[1], x - c[0]) * 3 + (zz - c[2]) * 0.16;
          const m = ((a % 2.2) + 2.2) % 2.2;
          return m < 0.35 ? vein : m < 1.3 ? leaf : leafD;
        });
        S.chain([[c[0], c[1], c[2] + 10], t], 2.6, 1, leaf);
        S.chain([[c[0], c[1], c[2] - 10], at(u * 1.15, v * 1.15, z - 15)], 2.8, 0.8, leafD);
      });
      for (const [dz, r] of [[7, 5.6], [-1, 6.8], [-8, 5.4]]) S.cyl(c[0], c[1], c[2] + dz - 1, c[2] + dz + 1, r, r, straw);
    };
    hang(-2, -12, 30);
    hang(-15, 1, 26);
    hang(15, 1, 26);
    // 手前の開いた一本
    const c = at(0, 11, 17);
    S.chain([at(0, 0, 55), at(0, 10, 32)], 0.9, 0.9, straw);
    const open = (dir, tip) => {
      S.slab(at(dir * 4, 11, 7), [dir * 0.75, -dir * 0.75, 0.3], [-dir * 0.2, dir * 0.2, 1], [[-2, 0], [7, 4], [12, tip], [3, 16], [-4, 10]], 2, leaf,
        (x, y, z, nx, ny, nz) => (Math.abs(z - 7 - (x - y) * 0.7 * dir + 2) % 7 < 1.2 ? vein : leaf));
    };
    open(-1, 22);
    open(1, 20);
    S.ell(c[0], c[1], c[2] + 3, 6.8, 6.8, 10, mochi);
    S.ell(c[0] + 1, c[1] + 3.5, c[2] + 8, 2.4, 2.4, 3, mochiH);
    S.slab(at(0, 15, 8), [1, -1, 0], [0.2, 0.2, 1], [[-6, 4], [0, 7], [6, 4], [2, -7], [-2, -7]], 2.4, leafD,
      (x, y) => (Math.abs((x - y) * 0.7071 - at(0, 15, 8)[0] * 1.414) < 0.8 ? vein : leafD));
    S.chain([at(-8, 14, 9), at(0, 17, 8), at(8, 14, 9)], 1.3, 1.3, straw);
    S.ball(at(0, 0, 56), 4, straw);
    S.chain([at(-2, 0, 57), at(-10, 0, 62)], 1.3, 0.8, straw);
    S.chain([at(2, 0, 57), at(10, 0, 61)], 1.3, 0.8, straw);
    S.sparkle(at(5, 14, 22), f, 6, "#f4ffd0");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sasa_dango_iso;
},
function(){
const pumpkin_pie_iso = (() => {
  // パンプキンパイ　12fps・48コマ（アイソメトリック立体）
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

  const crustP = ramp("#e6a23e"), fillP = ramp("#f2801a"), cut = ramp("#d8640e"), cream = ramp("#fdf4ea", 0.28), nut = ramp("#a8601c");
  function build(f, ph) {
    OY = 56; K = 0.93;
    const b = Math.round(Math.sin(ph) * 1.5);
    const wedge = (cx, cy, z0, z1, a0, a1, r, mat) => {
      const pts = [[cx, cy], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]];
      const c = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
      const h = (z1 - z0) / 2;
      S.slab([0, 0, z0 + h], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat);
      return c;
    };
    const step = TAU / 12, gap = 1;
    S.group(() => {
      for (let i = 0; i < 12; i++) if (i !== gap) wedge(0, 0, -6, 0, i * step, (i + 1) * step, 22, crustP);
    });
    S.group(() => {
      for (let i = 0; i < 12; i++) if (i !== gap) wedge(0, 0, 0, 3, i * step, (i + 1) * step, 21, fillP);
    });
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * TAU;
      if (a > gap * step - 0.08 && a < (gap + 1) * step + 0.08) continue;
      S.ell(Math.cos(a) * 22, Math.sin(a) * 22, 2, 3, 3, 3, crustP);
    }
    S.cyl(0, 0, -7.5, -5.5, 16, 17, cut);
    // 浮いた一切れ
    const z = 21 + b, tip = P(-6, -4, 0), m = 0.9, hw = 0.42;
    const arc = [-hw, 0, hw].map(d => [tip[0] + Math.cos(m + d) * 23, tip[1] + Math.sin(m + d) * 23]);
    const tri = [tip, arc[0], arc[1], arc[2]];
    S.slab([0, 0, z], [1, 0, 0], [0, 1, 0], tri, 5, crustP);
    S.slab([0, 0, z + 4], [1, 0, 0], [0, 1, 0], tri, 3.2, fillP);
    S.chain(arc.map(p => [p[0], p[1], z + 4]), 3.2, 3.2, crustP);
    const w = Math.round(Math.sin(ph * 4) * 1.4) * 0.7;
    const cx = tip[0] + Math.cos(m) * 13, cy = tip[1] + Math.sin(m) * 13;
    S.group(() => {
      S.ell(cx, cy, z + 7, 8, 8, 3.6, cream);
      S.ell(cx + w * 0.5, cy - w * 0.5, z + 10.5, 6, 6, 3.4, cream);
      S.ell(cx + w, cy - w, z + 13.5, 3.8, 3.8, 3, cream);
      S.chain([[cx + w, cy - w, z + 15], [cx + w * 2, cy - w * 2, z + 19.5]], 1.8, 0.6, cream);
    });
    for (const [du, dv, dz] of [[-5, 4, 10], [4, 5, 9.5], [1, 3, 15]]) S.stamp([cx + (dv + du) * 0.7, cy + (dv - du) * 0.7, z + dz], ["a"], { a: "#a8601c" }, 8);
    S.steam(P(-21, -6, 16), f, 0, 15);
    S.steam(P(20, -8, 16), f, 0.5, 15);
    S.sparkle([tip[0] + 16, tip[1] + 9, z + 6], f, 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pumpkin_pie_iso;
},
function(){
const tajine_pot_dish_iso = (() => {
  // タジン鍋料理　12fps・48コマ（アイソメトリック立体）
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

  const clayT = ramp("#c4592c"), sauce = ramp("#b86416"), teal = ramp("#1f9094"), tealD = ramp("#146070"), gold = ramp("#ffc52e"), white = ramp("#fff0cc", 0.3);
  const meat = ramp("#d9861f"), bone = ramp("#f6ecd4", 0.35), lemon = ramp("#ffd834"), pith = ramp("#fff6b4", 0.25), olive = ramp("#7c9a28"), herb = ramp("#4c9a2c");
  function build(f, ph) {
    OY = 55; K = 0.82; OX = 38;
    S.cyl(0, 0, -10, 0, 18, 23, clayT, (x, y, z, nx, ny, nz) => {
      const a = (Math.atan2(y, x) / TAU * 18 + 18) % 1;
      const d = Math.abs(a - 0.5) * 6 + Math.abs(z + 5);
      return d < 2 ? (d < 0.9 ? teal : gold) : clayT;
    });
    S.cyl(0, 0, 0, 1, 20, 20, sauce);
    const rim = [];
    for (let i = 0; i <= 40; i++) rim.push([Math.cos(i / 40 * TAU) * 21.5, Math.sin(i / 40 * TAU) * 21.5, 0.8]);
    S.chain(rim, 1.8, 1.8, clayT);
    S.ell(...P(-9, -1, 4), 7.5, 7.5, 5, meat);
    S.ell(...P(7, -4, 4), 8, 8, 5.5, meat);
    S.ell(...P(-1, -8, 5), 7, 7, 5, meat);
    S.chain([P(10, -3, 7), P(15, -5, 11)], 1.4, 1.4, bone);
    S.ball(P(15.5, -5, 12), 2.2, bone);
    for (const [u, v] of [[-9, 8], [5, 7]]) {
      const c = P(u, v, 3);
      S.cyl(c[0], c[1], c[2] - 1, c[2] + 1.4, 5.6, 5.6, lemon, (x, y, z, nx, ny, nz) => {
        if (nz < 0.9) return lemon;
        const r = Math.hypot(x - c[0], y - c[1]), a = (Math.atan2(y - c[1], x - c[0]) / TAU * 6 + 6) % 1;
        return r > 4.4 ? lemon : r > 3.4 || a < 0.18 || r < 1 ? white : pith;
      });
    }
    for (const [u, v, z] of [[-2, 11, 3], [12, 3, 4], [1, 1, 8], [-14, 4, 3]]) {
      S.ell(...P(u, v, z), 2.8, 2.8, 2.5, olive);
      S.stamp(P(u - 1, v + 1.5, z + 1.5), ["a"], { a: "#e4f49a" }, 6);
    }
    for (const [u, v, z] of [[-6, 1, 9], [6, 3, 8], [2, -5, 11], [-12, -2, 9]]) S.chain([P(u, v, z), P(u + 2.5, v + 1, z + 0.5)], 1, 1, herb);
    // 持ち上がる三角帽子の蓋
    const up = 1.5 + 1.5 * Math.sin(ph), t = Math.sin(ph * 2) * 0.05;
    const c = P(6, -9, 25 + up);
    S.xf(Ry(-0.1 + t), c);
    S.group(() => {
      S.cyl(c[0], c[1], c[2], c[2] + 3, 15.5, 15, clayT);
      S.cyl(c[0], c[1], c[2] + 3, c[2] + 17, 14.5, 4, teal, (x, y, z) => {
        const h = z - c[2], a = (Math.atan2(y - c[1], x - c[0]) / TAU * 12 + 12) % 1;
        if (h < 5) return gold;
        if (h < 9) return Math.abs(a - 0.5) * 4 + Math.abs(h - 7) < 1.7 ? gold : white;
        if (h > 12.5 && h < 14.5) return gold;
        return a < 0.5 ? teal : tealD;
      });
      S.cyl(c[0], c[1], c[2] + 17, c[2] + 19, 3, 3, gold);
      S.ell(c[0], c[1], c[2] + 20, 4.2, 4.2, 2.6, gold);
    });
    S.xf(null);
    S.steam(P(-18, -4, 8), f, 0, 19);
    S.steam(P(21, -1, 8), f, 0.4, 15);
    S.steam(P(-6, -9, 12), f, 0.75, 12);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tajine_pot_dish_iso;
},
function(){
const nasi_goreng_iso = (() => {
  // ナシゴレン　12fps・48コマ（アイソメトリック立体）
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

  const plate = ramp("#e4eaf8", 0.42), dot = ramp("#3f57a8"), rice = ramp("#dc9430"), riceL = ramp("#ffce6a"), riceD = ramp("#a85c18"), chili = ramp("#d8342a"), leek = ramp("#4f9a2c");
  const eggW = ramp("#fbf8f6", 0.3), brown = ramp("#c4822c"), yolk = ramp("#ffae14"), cuc = ramp("#2f7a2c"), cucIn = ramp("#d4ee9c", 0.3), tom = ramp("#e4382a"), tomIn = ramp("#ff9a70", 0.35), cracker = ramp("#ffd4a4", 0.4);
  function build(f, ph) {
    OY = 50; K = 0.94;
    S.cyl(0, 0, -7, -3, 17, 22, plate);
    S.cyl(0, 0, -3, 0, 25, 25.5, plate, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), a = (Math.atan2(y, x) / TAU * 30 + 30) % 1;
      return nz > 0.9 && r > 21.5 && r < 24 && a < 0.45 ? dot : plate;
    });
    const fried = (x, y, z) => {
      const n = noise(x / 2, y / 2, z / 2);
      return n < 0.08 ? chili : n < 0.16 ? leek : n < 0.42 ? riceL : n > 0.78 ? riceD : rice;
    };
    const krupuk = (u, v, z, lean) => {
      const pts = [];
      for (let i = 0; i < 9; i++) pts.push([Math.cos(i / 9 * TAU) * (9 + (i % 2) * 0.8), Math.sin(i / 9 * TAU) * 8.5]);
      S.slab(P(u, v, z), [1, -1, lean], [-0.35, -0.35, 1], pts, 2, cracker, (x, y, zz) => (noise(x / 2, y / 2, zz / 2) > 0.78 ? brown : cracker));
    };
    krupuk(-11, -12, 11, 0.25);
    krupuk(11, -13, 10, -0.25);
    S.ell(0, 0, 0, 17, 17, 15, rice, (x, y, z) => (z < 0 ? null : fried(x, y, z)));
    const w = Math.round(Math.sin(ph * 4) * 1.3) * 0.8;
    S.group(() => {
      const white = (x, y, z, nx, ny, nz) => (nz < 0.55 ? brown : eggW);
      S.ell(...P(-1, 0, 14), 11, 11, 3.6, eggW, white);
      S.ell(...P(-8, 3, 12), 5, 5, 2.8, eggW, white);
      S.ell(...P(7, 2, 12.5), 5, 5, 2.8, eggW);
    });
    const k = P(w, 0, 17);
    S.ell(k[0], k[1], k[2], 6 + Math.abs(w) * 0.4, 6 + Math.abs(w) * 0.4, 5.2 - Math.abs(w) * 0.4, yolk);
    S.stamp(P(w - 3, 1, 21), ["aa", "a."], { a: "#ffffff" }, 8);
    for (const [u, v, z] of [[-21, 5, 1], [-15, 11, 2], [-7, 16, 1.5]]) {
      const c = P(u, v, z);
      S.cyl(c[0], c[1], c[2] - 1.2, c[2] + 1.2, 5.4, 5.4, cuc, (x, y, zz, nx, ny, nz) => {
        if (nz < 0.9) return cuc;
        const r = Math.hypot(x - c[0], y - c[1]);
        return r > 4.2 ? cuc : r > 1.8 ? cucIn : noise(x, y) > 0.5 ? leek : cucIn;
      });
    }
    for (const [u, v, a] of [[10, 14, 0.3], [18, 7, -0.4]]) {
      S.slab(P(u, v, 3), [1, -1, a], [-0.5, -0.5, 1], [[-6, 2], [-3, -3], [3, -3], [6, 2], [0, 4]], 4, tom,
        (x, y, z) => (noise(x / 2.5, y / 2.5, z / 2.5) > 0.82 ? tomIn : tom));
      S.line(P(u - 4, v + 2, 6), P(u + 3, v + 2, 7), "#ffd0a8", 6);
    }
    S.steam(P(-12, -8, 20), f, 0, 17);
    S.steam(P(11, -8, 20), f, 0.5, 17);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nasi_goreng_iso;
},
function(){
const raclette_cheese_iso = (() => {
  // ラクレット　12fps・48コマ（アイソメトリック立体）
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

  const dish = ramp("#6a78a8"), dishIn = ramp("#586494"), potato = ramp("#e6b650"), eye = ramp("#a87424"), pickle = ramp("#66a032");
  const cheese = ramp("#ffca2a", 0.42), cheeseL = ramp("#ffe462", 0.4), hole = ramp("#dc920c"), rind = ramp("#b06a20");
  function build(f, ph) {
    OY = 55; K = 0.94;
    S.cyl(0, 0, -8, -3, 18, 23, dish);
    S.cyl(0, 0, -3, 0, 25, 25.5, dish, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x, y) < 22 ? dishIn : dish));
    const spud = c => {
      S.ell(c[0], c[1], c[2], 7, 7, 5.5, potato, (x, y, z) => (noise(x / 1.6, y / 1.6, z / 1.6) > 0.93 ? eye : potato));
    };
    spud(P(3, 13, 5));
    spud(P(15, 2, 5));
    spud(P(-9, 13, 5));
    S.chain([P(-19, 4, 2), P(-18, 6, 12)], 2.8, 2.2, pickle);
    // 傾いた半円のチーズ
    const u = unit([-1, 1, 0]), v = unit([-0.45, -0.45, 0.77]), n = unit(cross(u, v)), o = P(-4, -5, 22);
    const half = [];
    for (let i = 0; i <= 8; i++) half.push([Math.cos(i / 8 * Math.PI) * 18, Math.sin(i / 8 * Math.PI) * 17]);
    const local = (x, y, z) => {
      const d = [x - o[0], y - o[1], z - o[2]];
      return [d[0] * u[0] + d[1] * u[1] + d[2] * u[2], d[0] * v[0] + d[1] * v[1] + d[2] * v[2]];
    };
    S.slab(o, u, v, half, 9, rind, (x, y, z, nx, ny, nz) => {
      if (nx * n[0] + ny * n[1] + nz * n[2] < 0.9) return rind;
      const [a, b] = local(x, y, z);
      if (Math.hypot(a, b * 1.06) > 16) return rind;
      for (const [ha, hb, hr] of [[9, 7, 2.6], [-2, 12, 2], [-9, 6, 2.8], [1, 6, 1.5]]) if (Math.hypot(a - ha, b - hb) < hr) return hole;
      return b < 3.5 ? cheese : cheeseL;
    });
    // とろける流れ
    const s = Math.sin(ph);
    const lip = a => [o[0] + u[0] * a + n[0] * 4, o[1] + u[1] * a + n[1] * 4, o[2] + u[2] * a + n[2] * 4];
    S.group(() => {
      S.chain([lip(-15), lip(0), lip(15)], 2.4, 2.4, cheese);
      for (const [a, l, p] of [[12, 6, 0], [6, 4, 2], [-13, 5, 4]]) {
        const c = lip(a);
        S.chain([c, [c[0], c[1], c[2] - l - Math.sin(ph + p) * 2]], 1.8, 2.2, cheese);
      }
      const from = lip(-5);
      S.chain([from, P(8, 4, 22), P(10, 7, 13 + s), P(11, 9, 7)], 4.6, 3 - s * 0.6, cheese);
      S.ell(...P(9, 9, 9), 8 + s * 0.6, 8 + s * 0.6, 3.4, cheese);
      S.chain([P(3, 14, 10), P(2, 17, 5 + s)], 1.8, 1.8, cheese);
      S.chain([P(16, 7, 9), P(19, 9, 4 - s)], 1.8, 1.6, cheese);
    });
    const from = lip(-5), mid = P(8, 4, 22), end = P(10, 7, 14);
    for (let k = 0; k < 2; k++) {
      const t = ((f % 24) / 24 + k * 0.5) % 1;
      const p = t < 0.5 ? lerp(from, mid, t * 2) : lerp(mid, end, t * 2 - 1);
      S.line([p[0] + 3, p[1] + 3, p[2] + 2], [p[0] + 3, p[1] + 3, p[2] - 1], "#fff9cc", 6);
    }
    S.stamp(P(5, 12, 13), ["aaa"], { a: "#fff9cc" }, 6);
    S.steam(P(19, -5, 14), f, 0, 19);
    S.steam(P(-21, -1, 12), f, 0.5, 9);
    S.sparkle(lip(6).map((q, i) => q + v[i] * 11), f, 2, "#ffffff");
    S.sparkle(P(14, 9, 14), f, 14, "#ffffff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raclette_cheese_iso;
},
function(){
const croquembouche_iso = (() => {
  // クロカンブッシュ　12fps・48コマ（アイソメトリック立体）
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

  const tray = ramp("#dfe4f6", 0.45), puff = ramp("#e89c30", 0.55), glaze = ramp("#b45a10"), pale = ramp("#ffd06a");
  function build(f, ph) {
    OY = 58; K = 0.95;
    S.cyl(0, 0, -5, -2, 16, 18, tray);
    S.cyl(0, 0, -2, 0, 24, 24.5, tray);
    const rings = [[18, 13, 4], [14.5, 11, 10.5], [11.5, 9, 17], [8.5, 7, 23.5], [6, 5, 30], [3.2, 3, 36], [0, 1, 42]];
    rings.forEach(([r, n, z], j) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + j * 0.5 + 0.2;
        const c = [Math.cos(a) * r, Math.sin(a) * r, z];
        S.ell(c[0], c[1], c[2], 4.6, 4.6, 4.3, puff, (x, y, zz) => (zz - c[2] > 2.6 ? glaze : zz - c[2] > 1.6 && noise(x, y) > 0.6 ? pale : puff));
      }
    });
    // 飴の糸（表面をらせん状に巻く）
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 44; i++) {
        const h = i / 44, a = h * 6.2 + k * 2.1 - 0.6, r = 22.5 * (1 - h) + 3.5, z = 4 + h * 40 + Math.sin(i * 0.8) * 1.2;
        pts.push([Math.cos(a) * r, Math.sin(a) * r, z]);
      }
      for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], (i + k * 3 - Math.floor(f / 2) + 24) % 8 < 2 ? "#fffbe0" : "#ffd83a", 6);
    }
    const bloom = (u, v, z, a, b) => {
      S.stamp(P(u, v, z), ["..ooo..", ".oaaao.", "oaayaao", "oayyyao", ".oaaao.", ".oaoao.", "..o.o.."], { o: "#8a2a50", a, y: b }, 8);
    };
    const pink = "#ff79a8", white = "#f8f2fc";
    S.chain([P(-22, 7, 1), P(-17, 13, 2)], 2, 1, ramp("#56a03a"));
    S.chain([P(21, 8, 1), P(16, 14, 2)], 2, 1, ramp("#56a03a"));
    bloom(-15, 14, 4, pink, "#ffd23a");
    bloom(14, 15, 4, white, "#ffb61e");
    bloom(9, 14, 15, pink, "#ffd23a");
    bloom(-9, 10, 23, white, "#ffb61e");
    bloom(5, 8, 32, pink, "#ffd23a");
    S.group(() => {
      for (let i = 0; i < 5; i++) S.ball([Math.cos(i * 1.2566) * 3, Math.sin(i * 1.2566) * 3, 47.5], 2.4, ramp("#f6f0fa", 0.3));
      S.ball([0, 0, 49], 2.2, ramp("#ffc52e"));
    });
    S.sparkle(P(-19, 4, 20), f, 0);
    S.sparkle(P(18, 2, 24), f, 8);
    S.sparkle(P(-12, 0, 36), f, 16);
    S.sparkle(P(10, 0, 46), f, 5);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return croquembouche_iso;
}
]);
