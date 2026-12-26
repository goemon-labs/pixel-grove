window.pixelBatch("5851-iso",[
function(){
const tombo_beads_iso = (() => {
  // 模様入りのとんぼ玉　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 59, K = 0.83;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const glass = [ramp("#2f68c8"), ramp("#d02432"), ramp("#2f9446")];
  const white = ramp("#f4f6ff", 0.3), yellow = ramp("#ffcb3d", 0.4), orange = ramp("#f08a24", 0.4), cream = ramp("#fff09a", 0.3);
  const shine = flat("#ffffff"), pale = flat("#cbe8ff"), hole = flat("#2a1530"), rim = flat("#d9c8ee");
  const beads = [
    { p: [-9, -9, 34], mat: glass[0], flower: true, pet: white, mid: yellow, off: 0.4 },
    { p: [-3, 16, 14], mat: glass[1], flower: false, pet: white, mid: cream, off: 1.7 },
    { p: [16, -3, 14], mat: glass[2], flower: true, pet: cream, mid: orange, off: 2.9 }
  ];
  const R = 14;
  const spots = [[0, -0.05], [1.57, 0.5], [3.14, -0.1], [4.71, 0.45], [0.8, 0.75], [3.9, 0.7]];
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    beads.forEach((b, n) => {
      const roll = Math.round(1.4 * Math.sin(ph + n * 2.1));
      const marks = spots.slice(0, b.flower ? 4 : 6).map(([lon, lat]) => {
        const a = lon + ph + b.off;
        const c = [Math.cos(a) * Math.cos(lat), Math.sin(a) * Math.cos(lat), Math.sin(lat)];
        const u = [-Math.sin(a), Math.cos(a), 0];
        const v = [-Math.cos(a) * Math.sin(lat), -Math.sin(a) * Math.sin(lat), Math.cos(lat)];
        return { c, u, v };
      });
      const pos = [b.p[0] + roll, b.p[1] - roll, b.p[2]];
      S.ball(pos, R, b.mat, (lx, ly, lz, nx, ny, nz) => {
        const h = 0.18 * nx + 0.61 * ny + 0.77 * nz;
        if (h > 0.965) return shine;
        if (nz > 0.94 && nx < -0.05) return nz > 0.975 ? hole : rim;
        for (const m of marks) {
          if (nx * m.c[0] + ny * m.c[1] + nz * m.c[2] < 0.6) continue;
          const a = (nx * m.u[0] + ny * m.u[1] + nz * m.u[2]) * R, c = (nx * m.v[0] + ny * m.v[1] + nz * m.v[2]) * R;
          if (b.flower) {
            if (Math.hypot(a, c) < 1.9) return b.mid;
            for (let k = 0; k < 5; k++) {
              const q = k * TAU / 5 + 1.57;
              if (Math.hypot(a - Math.cos(q) * 3.4, c - Math.sin(q) * 3.4) < 2.1) return b.pet;
            }
          } else {
            const d = Math.hypot(a, c);
            if (d < 1.2) return b.mid;
            if (d < 3) return b.pet;
          }
        }
        if (h < -0.05 && nz < -0.35 && ny > 0) return pale;
        return b.mat;
      });
    });
    const tw = t % 16;
    if (tw < 6) S.spark(66, 17, tw < 3 ? tw + 1 : 6 - tw, ink("#ffffff"), ink("#ffcb3d"));
    if ((t + 8) % 16 < 4) S.spark(12, 29, 2, ink("#ffffff"), ink("#7cbcf6"));
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tombo_beads_iso;
},
function(){
const fishing_boat_flags_iso = (() => {
  // 大漁旗の漁船　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 61, K = 0.76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const hullW = ramp("#e6eaf6", 0.45), hullR = ramp("#d02432"), blue = ramp("#3f86e0"), deck = ramp("#cc8d4b"), mast = ramp("#a5652f");
  const red = ramp("#d02432"), redD = ramp("#a3162a"), gold = ramp("#ffcb3d", 0.4), goldD = ramp("#cf8d1e"), blueD = ramp("#2a55b0"), white = ramp("#ffffff", 0.3);
  const sea = ramp("#3f86e0"), seaL = ramp("#7cbcf6"), foam = flat("#cbe8ff"), glass = ramp("#7cbcf6"), rope = ink("#3b3e58"), port = ramp("#5a5f78");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const bob = Math.round(1.4 * Math.sin(ph * 2));
    // 海
    S.prism(2, 0, 5, [[-21, -11], [20, -11], [30, -3], [30, 5], [20, 12], [-21, 12], [-25, 6], [-25, -5]], sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.6 + Math.sin((x - y) * 0.6 + ph * 4) ? foam : sea;
      const w = Math.sin(x * 0.42 - y * 0.2 + ph * 4) + Math.sin(y * 0.55);
      return w > 1.35 ? foam : w > 0.6 ? seaL : sea;
    });
    S.rot(Rz(0), [0, 0, 0], [0, 0, bob]);
    // 船体
    S.prism(2, 4, 8, [[-19, -7], [13, -8], [23, 0], [13, 8], [-19, 7]], hullR);
    S.prism(2, 8, 16, [[-21, -9], [13, -10], [28, 0], [13, 10], [-21, 9]], hullW, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(y) < 7.6 && x < 16 ? deck : hullW;
      if (z < 11) return blue;
      if (ny > 0.5 && Math.hypot(((x + 17) % 9) - 4, z - 13.2) < 1.5 && x > -17) return port;
      return hullW;
    });
    // 操舵室
    S.box(-13, 0, 21.5, 6.5, 6.5, 5.5, hullW, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return blue;
      if (z > 20 && z < 25 && ((ny > 0.5 && ((x + 19) % 6) > 1.5) || (nx > 0.5 && Math.abs(y) < 4.5))) return glass;
      return hullW;
    });
    // 帆柱と旗
    S.rod([-7, 0, 16], [-7, 0, 57], 1.3, 1.3, mast);
    S.rod([17, 0, 16], [17, 0, 55], 1.3, 1.3, mast);
    S.line([-7, 0, 56], [-21, 0, 27], rope);
    S.line([17, 0, 54], [27, 0, 17], rope);
    const flag = (x1, z1, w, h, col, dark, mark, seed) => {
      S.grp(true);
      for (let i = 0; i < w; i++) {
        const wave = Math.sin(i * 0.55 - ph * 4 + seed);
        const yy = Math.round(wave * Math.min(2.2, i * 0.25));
        const tone = Math.cos(i * 0.55 - ph * 4 + seed) > 0.35 ? dark : col;
        S.box(x1 - i - 0.5, yy, z1 - h / 2, 0.55, 0.8, h / 2, tone, (x, y, z) => {
          const mx = i - w / 2, my = z - (z1 - h / 2);
          if (mark === "sun" && mx * mx + my * my < 22) return mx * mx + my * my < 7 ? white : gold;
          if (mark === "band" && Math.abs(my) < 1.5) return white;
          if (mark === "wave" && Math.abs(my - 2 * Math.sin(i * 0.8)) < 1.2) return red;
          return tone;
        });
      }
      S.grp(false);
    };
    flag(-8, 57, 18, 14, red, redD, "sun", 0);
    flag(16, 55, 17, 13, gold, goldD, "wave", 2);
    flag(-8, 42, 15, 10, blue, blueD, "band", 4);
    flag(16, 41, 15, 10, red, redD, "band", 1);
    S.prism(1, -0.7, 0.7, [[17, 55], [27, 57 + Math.round(Math.sin(ph * 4))], [17, 61]], gold);
    S.off();
    // 船首のしぶき
    const at = S.at(28, 4, 7);
    for (let k = 0; k < 8; k++) {
      const u = ((t + k * 5) % 16) / 16;
      S.puff(at[0] - 2 + Math.round(u * (3 + (k % 4) * 2)), at[1] + Math.round(3 - Math.sin(u * Math.PI) * (6 + (k % 3) * 3)), u < 0.5 ? 1.4 : 0.6, ink("#ffffff"), ink("#2a55b0"));
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fishing_boat_flags_iso;
},
function(){
const newsstand_kiosk_iso = (() => {
  // 街角の新聞スタンド　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 45, OY = 53, K = 0.78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const stone = ramp("#bcc4d8"), green = ramp("#23703c"), greenL = ramp("#3aa34a"), wood = ramp("#cc8d4b"), paper = ramp("#efe0bc", 0.4), band = ramp("#d02432");
  const cream = ramp("#fff8e4", 0.35), litC = ramp("#fff09a", 0.25), darkC = ramp("#4a2416"), gold = ramp("#ffcb3d", 0.4), glow = flat("#fff09a"), white = flat("#ffffff");
  const covers = ["#d02432", "#3f86e0", "#ffcb3d", "#74cc55", "#d46ab8", "#f08a24", "#4fc9c8", "#ec3d3c"].map(h => ramp(h, 0.45));
  function still(S) {
    S.box(0, 0, 3, 18, 18, 3, stone);
    S.box(0, 19, 8, 14, 2, 1.2, wood);
    S.box(19, 0, 8, 2, 14, 1.2, wood);
  }
  function move(t, S) {
    const open = t < 30 ? 1 : t < 36 ? 1 - (t - 30) / 6 : t < 42 ? 0 : (t - 42) / 6;
    const lit = open > 0.8;
    const wall = (x, y, z, nx, ny) => {
      const u = ny > 0.5 ? x : nx > 0.5 ? -y : null;
      if (u === null || Math.abs(u) > 12.5 || z < 10 || z > 30) return green;
      if (Math.abs(z - 19.5) < 1 || Math.abs(z - 10.5) < 1) return wood;
      const col = Math.floor((u + 12.5) / 5), fx = (u + 12.5) % 5, row = z > 19.5 ? 1 : 0, h = z - (row ? 20.5 : 11.5);
      if (fx > 0.7 && h < 7.4) {
        const c = covers[(col + row * 3 + (ny > 0.5 ? 0 : 5)) % covers.length];
        return h > 4 && h < 6 && fx > 1.7 && fx < 4 ? cream : h < 1.6 ? paper : c;
      }
      return lit ? litC : darkC;
    };
    S.box(0, 0, 19, 15, 15, 13, green, wall);
    // 紙束
    for (const [x, y, hx, hy, z] of [[-11, 18, 5, 3.5, 8.5], [-10.5, 18, 4, 3, 12.5], [8, 19, 5.5, 3.5, 8.5], [19, 9, 3.5, 5, 8.5], [19, -8, 3.5, 4.5, 8.5]]) {
      S.box(x, y, z, hx, hy, 2.2, paper, (px, py, pz) => (Math.abs((hx > hy ? px - x : py - y)) < 1.1 ? band : pz - z < -0.2 && pz - z > -1.2 ? stone : paper));
    }
    // 雨よけ（上の辺を軸にぱたりと開く）
    S.rot(Rx(open * 1.95), [0, 16.5, 32]);
    S.box(0, 16.5, 23, 14, 1, 9, cream, (x, y, z) => (Math.floor((x + 14) / 4.7) % 2 ? cream : z < 17 ? green : greenL));
    S.off();
    if (lit) {
      S.rod([0, 17.5, 30], [0, 17.5, 23], 0.7, 0.7, darkC);
      S.ball([0, 18, 21.5], 3, glow);
      const p = S.at(0, 18, 21.5), r = t % 8 < 4 ? 0 : 1;
      for (const [dx, dy] of [[-5, 0], [5, 0], [-4, 3], [4, 3]]) { S.pix(p[0] + dx, p[1] + dy, white[0]); S.pix(p[0] + dx + Math.sign(dx) * r, p[1] + dy + Math.sign(dy) * r, ink("#ffcb3d")); }
    }
    // 八角屋根
    const roof = (x, y, z, nx, ny, nz) => {
      if (nz > 0.99 || nz < -0.5) return green;
      const a = (Math.atan2(y, x) + TAU + Math.PI / 8) % (TAU / 8);
      return a < 0.09 ? greenL : green;
    };
    S.pyr(0, 0, 32, 34, 8, 24, 24, Math.PI / 8, greenL);
    S.pyr(0, 0, 34, 44, 8, 23, 6, Math.PI / 8, green, roof);
    S.cyl(0, 0, 44, 46, 6, 6, greenL);
    S.ball([0, 0, 48], 3, gold);
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return newsstand_kiosk_iso;
},
function(){
const scan_document_iso = (() => {
  // 書類のスキャン取り込み　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 44, K = 0.86;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const bed = ramp("#3b3e58"), bedTop = ramp("#565b7e"), paper = ramp("#f4f6ff", 0.3), dull = ramp("#aab2c8", 0.45);
  const sky = flat("#7cbcf6"), hill = flat("#3aa34a"), sun = flat("#ffcb3d"), text = flat("#3b3e58"), head = flat("#2a55b0"), grey = flat("#6e758f");
  const barM = ramp("#3f86e0", 0.45), barL = ramp("#7cbcf6", 0.4), core = flat("#e8f8ff"), beam = flat("#7cbcf6"), lit = flat("#cbe8ff");
  const widths = [21, 17, 21, 15, 19, 11];
  function art(x, y, clean) {
    if (y > -13.5 && y < -5 && x > -10 && x < 1) {
      if (!clean) return grey;
      if (Math.hypot(x + 2.5, y + 11) < 1.6) return sun;
      return y > -9 + Math.abs(x + 5.5) * 0.8 ? hill : sky;
    }
    if (x > 2.5 && x < 10.5 && y > -13 && y < -11) return clean ? head : grey;
    if (x > 2.5 && x < 8.5 && y > -9 && y < -7) return clean ? text : grey;
    const k = Math.floor((y + 3) / 3.4);
    if (y > -3 && k >= 0 && k < 6 && (y + 3) % 3.4 < 1.5 && x > -10 && x < -10 + widths[k]) return clean ? (k === 0 ? head : text) : grey;
    return null;
  }
  function still(S) {
    S.box(0, 0, 1.5, 14.5, 18.5, 1.5, bed, (x, y, z, nx, ny, nz) => (nz > 0.5 ? bedTop : bed));
  }
  function move(t, S) {
    const sy = Math.round(15.5 * Math.sin(t * TAU / N));
    S.box(0, 0, 4, 12.5, 16, 1, paper, (x, y, z, nx, ny, nz) => {
      const clean = y < sy;
      if (nz < 0.5) return clean ? paper : dull;
      if (Math.abs(y - sy) < 2.6) return lit;
      if (clean) return art(x, y, true) || paper;
      const j = Math.floor((y + 20) / 3) % 3 - 1;
      if (Math.abs(x) > 11.4 && Math.floor((y + 20) / 2) % 2) return null;
      return art(x + j * 1.5, y, false) || dull;
    });
    // 青い光の線
    S.box(0, sy, 8, 15.5, 1.4, 1.2, barM, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(y - sy) < 0.6 ? core : barL) : barM));
    for (const sx of [-16.5, 16.5]) S.box(sx, sy, 6.5, 1.4, 2.2, 3.5, barM);
    S.line([-12.5, sy, 5.2], [12.5, sy, 5.2], beam[0]);
    const a = S.at(-16.5, sy, 11), b = S.at(16.5, sy, 11);
    S.spark(a[0], a[1] - 1, 2, core[0], beam[0]);
    S.spark(b[0], b[1] - 1, 2, core[0], beam[0]);
    // 四隅の枠
    const c = t % 12 < 6 ? barM : barL;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = dx * 16.5, y = dy * 20.5;
      S.grp(true);
      S.box(x - dx * 3.5, y, 3, 4.5, 1.5, 3, c);
      S.box(x, y - dy * 3.5, 3, 1.5, 4.5, 3, c);
      S.grp(false);
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return scan_document_iso;
},
function(){
const tortilla_press_iso = (() => {
  // トルティーヤ押し器　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 37, OY = 59, K = 0.97;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const iron = ramp("#565b7e"), ironD = ramp("#3b3e58"), steel = ramp("#8b93ad"), wood = ramp("#cc8d4b"), dough = ramp("#efe0bc", 0.42), toast = ramp("#cc8d4b", 0.4);
  const gold = ink("#ffcb3d"), white = ink("#ffffff");
  function still(S) {
    for (const [x, y] of [[-11, -11], [-11, 11], [11, -11], [11, 11]]) S.ball([x, y, 3], 3.4, ironD);
    S.cyl(0, 0, 4, 11, 19, 19, iron, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      return nz > 0.5 ? (d > 16.5 ? steel : d > 14 ? ironD : iron) : iron;
    });
    S.box(-21, 0, 11, 3.5, 6, 7, steel);
    S.rod([-21, -7.5, 15], [-21, 7.5, 15], 1.8, 1.8, ironD);
  }
  function move(t, S) {
    let a, state;
    if (t < 10) { a = 0.8; state = 0; }
    else if (t < 18) { a = 0.8 * (1 - (t - 9) / 9); state = 0; }
    else if (t < 27) { a = 0; state = 1; }
    else if (t < 34) { a = 0.8 * (t - 26) / 8; state = 2; }
    else if (t < 45) { a = 0.8; state = 2; }
    else { a = 0.8; state = 0; }
    const push = t >= 18 && t < 26 && t % 4 < 2 ? -1 : 0;
    if (state === 0) S.ell(1, 0, 16, 6.5, 6.5, a < 0.2 ? 3 : 5.5, dough);
    if (state === 2) S.cyl(0, 0, 11, 12.6, 15.5, 15.5, dough, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return dough;
      for (const [sx, sy] of [[-8, 2], [-2, -8], [7, -3], [9, 6], [0, 9], [-6, -5], [2, 1]]) if (Math.hypot(x - sx, y - sy) < 1.7) return toast;
      return dough;
    });
    // 上の鉄板と柄
    S.rot(Ry(-a), [-21, 0, 15], [0, 0, push]);
    S.grp(true);
    S.box(-19, 0, 17, 4, 5, 2.4, iron);
    S.cyl(0, 0, 14, 20, 19, 18, iron, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      return nz > 0.5 ? (d > 16 ? steel : d > 9 && d < 11 ? ironD : iron) : iron;
    });
    S.grp(false);
    S.cyl(0, 0, 20, 22, 6, 5, steel);
    S.box(19, 0, 22, 6, 2.4, 1.6, steel);
    S.rod([22, 0, 22], [33, 0, 22], 3, 3.4, wood);
    S.off();
    if (t >= 18 && t < 23) {
      S.spark(66, 66, 2, white, gold);
      S.spark(10, 62, 2, white, gold);
      S.spark(43, 25, t > 20 ? 1 : 3, white, gold);
    }
    if (t >= 34 && t < 46) {
      const p = S.at(0, 0, 14);
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 4) % 12;
        S.puff(p[0] - 9 + k * 9 + Math.round(Math.sin((t + k * 3) * 0.8)), p[1] - 1 - u, 1, ink("#ffffff"), ink("#8b93ad"));
      }
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tortilla_press_iso;
},
function(){
const antibody_iso = (() => {
  // Y字の抗体　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 64, K = 0.86;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 5;
  const blue = ramp("#3560c0"), blueL = ramp("#3f86e0"), cyan = ramp("#4fc9c8"), tip = ramp("#7cbcf6"), gold = ramp("#ffcb3d", 0.4);
  const virus = ramp("#a2439c"), spike = ramp("#d46ab8"), eye = flat("#251728");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const by = Math.round(1.8 * Math.sin(ph)), bx = Math.round(1.2 * Math.sin(ph * 2));
    const move3 = [bx, -bx, by];
    const bead = (a, b, r, mat) => {
      S.grp(true);
      S.rod(a, b, r * 0.85, r * 0.85, mat);
      for (let k = 0; k <= 3; k++) S.ball([a[0] + (b[0] - a[0]) * k / 3, a[1] + (b[1] - a[1]) * k / 3, a[2] + (b[2] - a[2]) * k / 3], r, mat);
      S.grp(false);
    };
    S.rot(Rz(0), [0, 0, 0], move3);
    for (const s of [-1, 1]) {
      bead([s * 4.6, 0, -1], [s * 4.6, 0, 19], 4.7, s < 0 ? blueL : blue);
      bead([s * 4.6, 0, 19], [s * 17, -s * 1, 37], 4.7, s < 0 ? blueL : blue);
      bead(s < 0 ? [-9, 5, 18] : [12, 1, 18], s < 0 ? [-20, 6, 34] : [23, 0, 33], 3.6, cyan);
    }
    S.box(0, 0, 8, 6, 1.6, 1.2, gold);
    S.box(0, 0, 14, 6, 1.6, 1.2, gold);
    S.off();
    // 異物をつかまえる
    for (const [dir, lag] of [[-1, 0], [1, 24]]) {
      const u = (t + lag) % 48;
      const at = [dir * 19 + bx, -dir * 1 - bx, 41 + by];
      let x = at[0], y = at[1], z = at[2] + 6, r = 6.4, show = true;
      if (u >= 24 && u < 30) r = 6.4 - (u - 23) * 0.8;
      else if (u >= 30 && u < 34) show = false;
      else if (u >= 34) { const k = (48 - u) / 14; x += dir * 3 * k; z -= 15 * k; r = 5.2; }
      if (show) {
        const spin = ph * 2 * dir;
        S.grp(true);
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + spin;
          S.rod([x, y, z], [x + Math.cos(a) * (r + 2.2), y + Math.sin(a) * (r + 2.2), z], 1.3, 0.9, spike);
        }
        for (const [dx, dy, dz] of [[0, 0, 1], [0.5, 0.5, 0.7], [-0.6, 0.3, 0.7]]) S.ball([x + dx * (r + 1), y + dy * (r + 1), z + dz * (r + 1)], 1.4, spike);
        S.grp(false);
        S.ball([x, y, z], r, virus);
        if (r > 4) {
          const f = r * 0.62;
          S.dot(x + f - 2, y + f + 2, z + 1, eye[0]); S.dot(x + f + 1.5, y + f - 1.5, z + 1, eye[0]);
          S.line([x + f - 1, y + f + 1, z - 2], [x + f + 1, y + f - 1, z - 2], eye[0]);
        }
      }
      // 先端の爪
      S.rod([at[0] - 5, at[1], at[2] - 3], [at[0] - 5.8, at[1], at[2] + 5], 2.4, 1.4, tip);
      S.rod([at[0] + 5, at[1], at[2] - 3], [at[0] + 5.8, at[1], at[2] + 5], 2.4, 1.4, tip);
      const c = S.at(x, y, z);
      if (u < 8) {
        const d = 5 + u;
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + 0.3;
          S.spark(c[0] + Math.round(Math.cos(a) * d * 1.3), c[1] + Math.round(Math.sin(a) * d), u < 5 ? 1 : 0, ink("#ffffff"), ink("#ffcb3d"));
        }
      }
      if (u >= 30 && u < 34) S.spark(c[0], c[1], u - 28, ink("#ffffff"), ink("#4fc9c8"));
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return antibody_iso;
},
function(){
const space_suit_iso = (() => {
  // 白い船外活動服　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 64, K = 0.89;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 4;
  const suit = ramp("#dfe4f4", 0.52), suit2 = ramp("#bcc4d8"), pack1 = ramp("#8b93ad"), dark = ramp("#5a5f78"), orange = ramp("#f08a24"), red = ramp("#d02432");
  const visor = ramp("#e0a020", 0.5), shine = flat("#fff09a"), white = flat("#ffffff"), panel = ramp("#565b7e"), rimM = ramp("#5a5f78", 0.4);
  const lamps = [[ink("#ff7a62"), ink("#6e0f1e")], [ink("#b9ec7a"), ink("#23703c")], [ink("#cbe8ff"), ink("#2a55b0")]];
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const by = Math.round(1.5 * Math.sin(ph * 2));
    S.rot(mul(Ry(0.2 * Math.sin(ph)), Rz(0.5 * Math.sin(ph) - 0.12)), [0, 0, 24], [0, 0, by]);
    // 背負い装置
    S.box(0, -8.5, 27, 10.5, 4.5, 12, pack1);
    S.box(-6, -8.5, 40, 2, 2, 2, dark);
    // 脚と靴
    for (const s of [-1, 1]) {
      S.grp(true);
      S.rod([s * 5, 0, 17], [s * 7.5, 1, 6], 4.6, 4.1, suit);
      S.grp(false);
      S.rod([s * 6.9, 0.7, 9], [s * 7.3, 0.9, 7], 4.9, 4.9, orange);
      S.ell(s * 8, 2.5, 3.5, 4.8, 6.2, 3.6, pack1);
      S.box(s * 8, 2.5, 0.8, 4.6, 5.8, 0.9, dark);
    }
    // 胴
    S.grp(true);
    S.ell(0, 0, 25, 10.5, 8, 12, suit);
    S.cyl(0, 0, 15, 22, 8.6, 9, suit);
    S.grp(false);
    S.cyl(0, 0, 16.5, 19, 9.2, 9.2, pack1);
    S.box(0, 8, 17.7, 2.2, 1.6, 1.6, ramp("#ffcb3d", 0.4));
    // 腕
    for (const s of [-1, 1]) {
      const wave = s > 0 ? 3 * Math.sin(ph * 2) : -2 * Math.sin(ph * 2);
      const sh = [s * 9, 0, 31], el = [s * 16, 2, 25], hd = [s * 19.5, 4, 31 + wave];
      S.grp(true);
      S.rod(sh, el, 4.4, 3.9, suit);
      S.ball(el, 3.9, suit);
      S.rod(el, hd, 3.9, 3.3, suit);
      S.grp(false);
      S.rod([s * 12.5, 1.2, 28], [s * 14, 1.6, 26.6], 4.8, 4.8, red);
      S.ball([hd[0] + s * 0.6, hd[1], hd[2] + 2], 3.8, pack1);
    }
    // 胸の装置
    const blink = (t >> 3) % 3;
    S.box(0, 8.4, 25.5, 6.5, 2, 4.2, suit2, (x, y, z, nx, ny) => {
      if (ny < 0.5) return suit2;
      if (z > 25.5 && z < 28.2) for (let k = 0; k < 3; k++) if (Math.abs(x - (k - 1) * 3.8) < 1.3) return flat(k === blink ? "#ffffff" : ["#ff7a62", "#74cc55", "#3f86e0"][k]);
      if (z < 24 && z > 22.6 && Math.abs(x) < 4.5) return panel;
      return suit2;
    });
    // ヘルメット
    S.cyl(0, 0, 34, 38, 9, 9, pack1);
    S.ball([0, 0, 47], 12.5, suit, (x, y, z, nx, ny, nz) => {
      const d = nx * 0.12 + ny * 0.96 + nz * 0.0;
      if (d > 0.66) {
        const hx = nx + 0.34, hz = nz - 0.34;
        if (hx * hx + hz * hz < 0.03) return white;
        if (nz < -0.28 + nx * 0.5 && nz > -0.4 + nx * 0.5) return shine;
        return visor;
      }
      return d > 0.56 ? rimM : suit;
    });
    S.ell(-12.3, 0, 46, 2, 4, 4, pack1);
    S.ell(12.3, 0, 46, 2, 4, 4, pack1);
    S.ball([0, 0, 60], 1.6, blink === 0 ? red : pack1);
    S.off();
    for (const [x, y, o] of [[12, 16, 0], [68, 60, 12], [68, 15, 24], [12, 62, 36]]) {
      const u = (t + o) % 48;
      if (u < 8) S.spark(x, y, u < 4 ? 2 : 1, ink("#ffffff"), ink("#7cbcf6"));
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return space_suit_iso;
},
function(){
const flight_stick_iso = (() => {
  // 飛行操縦スティック　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 58, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 4;
  const body = ramp("#4a4e70"), top = ramp("#6a7096"), black = ramp("#34364e"), grip = ramp("#40425e"), red = ramp("#d02432"), gold = ramp("#ffcb3d", 0.4), steel = ramp("#bcc4d8"), green = ramp("#4fc9c8", 0.4);
  const lamp = [ink("#b4f2ea"), ink("#2a92a0"), ink("#262838")];
  function still(S) {
    S.box(0, 0, 1.5, 19, 19, 1.5, black);
    S.pyr(0, 0, 3, 10, 4, 26, 23.5, 0, body, (x, y, z, nx, ny, nz) => (nz > 0.5 ? top : body));
    S.cyl(12, 12, 10, 12, 3, 3, red);
    S.cyl(4, 14.5, 10, 12, 2.6, 2.6, gold);
    S.box(14, -5, 10.5, 2.4, 7, 0.7, black);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    S.box(14, -5 + Math.round(5 * Math.sin(ph)), 12, 2.6, 1.8, 1.4, green);
    // 付け根の灯
    const dir = Math.atan2(Math.cos(ph * 2) * 0.8, Math.sin(ph));
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10;
      const d = Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir)));
      const c = d < 0.45 ? 0 : d < 1.2 ? 1 : 2;
      const x = Math.cos(a) * 12.5, y = Math.sin(a) * 12.5;
      S.cyl(x, y, 10, 11, 1.7, 1.7, flat(["#b4f2ea", "#2a92a0", "#262838"][c]));
      if (c === 0) { const p = S.at(x, y, 12); S.spark(p[0], p[1], 2, ink("#ffffff"), ink("#4fc9c8")); }
    }
    S.cyl(0, 0, 10, 13, 8.5, 7, black);
    S.cyl(0, 0, 13, 15.5, 6.5, 5.2, grip);
    S.rot(mul(Ry(0.27 * Math.sin(ph)), Rx(-0.2 * Math.sin(ph * 2))), [0, 0, 13]);
    S.cyl(0, 0, 13, 25, 3.2, 3.2, steel);
    S.cyl(0, 0, 24, 27, 6.5, 6.5, gold);
    S.grp(true);
    S.cyl(0, 0, 27, 39, 5.2, 5.8, grip);
    S.ell(0, 0, 40, 6.2, 7, 5.5, grip);
    S.box(0, 0, 43, 4.6, 5, 4, grip);
    S.grp(false);
    for (const z of [29.5, 32.5, 35.5]) S.line([-3.5, 5, z], [4.5, 3.5, z], ink("#251728"));
    S.box(-1, 6.5, 37, 2.2, 2.4, 3.2, red);
    S.cyl(0, 0, 47, 48.5, 3.6, 3.6, steel);
    S.ball([0, 0, 50], 2.6, black);
    S.ball([3.6, 3.6, 46], 1.8, red);
    S.off();
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return flight_stick_iso;
},
function(){
const morning_kitchen_iso = (() => {
  // 朝日の台所　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 52, K = 0.78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 6;
  const wallA = ramp("#efe0bc", 0.35), wallB = ramp("#f4e8c8", 0.3), floor = ramp("#cc8d4b", 0.45), frame = ramp("#a5652f"), top = ramp("#bcc4d8"), cab = ramp("#cc8d4b"), steel = ramp("#8b93ad");
  const red = ramp("#d02432"), redD = ramp("#a3162a"), green = ramp("#3aa34a"), black = ramp("#3b3e58"), pot = ramp("#cf8d1e"), white = ramp("#f4f6ff", 0.3), gold = ramp("#ffcb3d", 0.4);
  const sky = [flat("#7cbcf6"), flat("#cbe8ff"), flat("#fff8e4"), flat("#fff09a")], sun = flat("#ffffff"), sunRim = flat("#ffcb3d"), tree = flat("#3aa34a"), sill = flat("#ebbd7c");
  const lightW = ramp("#fff8e4", 0.3), lightF = ramp("#ebbd7c", 0.4), water = ink("#3f86e0");
  const band = d => (d > -8 && d < -2) || (d > 2 && d < 6);
  function still(S) {
    S.box(0, 0, -1.5, 21, 21, 1.5, floor, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return frame;
      if (band(x - y * 0.7 - 14)) return lightF;
      return Math.floor((y + 40) / 6) % 2 && x > -10 ? cab : floor;
    });
    S.box(-22, -1, 14, 1, 22, 17, wallA, (x, y, z, nx) => {
      if (nx < 0.5) return wallA;
      const u = y - 4;
      if (Math.abs(u) < 11 && z > 15 && z < 29) {
        if (Math.abs(u) > 9.5 || z < 16.4 || z > 27.6 || Math.abs(u) < 0.6 || Math.abs(z - 22) < 0.6) return frame.slice();
        const d = Math.hypot(u + 4.5, z - 24.5);
        if (d < 2.4) return sun;
        if (d < 3.4) return sunRim;
        if (z < 19.5 + Math.sin(u * 0.8) * 1.4) return tree;
        return sky[z > 25 ? 0 : z > 22 ? 1 : z > 19 ? 2 : 3];
      }
      if (band(y + z * 0.8 - 20)) return lightW;
      return z < 17 && (Math.floor((y + 40) / 4) + Math.floor(z / 4)) % 2 ? wallB : wallA;
    });
    S.box(0, -22, 14, 21, 1, 17, wallB, (x, y, z) => (z < 14 && (Math.floor((x + 40) / 4) + Math.floor(z / 4)) % 2 ? wallA : wallB));
    S.box(-20.5, 4, 14.5, 1.6, 11, 0.8, sill);
    // 吊り棚の鉢
    S.box(8, -19, 21, 9, 2.5, 0.8, frame);
    S.cyl(3, -19, 22, 26, 2, 2.4, red);
    S.ball([3, -19, 28], 2.8, green);
    S.cyl(10, -19, 22, 27, 2.2, 2.2, white);
    S.cyl(10, -19, 27, 28.4, 2.4, 2.4, gold);
    // 流し台
    S.box(-14.5, 0, 5, 6.5, 20, 5, cab, (x, y, z, nx) => {
      if (nx < 0.5) return cab;
      const u = (y + 20) % 10;
      if (u < 1) return frame;
      return u > 7 && z > 4.5 && z < 7.5 ? black : cab;
    });
    S.box(-14.5, 0, 11, 7, 20.5, 1, top, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x + 14) < 4.6 && Math.abs(y - 9) < 6 ? (Math.abs(x + 14) < 3.4 && Math.abs(y - 9) < 4.8 ? steel : white) : top));
    // 蛇口
    S.rod([-19.5, 9, 12], [-19.5, 9, 19], 1.1, 1.1, white);
    S.rod([-19.5, 9, 19], [-13.5, 9, 19], 1.1, 1.1, white);
    S.rod([-13.5, 9, 19], [-13.5, 9, 17], 1, 1, steel);
    // コンロ
    S.box(-14, -9, 12.6, 5.5, 6.5, 0.8, black);
    // 小さな台と果物
    S.box(11, 9, 5.5, 6, 6, 0.9, frame);
    for (const [x, y] of [[6.5, 4.5], [15.5, 4.5], [6.5, 13.5], [15.5, 13.5]]) S.box(x, y, 2.4, 0.9, 0.9, 2.4, frame);
    S.ball([9, 8, 9], 2.6, red);
    S.ball([13, 10, 9], 2.6, gold);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    // 赤いやかん
    S.ell(-14, -9, 17.5, 5.8, 5.8, 4.6, red);
    S.cyl(-14, -9, 13.4, 16, 5, 5.6, redD);
    S.rod([-12, -5, 17], [-9.5, -1.5, 21.5], 1.8, 1, red);
    S.cyl(-14, -9, 21.6, 23, 2.4, 2, black);
    S.ball([-14, -9, 24], 1.4, gold);
    S.chain([[-16.5, -12.5, 20], [-16, -12, 25], [-14, -9, 27], [-12, -6, 25], [-11.5, -5.5, 20]], 0.9, 0.9, black, 0.9);
    // 水滴
    const d = t % 12;
    if (d < 5) { S.dot(-13.5, 9, 16 - d, water); S.dot(-13.5, 9, 15 - d, ink("#7cbcf6")); }
    // 吊り鍋
    const sw = 1.4 * Math.sin(ph);
    S.box(-7, -20, 29.5, 4, 1.5, 0.8, steel);
    S.line([-7, -18, 29], [-7 + sw * 2, -18, 21], ink("#3b3e58"));
    S.cyl(-7 + sw * 2, -18, 13, 20, 3.6, 4.8, pot);
    S.cyl(-7 + sw * 2, -18, 20, 21.2, 5.2, 5.2, gold);
    // カーテン
    for (const s of [-1, 1]) {
      S.grp(true);
      for (let k = 0; k < 7; k++) {
        const u = k / 6;
        const sway = 2.2 * u * Math.sin(ph * 2 - u * 2.5 + (s > 0 ? 0.8 : 0));
        for (let i = 0; i < 3; i++) {
          const y = 4 + s * (11.5 - i * 2.1 + Math.sin(u * Math.PI) * 1.6) + sway;
          S.box(-20.2 + (i % 2) * 0.6, y, 29 - k * 2.2, 0.8, 1.1, 1.25, k === 6 ? gold : i === 1 ? redD : red);
        }
      }
      S.grp(false);
    }
    S.rod([-20, -11, 30.5], [-20, 19, 30.5], 0.9, 0.9, frame);
    // 湯気
    const p = S.at(-9, -1, 23);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      S.puff(p[0] + 1 + Math.round(u * 3 + Math.sin(u * TAU + k) * 2), p[1] - 2 - Math.round(u * 15), 1 + u * 1.5, ink("#ffffff"), ink("#8b93ad"));
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return morning_kitchen_iso;
},
function(){
const updraft_vent_iso = (() => {
  // 上昇気流の吹き出し口　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 61, K = 0.79;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const buffer = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len).fill(-1e9), oid: new Int16Array(len) });
  const base = buffer(), work = buffer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階（暗→明）の色。影は紫寄り、光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), dark = [36, 20, 52], light = [255, 248, 224];
    return [mix(b, dark, d), mix(b, dark, d * 0.5), b, mix(b, light, 0.3), mix(b, light, 0.62)].map(pack);
  }
  const ink = h => pack(rgb(h));
  const flat = h => new Array(5).fill(ink(h));
  const OUT = ink("#251728");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let list = [], marks = [], tm = null, tt = null, serial = 0, group = 0;
  function add(o) {
    let M = o.M || null, T = o.T || null;
    if (tm) {
      if (M) { T = plus(app(tm, T), tt); M = mul(tm, M); }
      else { M = tm; T = tt; }
    }
    o.M = M; o.T = T; o.id = group || ++serial;
    o.bc = M ? plus(app(M, o.c), T) : o.c;
    list.push(o);
  }
  function world(p) { return tm ? plus(app(tm, p), tt) : p; }
  function screen(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }

  const S = {
    rot(M, pivot, move) { // pivot を中心に回し、move だけ平行移動する
      tm = M; const p = app(M, pivot), m = move || [0, 0, 0];
      tt = [pivot[0] - p[0] + m[0], pivot[1] - p[1] + m[1], pivot[2] - p[2] + m[2]];
    },
    off() { tm = null; tt = null; },
    grp(on) { group = on ? ++serial : 0; }, // まとめた部品の間には境界線を引かない
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add({ k: 0, pl, c: [x, y, z], h: [hx, hy, hz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prism(axis, a0, a1, pts, mat, pat) { // axis の方向へ伸ばした凸多角柱（pts は残り2軸の座標）
      const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9], hi = [-1e9, -1e9];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1, n = [0, 0, 0];
        n[u] = ey / l; n[v] = -ex / l;
        pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
        for (let k = 0; k < 2; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
      });
      const e = [0, 0, 0]; e[axis] = 1;
      pl.push(e[0], e[1], e[2], a1, -e[0], -e[1], -e[2], -a0);
      const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2; c[u] = (lo[0] + hi[0]) / 2; c[v] = (lo[1] + hi[1]) / 2;
      const hh = [0, 0, 0]; hh[axis] = (a1 - a0) / 2; hh[u] = (hi[0] - lo[0]) / 2; hh[v] = (hi[1] - lo[1]) / 2;
      add({ k: 0, pl, c, h: hh, r: Math.hypot(hh[0], hh[1], hh[2]), mat, pat });
    },
    pyr(x, y, z0, z1, n, r0, r1, turn, mat, pat) { // n角すい台
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0], cs = Math.cos(Math.PI / n), h = z1 - z0;
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = (r0 - r1) * cs, l = Math.hypot(nx, ny, nz);
        const px = x + Math.cos(a) * r0 * cs, py = y + Math.sin(a) * r0 * cs;
        pl.push(nx / l, ny / l, nz / l, (nx * px + ny * py + nz * z0) / l);
      }
      const R = Math.max(r0, r1);
      add({ k: 0, pl, c: [x, y, (z0 + z1) / 2], h: [R, R, h / 2], r: Math.hypot(R, h / 2), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], h: [Math.max(r0, r1), Math.max(r0, r1), (z1 - z0) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい台（模様の座標は a が原点、z が軸）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = Math.abs(w[2]) < 0.99 ? [-w[1], w[0], 0] : [1, 0, 0];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      add({ k: 1, M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T: a, c: [0, 0, L / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], h: [Math.max(r0, r1), Math.max(r0, r1), L / 2], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], h: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      const own = !group;
      if (own) S.grp(true);
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat);
      }
      if (own) S.grp(false);
    },
    at(x, y, z) { return screen(world([x, y, z])); },
    line(a, b, c) { // 立体の表面に引く線（手前の物には隠れる）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])) * 1.5));
      for (let i = 0; i <= n; i++) {
        const w = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n], s = screen(w);
        marks.push([s[0], s[1], c, w[0] + w[1] + w[2] + 1.6]);
      }
    },
    dot(x, y, z, c) { S.line([x, y, z], [x, y, z], c); },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        S.pix(x + k, y, c); S.pix(x, y + k, c);
      }
    },
    puff(x, y, r, fill, edge) { // 縁取りつきの丸（湯気・しぶき・土ぼこり）
      const R = Math.ceil(r + 1);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) S.pix(x + i, y + j, fill);
        else if (d <= r + 0.9) S.pix(x + i, y + j, edge);
      }
    },
    stroke(pts, fill, edge) { // 画面上の折れ線（縁取りつき）
      const cells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) cells.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]);
      }
      if (edge) for (const [x, y] of cells) { S.pix(x - 1, y, edge); S.pix(x + 1, y, edge); S.pix(x, y - 1, edge); S.pix(x, y + 1, edge); }
      for (const [x, y] of cells) S.pix(x, y, fill);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function raster(items, B) {
    for (const p of items) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const M = p.M, h = p.h;
      let hx = h[0], hy = h[1], hz = h[2];
      if (M) {
        hx = Math.abs(M[0]) * h[0] + Math.abs(M[1]) * h[1] + Math.abs(M[2]) * h[2];
        hy = Math.abs(M[3]) * h[0] + Math.abs(M[4]) * h[1] + Math.abs(M[5]) * h[2];
        hz = Math.abs(M[6]) * h[0] + Math.abs(M[7]) * h[1] + Math.abs(M[8]) * h[2];
      }
      const rx = K * Math.min(p.r * 1.4143, hx + hy) + 1, ry = K * Math.min(p.r * 1.2248, (hx + hy) * 0.5 + hz) + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= B.dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz);
          B.dep[i] = dv; B.oid[i] = p.id;
          B.col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          B.lin[i] = r[0];
        }
      }
    }
  }

  const EDGE = 4;
  const stone = ramp("#8b93ad"), stoneL = ramp("#bcc4d8"), deep = ramp("#262838"), moss = ramp("#3aa34a"), moss2 = ramp("#74cc55");
  const green = ramp("#3aa34a"), amber = ramp("#f08a24"), white = ramp("#f4f6ff", 0.3), pale = ramp("#cbe8ff", 0.35), stem = ink("#23703c"), stemA = ink("#8a3a12"), vein = ink("#2a92a0");
  function still(S) {
    S.cyl(0, 0, 0, 7, 23, 22, stone, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return stone;
      const d = Math.hypot(x, y);
      return d < 13 ? flat("#2a1c36") : stoneL;
    });
    for (let k = 0; k < 11; k++) {
      const a = k * TAU / 11 + 0.15;
      S.ell(Math.cos(a) * 17.5, Math.sin(a) * 17.5, 8, 5.6, 5.6, 4.2, k % 3 === 0 ? stoneL : stone);
    }
    for (const [x, y, z] of [[8, 20, 7], [-6, 22, 4], [21, 4, 8], [17, 15, 3]]) { S.ball([x, y, z], 2.2, moss); S.ball([x + 1, y - 1, z + 1.5], 1.3, moss2); }
  }
  function move(t, S) {
    const ph = t * TAU / N;
    // 風の筋
    for (let k = 0; k < 5; k++) {
      const b = k * TAU / 5 + 0.5, bx = Math.cos(b) * 7, by = Math.sin(b) * 7;
      const head = ((t * 2 + k * 19) % 48);
      for (let j = 0; j < 2; j++) {
        const h0 = (head + j * 24) % 48;
        let pts = [];
        for (let i = 0; i <= 11; i += 1) {
          const z = 8 + h0 - i;
          if (z < 8 || z > 50) continue;
          const w = Math.sin(z * 0.22 + k * 1.7) * 2.4, grow = 1 + (z - 8) / 90;
          pts.push(S.at(bx * grow + w, by * grow - w, z));
        }
        if (pts.length > 1) {
          const wide = pts.map(p => [p[0] + 1, p[1]]);
          S.stroke(pts, ink("#cbe8ff"), ink("#2a92a0"));
          S.stroke(wide, ink("#7cbcf6"), ink("#2a92a0"));
          S.stroke(pts, ink("#cbe8ff"));
          S.stroke(pts.slice(0, 5), ink("#ffffff"));
        }
      }
    }
    // 舞い上がる葉と羽根
    const items = [[0, 0, green], [0.2, 1, white], [0.4, 0, amber], [0.6, 0, green], [0.8, 1, pale]];
    items.forEach(([off, kind, mat], n) => {
      const u = (t / 48 + off) % 1;
      const a = u * TAU * 1.5 + n * 2.3, rad = 7 + u * 14;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad, z = 12 + u * 40;
      const spin = u * TAU * 3 + n, c = Math.cos(spin), s = Math.sin(spin);
      const l = u < 0.08 || u > 0.93 ? 3.2 : 5.5;
      S.rot(mul(Rz(spin), Rx(0.5)), [x, y, z]);
      if (kind === 0) S.ell(x, y, z, l, l * 0.55, 1.3, mat);
      else S.ell(x, y, z, l * 1.1, l * 0.36, 1.2, mat);
      S.off();
      S.line([x - c * (l + 1.5), y - s * (l + 1.5), z + 1.6], [x + c * (l - 1), y + s * (l - 1), z + 1.6], kind === 0 ? (mat === amber ? stemA : stem) : vein);
    });
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    work.col.set(base.col); work.lin.set(base.lin); work.dep.set(base.dep); work.oid.set(base.oid);
    raster(list, work);
    const { col, lin, dep, oid } = work;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          // 立体どうしの境目には濃い線を入れる
          out[i] = (oid[i - 1] !== id && dep[i - 1] > d) || (oid[i + 1] !== id && dep[i + 1] > d) ||
            (oid[i - size] !== id && dep[i - size] > d) || (oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          out[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const set of [baseMarks, marks]) {
      for (const [x, y, c, d] of set) {
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (d >= work.dep[i]) out[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return updraft_vent_iso;
}
]);
