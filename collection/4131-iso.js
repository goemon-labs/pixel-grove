window.pixelBatch("4131-iso",[
function(){
const ryugu_palace_iso = (() => {
  // 竜宮城　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 59.1, K = 0.75;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const jade = five("#12555f", "#1d8a8a", "#2fb4a2", "#5cd8c0", "#c8fbe8"), jadeD = flat("#12555f"), jadeL = five("#1d8a8a", "#38c0ac", "#9cecd4", "#d0fff0", "#ffffff");
const vermil = five("#6e0f1e", "#b3192c", "#e23638", "#ff6a58", "#ffb0a0"), gold = five("#8a5412", "#cf8d1e", "#ffcb3d", "#ffe46a", "#fffbd0");
const lamp = flat("#ffcb3d"), lampH = flat("#fff09a"), deep = flat("#1f2a63"), navy = flat("#2f52a8");
const rock = five("#3c1f5c", "#6c6886", "#a3aac6", "#d3d9ec", "#ffffff");
const pink = ramp("#f06a9e", 0.45), orange = ramp("#f4762a", 0.45);
function build(t, S, ph) {
  S.cyl(0, 0, 0, 2.5, 25, 24, rock, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.sin(lx * 0.5 + ph) * Math.sin(ly * 0.45) > 0.55 ? jadeL : rock));
  S.box(0, 0, 4, 18, 18, 1.8, rock);
  const wall = (h, z0, z1, door) => S.box(0, 0, (z0 + z1) / 2, h, h, (z1 - z0) / 2, vermil, (lx, ly, lz, nx, ny) => {
    const u = ny > 0.5 ? lx : ly;
    if (lz > z1 - 1.5 && nx + ny > 0.5) return gold;
    if (door && ny > 0.5 && Math.hypot(u / 1.15, Math.max(0, lz - 11)) < 6) return Math.abs(u) < 0.8 ? navy : Math.abs(Math.abs(u) - 2) < 0.6 && lz < 11 && lz > 9 ? lamp : deep;
    if (door && ny > 0.5 && Math.hypot(u / 1.15, Math.max(0, lz - 11)) < 7.6) return gold;
    const m = ((u + 100) % 7);
    return Math.abs(u) < h - 1.6 && m > 2 && m < 5.4 && lz > z0 + 1.5 ? (m > 3.4 && m < 4.4 ? lampH : lamp) : vermil;
  });
  const roof = (h0, h1, z0, z1) => {
    S.box(0, 0, z0 + 0.7, h0, h0, 0.9, gold);
    S.frustum(0, 0, z0 + 1.4, z1, h0 - 0.8, h0 - 0.8, h1, h1, jade, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.99) return gold;
      const u = Math.abs(ny) > Math.abs(nx) ? lx : ly;
      const s = ((u % 4) + 4) % 4, band = (((lx - ly * 0.5 - t * 1.5) % 24) + 24) % 24;
      if (band < 4) return s < 1.2 ? jade : jadeL;
      return s < 1.2 ? jadeD : jade;
    });
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1]]) {
      S.chain([[a * (h0 - 1), b * (h0 - 1), z0 + 1], [a * (h0 + 1.5), b * (h0 + 1.5), z0 + 2.5], [a * (h0 + 2), b * (h0 + 2), z0 + 5]], 1.5, 0.9, gold);
    }
  };
  wall(13, 5, 23, true);
  roof(17, 9, 23, 29);
  wall(9, 28, 40);
  roof(13, 6, 40, 45);
  wall(6, 44, 53);
  roof(9.5, 1.2, 53, 61);
  S.cyl(0, 0, 60, 63, 1.4, 1, gold);
  S.ell(0, 0, 65, 3, 3, 3, gold);
  // 珊瑚の門
  for (const [bx, by, c] of [[-9, 23, pink], [23, -9, orange]]) {
    const sw = Math.sin(ph * 2 + bx) * 0.8, d = bx < by ? -1 : 1;
    S.chain([[bx, by, 3], [bx + d, by - d, 12], [bx - d + sw, by + d - sw, 19], [bx + sw, by - sw, 25]], 2.4, 1.5, c);
    S.chain([[bx + d * 0.6, by - d * 0.6, 10], [bx + d * 5, by - d * 5, 14], [bx + d * 5 + sw, by - d * 5 - sw, 20]], 1.8, 1.3, c);
    S.chain([[bx, by, 15], [bx - d * 4, by + d * 4, 19], [bx - d * 4 + sw, by + d * 4 - sw, 24]], 1.6, 1.2, c);
  }
  // 泡
  [[-10, 24, 0, 2.2], [25, -12, 17, 1.8], [-4, 30, 30, 1.4], [28, -2, 40, 2.2], [-20, 16, 8, 1.5]].forEach(([x, y, off, r], i) => {
    const p = ((t + off) % 48) / 48, s = Math.sin(p * 9 + i) * 1.2;
    const q = [x + s, y - s, 18 + p * 42];
    S.puff(q, r, "#c2ecff", "#3f86d8");
    S.dot(q, "#ffffff", -1, -1);
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ryugu_palace_iso;
},
function(){
const kago_palanquin_iso = (() => {
  // 駕籠　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 64.2, K = 0.863;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const lacquer = five("#141020", "#28223a", "#403856", "#625a7c", "#a8a0c4"), black = flat("#1c1628");
const gold = five("#8a5412", "#cf8d1e", "#ffcb3d", "#ffe46a", "#fffbd0"), misu = flat("#e8b93a"), misuD = flat("#a8701e");
const red = five("#6e0f1e", "#b3192c", "#d82c34", "#ff5a50", "#ffa090"), pole = five("#4a2a1e", "#7a4428", "#a8653a", "#d08f52", "#f0bf7e");
function build(t, S, ph) {
  const a = Math.sin(ph * 2) * 0.13, bob = Math.abs(Math.sin(ph * 2)) * 2.4;
  const P = [0, 0, 43 + bob];
  S.push(Rx(a), P);
  const z = bob;
  // 吊り紐
  for (const x of [-11, 11]) for (const y of [-8, 8]) S.chain([[x * 0.6, 0, 42 + z], [x, y, 30 + z]], 1.2, 1.2, pole, null, 0.9);
  // 小部屋
  S.box(0, 0, 17 + z, 13, 10, 11, lacquer, (lx, ly, lz, nx, ny) => {
    const h = lz - z;
    if (ny > 0.5) {
      if (Math.abs(lx) > 11.6 || h < 7.2) return gold;
      if (Math.abs(lx) < 9.6 && h < 27) {
        if (h > 23.5) return h > 25.8 ? gold : red;
        if (Math.abs(Math.abs(lx) - 4.5) < 0.8 && h > 16) return red;
        if (Math.hypot(Math.abs(lx) - 4.5, h - 15) < 1.9) return red;
        if (h < 9) return red;
        return Math.abs(((lx % 5) + 5) % 5 - 2.5) < 0.6 ? misuD : ((h % 2) + 2) % 2 < 0.8 ? misuD : misu;
      }
      return lacquer;
    }
    if (nx > 0.5) {
      if (Math.abs(ly) > 8.6 || h < 7.2) return gold;
      const d = Math.hypot(ly, h - 18);
      return d < 2 ? red : d < 4.6 && d > 3.4 ? gold : lacquer;
    }
    return lacquer;
  });
  // 屋根
  S.box(0, 0, 28.6 + z, 16, 13, 1, gold);
  S.prx(-15.5, 15.5, [[-12.5, 29.6 + z], [12.5, 29.6 + z], [6, 35 + z], [-6, 35 + z]], lacquer, (lx, ly) => (((lx % 5) + 5) % 5 < 1.2 ? black : lacquer));
  S.box(0, 0, 36 + z, 12, 2.2, 1.2, gold);
  // 下の台
  S.box(0, 0, 4.8 + z, 14.5, 11, 1.6, lacquer);
  for (const x of [-10, 10]) S.box(x, 0, 1.8 + z, 2.6, 9, 1.6, lacquer);
  for (const x of [-9, 0, 9]) S.ell(x, 11.4, 4.8 + z, 1.2, 0.8, 1.2, gold);
  S.pop();
  // 担ぎ棒
  S.chain([[-31, 0, 45 + bob], [-18, 0, 43 + bob], [18, 0, 43 + bob], [31, 0, 45 + bob]], 3.2, 3.2, pole, (lx) => {
    const u = Math.abs(lx);
    return (u > 27 && u < 30) || (u > 10 && u < 12.6) ? gold : pole;
  }, 2);
  // 房
  for (const [x, k] of [[-28, 0], [28, 0.8]]) {
    const d = Math.sin(ph * 2 - 1.2 - k) * 2.6, hop = Math.abs(Math.sin(ph * 4 - k)) * 1.2;
    const top = [x, 0, 41 + bob], knot = [x, d * 0.5, 35 + bob - hop];
    S.line(top, knot, "#cf8d1e", 2);
    S.ell(knot[0], knot[1], knot[2], 2.4, 2.4, 2.4, gold);
    S.push(Rx(d * 0.11), knot);
    S.cyl(knot[0], knot[1], knot[2] - 10, knot[2] - 1, 3.6, 1.4, red, (lx, ly) => (((Math.atan2(ly - knot[1], lx - x) * 4 + 30) % 1) < 0.22 ? gold : red));
    S.pop();
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kago_palanquin_iso;
},
function(){
const school_bus_iso = (() => {
  // スクールバス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40.4, OY = 54.5, K = 0.852;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const body = five("#8a4a14", "#d8901c", "#ffc62c", "#ffdc55", "#fff4a8"), dark = five("#141020", "#28223a", "#38324c", "#524a68", "#8a82a4");
const glass = five("#2f52a8", "#3f86d8", "#6fbcf0", "#a8e0ff", "#e8fbff"), glint = flat("#e8fbff"), skin = flat("#f8c8a4"), hair = flat("#7a4428"), eye = flat("#251728");
const tire = five("#100c18", "#1c1826", "#302c3c", "#48445a", "#6c687e"), hub = ramp("#c8cee2"), lamp = flat("#fff09a"), redOn = flat("#ff6a58"), redOff = flat("#8a1426");
const stop = five("#6e0f1e", "#b3192c", "#e23638", "#ff6a58", "#ffb0a0"), white = flat("#ffffff");
function build(t, S, ph) {
  const bob = t % 8 < 4 ? 0 : 1;
  S.push(null, [0, 0, 0], [0, 0, bob]);
  // 車体（前は右下の +x 側）
  S.box(-5, 0, 19, 21, 11, 11.5, body, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(ly) < 6 && lx < 13 && lx > -23 ? white : body;
    if ((lz > 14.4 && lz < 16) || (lz > 11.2 && lz < 12.4)) return dark;
    if (ny > 0.5 && lz > 18.5 && lz < 27.5) {
      const u = ((lx + 25) % 8.4 + 8.4) % 8.4;
      if (lx > 9) return lx < 14.5 && lz > 9 ? glass : body;
      if (u < 1.6) return dark;
      const k = Math.floor((lx + 25) / 8.4);
      if (k % 2 === 1) {
        const d = Math.hypot(u - 4.8, lz - 21.5);
        if (d < 2.4) return lz > 22.3 ? hair : Math.abs(u - 4) < 0.6 && Math.abs(lz - 21.6) < 0.7 ? eye : skin;
      }
      return u - (lz - 18.5) * 0.5 > 3.4 && u - (lz - 18.5) * 0.5 < 4.6 ? glint : glass;
    }
    if (nx > 0.5 && lz > 19 && lz < 28 && Math.abs(ly) < 9.4) return Math.abs(ly) < 0.7 ? dark : Math.abs(ly - (lz - 23) - 4) < 0.9 ? glint : glass;
    return body;
  });
  S.prx(-25, 15, [[-10, 30], [10, 30], [7, 33.5], [-7, 33.5]], white);
  // ボンネットと前面
  S.box(20, 0, 13.5, 4.5, 10.5, 6, body, (lx, ly, lz, nx) => {
    if (nx > 0.5) {
      if (Math.abs(ly) < 4.5 && lz < 16) return Math.floor(lz) % 2 ? dark : hub;
      if (Math.abs(Math.abs(ly) - 7.5) < 1.7 && lz > 11 && lz < 15) return lamp;
      return body;
    }
    return lz > 14.4 && lz < 16 ? dark : body;
  });
  S.box(25.5, 0, 8.5, 1.8, 11.5, 2, hub);
  S.box(-26.5, 0, 9, 1.2, 11, 2, hub);
  // 屋根の点滅灯
  const on = t % 16 < 8;
  S.ell(13, 6, 34, 2.4, 2.4, 2.4, on ? redOn : redOff);
  S.ell(-23, 6, 34, 2.4, 2.4, 2.4, on ? redOff : redOn);
  S.spark(on ? [13, 6, 39] : [-23, 6, 39], 1, "#ff6a58", "#fff09a");
  // 停止板
  const u = t % 48;
  const open = u < 10 ? 0 : u < 18 ? (u - 10) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
  const w = 1 + 5.6 * open, cx = 2 + w, cz = 15.5, y = 11.5 + open * 2.5;
  S.box(2, (11 + y) / 2, cz, 0.8, (y - 11) / 2 + 0.6, 0.8, hub);
  S.pry(y, y + 1.4, [[cx - w * 0.45, cz - 6.4], [cx + w * 0.45, cz - 6.4], [cx + w, cz - 2.8], [cx + w, cz + 2.8], [cx + w * 0.45, cz + 6.4], [cx - w * 0.45, cz + 6.4], [cx - w, cz + 2.8], [cx - w, cz - 2.8]], stop,
    (lx, ly, lz) => (open > 0.7 && Math.abs(lz - cz) < 1.3 && Math.abs(lx - cx) < w * 0.68 ? white : open > 0.7 && Math.hypot(lx - cx, Math.abs(lz - cz) - 3.8) < 1.1 ? ((lz > cz) === (t % 8 < 4) ? lamp : redOff) : stop));
  S.pop();
  // 車輪
  for (const x of [-16, 17]) for (const s of [-1, 1]) {
    const c = [x, s * 10.5, 7.5];
    S.push(Rx(Math.PI / 2), c);
    S.cyl(c[0], c[1], c[2] - 2.6, c[2] + 2.6, 7.4, 7.4, tire, (lx, ly, lz) => {
      const dx = lx - c[0], dy = ly - c[1], d = Math.hypot(dx, dy);
      if (Math.abs(lz - c[2]) < 2.5 || d > 4.6) return tire;
      if (d < 1.5) return lamp;
      const q = ((Math.atan2(dy, dx) + s * ph * 3) / (Math.PI * 2) * 3 + 30) % 1;
      return q < 0.28 ? tire : hub;
    });
    S.pop();
  }
  // 排気
  for (let k = 0; k < 2; k++) {
    const p = ((t + k * 12) % 24) / 24;
    S.puff([-28 - p * 6, 5, 6 + p * 5], 1 + p * 1.4, "#d3d9ec", "#a3aac6");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return school_bus_iso;
},
function(){
const mochi_pounding_set_iso = (() => {
  // 杵と臼　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 34.4, OY = 61.7, K = 0.802;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const wood = five("#4a2a1e", "#7a4428", "#a8653a", "#c9874a", "#f0bf7e"), grain = five("#3a2018", "#5a3424", "#874e2e", "#a8653a", "#d08f52");
const pale = five("#8a5230", "#c4884a", "#e0a868", "#f0c488", "#fce4b4"), inner = flat("#4a2a1e"), inner2 = flat("#6b3a24");
const mochi = five("#8a86a8", "#c2c6da", "#eceefa", "#ffffff", "#ffffff"), hoop = ramp("#5a3424");
function build(t, S, ph) {
  const u = t % 24;
  const lift = u < 3 ? 0 : u < 15 ? (u - 3) / 12 : u < 20 ? 1 : u < 22 ? 0.55 : 0.1;
  const hit = u < 3 ? [1, 0.8, 0.5][u] : u === 23 ? 0.5 : 0;
  // 臼
  const bark = (lx, ly, lz) => {
    const q = ((Math.atan2(ly, lx) * 5.5 + Math.sin(lz * 0.4) + 40) % 1);
    return q < 0.14 ? grain : wood;
  };
  S.cyl(0, 0, 0, 8, 18, 14.5, wood, bark);
  S.cyl(0, 0, 8, 25, 15, 20.5, wood, (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.9) {
      const d = Math.hypot(lx, ly);
      return d > 16.6 ? pale : d > 13.5 ? inner2 : inner;
    }
    return lz > 19 && lz < 21.5 ? hoop : bark(lx, ly, lz);
  });
  // 餅
  const mw = 11.5 + hit * 3.8, mh = 6.5 - hit * 3.2;
  S.ell(0, 0, 25, mw, mw, mh, mochi);
  if (hit > 0) for (const s of [-1, 1]) S.ell(s * (mw + 0.5), -s * (mw + 0.5) * 0.6, 26, 1.5 + hit * 2, 1.5 + hit * 2, 1.8, mochi);
  // 杵
  const U = [0.707, -0.707, 0], th = lift * 0.7, L = 27;
  const P = [U[0] * L, U[1] * L, 37];
  const H = [P[0] - U[0] * L * Math.cos(th), P[1] - U[1] * L * Math.cos(th), P[2] + L * Math.sin(th) - hit * 2.6];
  S.chain([H, [P[0] + U[0] * 5, P[1] + U[1] * 5, P[2] - 5 * Math.sin(th)]], 2.5, 2.5, pale, null, 1.6);
  S.push(Rax(0.707, 0.707, 0, th), H);
  S.cyl(H[0], H[1], H[2] - 8.5, H[2] + 8.5, 6.4, 6.4, pale, (lx, ly, lz, nx, ny, nz) => {
    if (Math.abs(nz) > 0.9) return Math.abs(Math.hypot(lx - H[0], ly - H[1]) - 3.2) < 0.7 ? wood : pale;
    return Math.abs(Math.abs(lz - H[2]) - 6) < 1 ? wood : pale;
  });
  S.pop();
  // 衝撃と湯気
  if (u < 4) {
    const r = u * 2;
    S.spark([-18 - r, 6 + r * 0.4, 34 + r], u < 2 ? 2 : 1, "#ffcb3d", "#fff09a");
    S.spark([8 + r * 0.6, -20 - r, 32 + r], u < 2 ? 2 : 1, "#ffcb3d", "#fff09a");
    S.line([-12 - r * 0.7, 10, 33 + r], [-16 - r, 14, 36 + r * 1.4], "#ffcb3d");
  }
  for (let k = 0; k < 3; k++) {
    const p = ((t + 46 + k * 3) % 24) / 24;
    if (p < 0.75) S.puff([(k === 2 ? 12 : -12 - k * 3) - p * 2, (k === 2 ? -4 : 6) + k, 31 + p * 22 - k * 3], 1.2 + Math.sin(p * 4) * 1.7, "#ffffff", "#a3aac6");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mochi_pounding_set_iso;
},
function(){
const pasta_machine_iso = (() => {
  // 手回しパスタマシン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 35.3, OY = 60.9, K = 0.852;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const steel = five("#3c3a5c", "#72709a", "#b4bcd6", "#dce2f2", "#ffffff"), steelD = five("#2e2a48", "#4e4c70", "#80809e", "#a3aac6", "#d3d9ec");
const dough = five("#8a5412", "#cf8d1e", "#ffc83a", "#ffdc66", "#fff09a"), noodle = five("#a86a14", "#d89c28", "#ffd04a", "#ffe478", "#fff6b0");
const black = five("#100c18", "#201c2c", "#38344a", "#545070", "#9a98b4"), gold = flat("#ffcb3d"), streak = flat("#e0a020");
function build(t, S, ph) {
  const grow = (t % 24) / 24;
  // 台座の固定具
  for (const x of [-15, 15]) {
    S.box(x, 0, 1.5, 4.8, 11, 1.5, steelD);
    S.box(x, -1, 8, 3.2, 7, 6, steel);
  }
  // 生地
  S.box(0, -1, 47, 9.5, 2, 11, dough, (lx, ly, lz) => {
    for (let k = 0; k < 4; k++) {
      const z = 57 - ((t + k * 12) % 48) * 0.42;
      if (Math.abs(lz - z - (lx * 0.1)) < 0.7 && Math.abs(lx - (k % 2 ? 3 : -4)) < 2.6) return streak;
    }
    return dough;
  });
  // ローラー（横向きの円柱二本）
  for (const [y, z] of [[0, 34], [0, 23]]) {
    const c = [0, y, z];
    S.push(Ry(Math.PI / 2), c);
    S.cyl(c[0], c[1], c[2] - 12.5, c[2] + 12.5, 5.6, 5.6, steel, (lx, ly) => {
      const q = ((Math.atan2(ly - c[1], lx - c[0]) / (Math.PI * 2) * 8 + t / 6) % 1 + 1) % 1;
      return q < 0.22 ? steelD : steel;
    });
    S.pop();
  }
  S.box(0, 4.6, 28.5, 12.5, 1.2, 1, gold);
  // 側板
  for (const x of [-15, 15]) {
    S.prx(x - 2.6, x + 2.6, [[-8, 12], [8, 12], [8, 36], [5, 41], [-5, 41], [-8, 36]], steel, (lx, ly, lz, nx) => {
      if (nx > 0.5) {
        const d = Math.min(Math.hypot(ly, lz - 23), Math.hypot(ly, lz - 34));
        return d < 1.3 ? steel : d < 2.6 ? steelD : steel;
      }
      return steel;
    });
  }
  // 細麺
  for (let i = 0; i < 6; i++) {
    const x = -10 + i * 4, len = 16 + Math.sin(grow * Math.PI * 2 + i * 0.9) * 5 - (i % 2) * 2;
    const pts = [];
    for (let j = 0; j <= 6; j++) {
      const q = j / 6;
      pts.push([x + Math.sin(j * 1.3 - ph * 2 + i) * 1.1 * Math.min(1, j / 2), 3 + q * len * 0.55, 20 - Math.min(18, q * len * 1.25)]);
    }
    S.chain(pts, 1.5, 1.35, noodle, null, 1.1);
  }
  // 回るハンドル
  const a = ph * 2, c = [19.5, 0, 28];
  const K2 = [24, Math.cos(a) * 10, 28 - Math.sin(a) * 10];
  S.ell(c[0], c[1], c[2], 2.6, 3.8, 3.8, steelD);
  S.chain([[20, 0, 28], [21.5, K2[1], K2[2]]], 1.7, 1.7, steel, null, 1.1);
  S.chain([[21.5, K2[1], K2[2]], [28, K2[1], K2[2]]], 2.9, 2.9, black, null, 1);
  S.dot([28, K2[1], K2[2] + 2], "#d3d9ec");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pasta_machine_iso;
},
function(){
const bee_smoker_iso = (() => {
  // 養蜂の燻煙器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 34.8, OY = 60.9, K = 0.802;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const steel = five("#3c3a5c", "#72709a", "#b4bcd6", "#e0e6f4", "#ffffff"), steelD = five("#2e2a48", "#4e4c70", "#80809e", "#a3aac6", "#d3d9ec");
const leather = five("#4a2a1e", "#7a4428", "#a8653a", "#c4804a", "#e8ac70"), leatherD = five("#3a2018", "#5a3424", "#7a4428", "#96582f", "#c4884a");
const wood = five("#6b3a24", "#a8653a", "#d08f52", "#e8ae70", "#fcd8a4"), brass = five("#8a5412", "#cf8d1e", "#ffcb3d", "#ffe46a", "#fffbd0"), hole = flat("#251728");
function build(t, S, ph) {
  const sq = Math.max(0, Math.sin(ph * 3));
  // 台
  S.cyl(0, 0, 0, 4, 14.5, 14.5, steelD);
  // ふいご（右側へ張り出す）
  const w = 14 - sq * 5.5, x0 = 12.5;
  for (let i = 0; i < 5; i++) {
    const a = x0 + w * i / 5, ridge = i % 2 === 0;
    S.box(a + w / 10, 0, 19, w / 10 + 0.15, ridge ? 7 : 5.2, ridge ? 14 : 12, ridge ? leather : leatherD);
  }
  S.box(x0 + w + 1.6, 0, 19, 1.7, 8, 16, wood, (lx, ly, lz, nx) => (nx > 0.5 && Math.hypot(ly, Math.abs(lz - 19) - 11) < 1.4 ? hole : wood));
  S.box(x0, 0, 19, 1.4, 7, 14, leatherD);
  // 本体の筒
  S.cyl(0, 0, 3, 34, 11.5, 11.5, steel, (lx, ly, lz) => (Math.abs(lz - 8) < 1 || Math.abs(lz - 29) < 1 ? (((Math.atan2(ly, lx) * 4 + 40) % 1) < 0.14 ? steel : steelD) : steel));
  // 熱よけの針金
  for (let i = 0; i < 6; i++) {
    const a = -0.3 + i * 0.44, x = Math.cos(a) * 13.6, y = Math.sin(a) * 13.6;
    S.chain([[x, y, 10], [x, y, 28]], 0.8, 0.8, steelD, null, 0.7);
  }
  for (const z of [14, 23]) {
    const ring = [];
    for (let i = 0; i <= 12; i++) { const a = -0.35 + i * 0.205; ring.push([Math.cos(a) * 14, Math.sin(a) * 14, z]); }
    S.chain(ring, 0.8, 0.8, steelD, null, 0.8);
  }
  // ふたと尖った注ぎ口
  S.cyl(0, 0, 33, 36.5, 12.6, 12.6, steel);
  S.cyl(0, 0, 36.5, 46, 11.5, 5, steel);
  S.chain([[0, 0, 44], [-4, 4, 50], [-9, 9, 53]], 5, 2.6, steel, null, 1);
  S.ell(-10.2, 10.2, 53.6, 1.5, 1.5, 1.5, hole);
  S.ell(5, 9, 39, 1.8, 1.8, 1.8, brass);
  // 煙の玉
  for (let k = 0; k < 3; k++) {
    const p = ((t + 44 - k * 16) % 48) / 48;
    const q = Math.sin(p * Math.PI * 0.9) * 4;
    const pos = [-10 - q + p * p * 26, 10 + q - p * p * 26, 58 + p * 13 - p * p * 6];
    const r = 1.6 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.75) * 3.4;
    S.puff(pos, r, "#ffffff", "#a3aac6");
    S.puff([pos[0], pos[1], pos[2] - r * 0.4], r * 0.4, "#d3d9ec", "#d3d9ec");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bee_smoker_iso;
},
function(){
const saiun_cloud_iso = (() => {
  // 彩雲　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 36.8, OY = 65.6, K = 0.639;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const white = five("#8d86b4", "#c6c4e4", "#eceefc", "#ffffff", "#ffffff");
const hues = [["#b0488c", "#e070a8", "#ffa4cc", "#ffc8e0"], ["#b88430", "#e8b840", "#ffe470", "#fff4b0"], ["#4a9838", "#78c850", "#b4ee70", "#dcfcac"],
  ["#20907c", "#40c4ac", "#80ecd0", "#c0fbe8"], ["#4a88c8", "#78b8ec", "#b0e4ff", "#d8f4ff"], ["#7a5cc0", "#a488e4", "#d0b4ff", "#e8d8ff"]].map((c) => five(c[0], c[1], c[2], c[3], "#ffffff"));
function build(t, S, ph) {
  const d = Math.sin(ph) * 1.6, b = Math.sin(ph * 2) * 1.1;
  const cloud = (list, cx, cz, baseZ) => {
    for (const [u, v, z, r] of list) {
      // u は画面の横方向、v は手前方向
      const x = cx + u * 0.707 + v * 0.707, y = -cx - u * 0.707 + v * 0.707;
      S.cut(x, y, cz + z, r, r, r * 0.86, [0, 0, -1, -(baseZ)], white, (lx, ly, lz, nx, ny, nz) => {
        const view = (nx + ny + nz) * 0.577, low = lz - baseZ;
        const flow = ((lx - ly) * 0.7 - lz * 0.8) / 6.5 - t / 8;
        const i = ((Math.floor(flow) % 6) + 6) % 6;
        if (view < 0.68 || low < 7) return hues[i];
        if (view < 0.8 && ((Math.floor(lx) + Math.floor(lz)) & 1)) return hues[i];
        return white;
      });
    }
  };
  cloud([[-18, -2, 0, 10], [-5, -3, 7, 14], [11, -2, 1, 11], [21, 0, -3, 7], [-26, 2, -4, 6], [0, 6, -1, 10]], d * 0.707, 40 + b, 32 + b);
  cloud([[-15, 6, 0, 6.5], [-7, 8, 2, 7.5], [1, 9, 0, 5], [-21, 7, -1, 4]], -d * 0.707, 16 - b, 13 - b);
  cloud([[13, 6, 0, 5.5], [20, 8, 1, 6], [26, 8, -1, 3.5]], -d * 0.3, 17, 14);
  [[-32, -4, 58, 0], [18, -22, 62, 8], [14, 2, 22, 16], [30, -26, 46, 4], [-28, 14, 24, 12]].forEach(([x, y, z, o]) => {
    const u = (t + o) % 24;
    if (u < 12) S.spark([x, y, z], u < 3 || u > 8 ? 1 : 2, "#fff09a");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return saiun_cloud_iso;
},
function(){
const frost_columns_iso = (() => {
  // 霜柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39.2, OY = 57.7, K = 0.841;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const soil = five("#140e18", "#2a1c24", "#44302c", "#5e4234", "#8a6448"), soilL = five("#2a1c24", "#4a2a1e", "#7a4428", "#96582f", "#c4884a");
const clod = five("#2a1c24", "#4a2a1e", "#6b3a24", "#8a5230", "#d08f52");
const ice = five("#2f52a8", "#4a9ade", "#96dcf8", "#d4f4ff", "#ffffff"), iceL = five("#3f86d8", "#8fd4f4", "#e0f8ff", "#ffffff", "#ffffff"), iceD = five("#1f2a63", "#2f6ab8", "#5cb4e8", "#a8e0ff", "#e8fbff");
function build(t, S, ph) {
  const grit = (lx, ly, lz) => {
    const h = Math.sin(Math.floor(lx / 3) * 12.9 + Math.floor(ly / 3) * 7.7 + Math.floor(lz / 2.5) * 4.1) * 43758.5;
    const r = h - Math.floor(h);
    return r > 0.84 ? soilL : soil;
  };
  S.box(0, 0, 4, 19, 19, 4, soil, grit);
  const cols = [
    [-12, -12, 30, 0, -1], [-1, -13, 37, 1, 1], [10, -12, 27, 2, 0],
    [-13, -1, 24, 3, -1], [-3, -3, 31, 4, 1], [8, -2, 22, 5, 1], [14, -7, 18, 6, 0],
    [-12, 10, 15, 7, -1], [0, 8, 18, 8, 0], [11, 9, 13, 9, 1], [-3, 15, 9, 10, 0]
  ];
  cols.forEach(([x, y, h, k, lean]) => {
    const grow = Math.sin(ph - k * 0.5) * 1.6 + 1.6;
    const top = 8 + h + grow;
    const shine = Math.floor(t / 4) === k;
    S.box(x, y, (8 + top) / 2, 2.6, 2.6, (top - 8) / 2, shine ? iceL : ice, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return shine ? iceL : ice;
      const u = nx > 0.5 ? ly - y : lx - x;
      if (shine) return iceL;
      if (u > -1.4 && u < -0.3) return iceL;
      if (u > 0.9 && ((lz + k * 3) % 11 + 11) % 11 > 2) return iceD;
      return ice;
    });
    S.ell(x + lean * 0.6, y - lean * 0.6, top + 1.5, 4, 4, 2.6, clod, (lx, ly, lz) => (Math.sin(lx * 1.9) * Math.sin(ly * 2.3 + lz) > 0.5 ? soil : clod));
    S.ell(x + lean * 0.6 + 1.6, y - lean * 0.6, top + 3.4, 1.8, 1.8, 1.6, soilL);
    if (shine) S.spark([x + 2.8, y + 2.8, top - 8], 2, "#c2ecff");
  });
  for (const [x, y, r] of [[-15, 17, 3], [6, 17, 3.5], [17, 16, 2.6], [17, 2, 3], [18, -16, 2.4]]) S.ell(x, y, 8.5, r, r, r * 0.7, clod);
  S.spark([-22, 12, 34], Math.floor(t / 6) % 3 === 0 ? 2 : 1, "#c2ecff");
  S.spark([14, -24, 46], Math.floor(t / 6) % 3 === 1 ? 2 : 1, "#c2ecff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return frost_columns_iso;
},
function(){
const endoscope_iso = (() => {
  // 内視鏡　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 34.5, OY = 59.3, K = 0.841;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const rubber = five("#0e0a16", "#1c1828", "#353046", "#514a68", "#8a82a4"), ring = five("#1c1828", "#38344c", "#5c5876", "#807c9a", "#b4b0cc");
const body = five("#141020", "#28243a", "#48445e", "#6c6886", "#b4b0cc"), steel = five("#3c3a5c", "#72709a", "#b4bcd6", "#e0e6f4", "#ffffff");
const red = five("#6e0f1e", "#b3192c", "#e23638", "#ff6a58", "#ffc0b0"), blue = five("#12365f", "#2f52a8", "#3f86d8", "#6fbcf0", "#e8fbff"), teal = ramp("#38c0ac");
function build(t, S, ph) {
  const bend = Math.sin(ph);
  const tip = [-12 + bend * 4, -8 - bend * 4, 40 - Math.abs(bend) * 2 + bend * 2];
  const d0 = [-0.45 + bend * 0.35, 0.45 - bend * 0.35, 0.75 - Math.abs(bend) * 0.15], dl = Math.hypot(...d0);
  const d = d0.map((v) => v / dl);
  const at = (k) => [tip[0] + d[0] * k, tip[1] + d[1] * k, tip[2] + d[2] * k];
  // 黒くしなやかな管（床を大きく回って立ち上がる）
  const c1 = bez([13, -13, 9], [26, 4, -2], [12, 30, 3], [-6, 20, 3], 16);
  const c2 = bez([-6, 20, 3], [-24, 10, 3], [-20, -8, 10], at(-14), 16);
  const c3 = bez(at(-14), at(-9), at(-7), at(-3), 6);
  const path = c1.concat(c2.slice(1), c3.slice(1));
  S.chain(path, 3.4, 3.4, rubber, null, 1.3);
  for (let i = 3; i < c2.length - 1; i += 3) S.ell(c2[i][0], c2[i][1], c2[i][2], 3.7, 3.7, 1.4, ring);
  // 手元の操作部
  S.box(13, -14, 20, 5.5, 6, 13, body, (lx, ly, lz, nx, ny) => (ny > 0.5 && Math.abs(lx - 13) < 3.4 && lz > 9 && lz < 14 ? teal : body));
  S.box(13, -14, 34, 4, 4.5, 2, body);
  S.chain(bez([13, -14, 35], [13, -14, 46], [16, -17, 49], [21, -22, 49], 10), 3, 2.3, rubber, null, 1.2);
  // 丸いノブ
  const knob = (x, z, r, a, y) => {
    const c = [x, y, z];
    S.push(Rx(Math.PI / 2), c);
    S.cyl(c[0], c[1], c[2] - 1.8, c[2] + 1.8, r, r, steel, (lx, ly, lz) => {
      const dx = lx - x, dy = ly - y, q = Math.hypot(dx, dy);
      if (Math.abs(lz - z) > 1.6) {
        const an = Math.atan2(dy, dx) + a;
        if (q > r * 0.7) return ((an / (Math.PI * 2) * 8 + 80) % 1) < 0.35 ? body : steel;
        if (Math.cos(an) > 0.93) return red;
        return q < r * 0.45 ? body : steel;
      }
      return steel;
    });
    S.pop();
  };
  knob(14, 25, 7, bend * 2.2, -6.5);
  knob(20, 13, 4.6, -bend * 3, -6);
  S.ell(13, -13, 37, 2.4, 2.4, 2.4, red);
  // 光
  for (let k = -2; k <= 2; k++) {
    const q = [d[0] + k * 0.24, d[1] - k * 0.24, d[2]];
    for (let r = 6; r < 15 - Math.abs(k) * 2; r++) {
      if ((r + t) % 4 < 2) S.dot([tip[0] + q[0] * r, tip[1] + q[1] * r, tip[2] + q[2] * r], r < 10 ? "#fff09a" : "#ffcb3d");
    }
  }
  // 先端のレンズ
  S.chain([at(-4), at(1)], 4.6, 4.6, steel, null, 1);
  S.ell(...at(3.4), 3.1, 3.1, 3.1, blue);
  S.dot(at(5.5), "#ffffff", -1, -1);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return endoscope_iso;
},
function(){
const ventilator_machine_iso = (() => {
  // 人工呼吸器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 45.9, OY = 61.3, K = 0.734;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const shell = five("#4a4668", "#8a8eb0", "#c8cee4", "#eceffa", "#ffffff"), shellD = five("#38345a", "#5c5a80", "#8a8eb0", "#b4bcd6", "#e0e6f4");
const tire = five("#100c18", "#201c2c", "#38344a", "#545070", "#9a98b4"), screen = flat("#141a44"), grid = flat("#2e3668"), wave = flat("#8fdc6a");
const cyan = flat("#6fbcf0"), amber = flat("#ffcb3d"), green = flat("#8fdc6a"), greenD = flat("#2e7a3a"), black = flat("#251728");
const bel = five("#12365f", "#2458a0", "#3f86d8", "#6fbcf0", "#c2ecff"), belD = five("#0e1c48", "#1f2a63", "#2f52a8", "#3f7ac8", "#8fb8ec");
const hose = five("#12365f", "#2660a8", "#3f9ad8", "#78c8f0", "#d8f4ff"), clear = five("#4a7ab0", "#8ab8dc", "#c2e4f8", "#e8f8ff", "#ffffff");
function build(t, S, ph) {
  const br = (1 - Math.cos(ph * 2)) / 2;
  // 台車
  for (const [x, y] of [[-12, -9], [-12, 14], [19, -9], [19, 14]]) S.ell(x, y, 3, 2.8, 2.8, 3, tire);
  S.box(3.5, 2.5, 7, 18, 13.5, 1.6, shell);
  S.box(-5, -4, 19, 4, 4, 11, shellD);
  // 本体と画面
  S.box(-3, -5, 42, 15, 8, 14, shell, (lx, ly, lz, nx, ny) => {
    if (ny > 0.5) {
      const u = lx + 3;
      if (lz > 38 && lz < 54 && Math.abs(u) < 13) {
        if (lz > 52.6 || lz < 39.4 || Math.abs(u) > 11.8) return black;
        const i = ((u + 12 + t) % 24) / 24;
        const y = i < 0.1 ? 46 + i * 55 : i < 0.35 ? 51.5 - (i - 0.1) * 22 : i < 0.5 ? 46 - (i - 0.35) * 30 : 44;
        if (Math.abs(lz - y) < 1.1) return wave;
        if (lz < 41.5 && u < -4) return cyan;
        if (lz < 41.5 && u > 3 && u < 8) return amber;
        return ((u + 24) % 6 < 1) ? grid : screen;
      }
      if (Math.hypot(u + 9, lz - 33) < 2) return t % 16 < 8 ? green : greenD;
      if (Math.hypot(u + 3, lz - 33) < 2) return amber;
      const d = Math.hypot(u - 7, lz - 33);
      if (d < 3.6) return Math.abs((u - 7) * Math.sin(ph) + (lz - 33) * Math.cos(ph)) < 0.9 && (lz - 33) > -0.6 ? black : d > 2.6 ? shellD : shell;
    }
    return shell;
  });
  // 蛇腹（呼吸で伸び縮み）
  const top = 16 + br * 9, n = 7, h = (top - 9) / n;
  for (let i = 0; i < n; i++) S.cyl(13, 7, 9 + i * h, 9 + (i + 1) * h, i % 2 ? 5 : 6.8, i % 2 ? 5 : 6.8, i % 2 ? belD : bel);
  S.cyl(13, 7, top, top + 3, 7.4, 7.4, shell);
  // 青い蛇腹管
  const path = bez([-17, -3, 36], [-32, 2, 34], [-24, 18, -2], [-8, 17, 11], 22).concat(bez([-8, 17, 11], [2, 17, 18], [2, 7, 13], [8, 7, 13], 8).slice(1));
  S.chain(path, 3.2, 3.2, hose, null, 1.2);
  for (let i = 2; i < path.length - 2; i += 3) S.ell(path[i][0], path[i][1], path[i][2], 3.8, 3.8, 1.7, belD);
  // 透明な送気筒とマスク
  const tube = bez([-12, -5, 56], [-20, -2, 68], [-30, 8, 62], [-28, 12, 49], 16);
  S.chain(tube, 2, 2, clear, null, 1);
  const m = tube[Math.floor((t % 24) / 24 * 16)];
  S.puff(m, 1.6, "#3f86d8", "#3f86d8");
  S.cyl(-28, 12, 41, 50, 6, 2.2, clear);
  S.cyl(-28, 12, 39, 41.5, 6.6, 6.6, ramp("#38c0ac"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ventilator_machine_iso;
}
]);
