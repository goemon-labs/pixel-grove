window.pixelBatch("5861-iso",[
function(){
const monocle_chain_iso = (() => {
  // 金鎖の片眼鏡　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 59, K = 0.87;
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
  const gold = ramp("#e8ac2c", 0.55), goldL = ramp("#ffcb3d", 0.45), goldD = ramp("#b87618");
  const glass = [flat("#2a92a0"), flat("#4fc9c8"), flat("#7cbcf6"), flat("#cbe8ff")], glint = flat("#ffffff"), bright = flat("#e8fbff"), groove = flat("#8a5412");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const by = Math.round(Math.sin(ph)), sway = Math.sin(ph * 2);
    const cx = -5, cz = 31 + by, R = 21;
    // 金縁とレンズ（軸を手前左へ向けた円板）
    const pos = -34 + (t % 24) * 3.2;
    S.rod([cx, -3, cz], [cx, 3, cz], R, R, gold, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (Math.abs(nz) < 0.5) return gold;
      if (d > 19) return goldL;
      if (d > 17.8) return groove;
      if (d > 16.4) return goldL;
      if (d > 15.4) return groove;
      // 模様座標：a は画面右向き、b は上向き
      const a = -x, b = y;
      const sweep = a - b - pos;
      const arc = d > 10.5 && d < 12.8;
      if (arc && b > a + 5) return glint;
      let k = Math.floor((b * 0.6 - a * 0.5 + 16) / 8);
      k = k < 0 ? 0 : k > 3 ? 3 : k;
      if (arc && a > b + 9) return bright;
      if ((sweep > 0 && sweep < 6) || (sweep > 9 && sweep < 11)) return k > 1 ? glint : glass[k + 2];
      return glass[k];
    });
    S.rod([cx + R - 1, 0, cz - 4], [cx + R + 3, 0, cz - 5], 2.6, 2.6, goldL);
    // 鎖
    const p0 = [cx + R + 3, 1, cz - 6], p1 = [cx + R + 3 + sway * 4, 4, -8], p2 = [28 + sway * 3, 2, -6], p3 = [28 + sway * 3, 0, 22 + by];
    const bez = u => {
      const v = 1 - u;
      return [0, 1, 2].map(i => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]);
    };
    for (let k = 0; k <= 17; k++) S.ball(bez(k / 17), k % 2 ? 2.4 : 1.7, k % 2 ? goldD : goldL);
    const e = p3;
    S.cyl(e[0], e[1], e[2], e[2] + 10, 2.8, 2.8, gold, (x, y, z) => (Math.abs(z - e[2] - 4) < 0.9 ? goldD : gold));
    S.ball([e[0], e[1], e[2] + 12], 2.4, goldL);
    if (t % 24 >= 14 && t % 24 < 20) { const p = S.at(cx - 14, 3, cz + 12); S.spark(p[0], p[1], t % 24 < 17 ? 3 : 2, ink("#ffffff"), ink("#ffcb3d")); }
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
return monocle_chain_iso;
},
function(){
const flexatone_iso = (() => {
  // ひゅるひゅるフレクサトーン　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 68, K = 0.92;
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
  const steel = ramp("#bcc4d8"), wire = ramp("#8b93ad"), brass = ramp("#cf8d1e"), wood = ramp("#a5652f"), woodD = ramp("#73401f"), ball = ramp("#8a5412", 0.6);
  const shine = flat("#ffffff"), rivet = flat("#4a2416");
  function still(S) {
    S.cyl(0, 0, 0, 3, 4.5, 6, brass);
    S.cyl(0, 0, 3, 15, 5.8, 5.8, wood, (x, y, z, nx, ny, nz) => (Math.floor(z / 3) % 2 ? woodD : wood));
    S.cyl(0, 0, 15, 18, 6.4, 6.4, brass);
    S.chain([[-2, 0, 18], [-11, 0, 27], [-9, 0, 32], [-5, 0, 32]], 1.5, 1.5, wire, 1);
    S.chain([[2, 0, 18], [11, 0, 27], [9, 0, 32], [5, 0, 32]], 1.5, 1.5, wire, 1);
    S.rod([0, 0, 18], [0, 0, 30], 1.5, 1.5, wire);
    S.box(0, 0, 30.5, 8, 2.2, 2.2, brass);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    const bend = Math.sin(ph * 4), tip = bend * 5;
    const py = z => { const k = (z - 30) / 33; return tip * k * k; };
    // しなる鋼板
    S.grp(true);
    for (let i = 0; i < 16; i++) {
      const z = 33.5 + i * 2, k = (z - 30) / 33;
      const w = 7.4 - 4.2 * k;
      S.box(0, py(z), z, w, 1.1, 1.15, steel, (x, y, zz, nx, ny, nz) => {
        if (ny > 0.5 && (x < -w + 1.6 || (((zz + t) % 14 + 14) % 14 < 2.4 && x < 1))) return shine;
        return steel;
      });
    }
    S.grp(false);
    S.dot(-4, 2.4, 30.5, rivet[0]); S.dot(4, 2.4, 30.5, rivet[0]);
    // 二つの玉
    for (const s of [-1, 1]) {
      const open = Math.max(0, -s * bend);
      const by = py(47) + s * (8 + 7 * open), bz = 47 + Math.round(open * -3);
      S.chain([[s * 6, s * 1, 31], [s * 9, s * 6, 39], [0, by, bz - 3]], 0.8, 0.8, wire, 0.9);
      S.ball([0, by, bz], 5.6, ball);
      S.dot(-1, by + 4, bz + 4, ink("#fff8e4"));
      if (s * bend > 0.6) { const p = S.at(-3, py(54) + s * 4, 56); S.spark(p[0] + s * 4, p[1], 2, ink("#ffffff"), ink("#ffcb3d")); }
    }
    // 波打つ音の線
    for (const s of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        const x0 = 40 + s * (22 + n * 6), pts = [];
        for (let y = 18 + n * 4; y <= 44 - n * 2; y++) pts.push([x0 + Math.round(1.8 * Math.sin(y * 0.6 + ph * 6 * s + n * 2)), y + s * 4]);
        S.stroke(pts, ink(n ? "#7cbcf6" : "#ffcb3d"), ink(n ? "#2a55b0" : "#8a3a12"));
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
return flexatone_iso;
},
function(){
const cpap_machine_iso = (() => {
  // 睡眠時無呼吸の送気装置　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 55, K = 0.74;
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
  const caseM = ramp("#bcc4d8"), lid = ramp("#e2e8f4", 0.4), trim = ramp("#8b93ad"), navy = ramp("#1c2f6e"), strap = ramp("#2a55b0"), hose = ramp("#dfe4f4", 0.55), rib = ramp("#8b93ad", 0.5);
  const mask = ramp("#7cbcf6", 0.5), cushion = ramp("#cbe8ff", 0.45), port = ramp("#5a5f78");
  const wave = flat("#4fc9c8"), waveD = flat("#2a92a0"), green = flat("#b9ec7a"), off = flat("#5a5f78");
  function still(S) {
    S.box(-4, 13, 2, 14, 11, 2, trim);
    S.box(-4, 13, 12, 14.5, 11.5, 8, caseM, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 17 ? lid : caseM));
    S.cyl(-9, 10, 20, 23, 4, 4, port);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    const breath = Math.sin(ph * 2);
    // 画面とつまみ（手前左の面）
    S.box(-7, 24.6, 11.5, 8.5, 0.6, 5, navy, (x, y, z, nx, ny) => {
      if (ny < 0.5) return navy;
      const w = 11.5 + 2.6 * Math.sin((x + 16) * 0.62 - ph * 4);
      return Math.abs(z - w) < 0.9 ? wave : z < w && z > w - 2 ? waveD : navy;
    });
    S.rod([6, 24, 12], [6, 26.5, 12], 3.6, 3.6, lid);
    S.line([6, 27, 12], [6 + Math.cos(ph) * 2.6, 27, 12 + Math.sin(ph) * 2.6], ink("#3b3e58"));
    S.dot(2.5, 25, 6, green[0]); S.dot(5.5, 25, 6, off[0]);
    // 蛇腹の管
    const p0 = [-9, 10, 23], p1 = [-14, 10, 52], p2 = [8, -10, 58], p3 = [13, -13, 37];
    const bez = u => {
      const v = 1 - u;
      return [0, 1, 2].map(i => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]);
    };
    const r = 3.3 + 0.6 * breath;
    S.grp(true);
    for (let k = 0; k <= 36; k++) S.ball(bez(k / 36), k % 4 < 2 ? r : r - 0.7, k % 4 < 2 ? hose : rib);
    S.grp(false);
    // 鼻マスクと固定ひも
    S.chain([[13, -15, 30], [8, -23, 36], [2, -24, 44]], 1.6, 1.6, strap, 1);
    S.chain([[18, -12, 24], [24, -16, 20], [22, -22, 12]], 1.6, 1.6, strap, 1);
    S.pyr(13, -13, 22, 36, 3, 13, 4, 1.45, mask);
    S.cyl(13, -13, 19, 22.5, 10, 10, cushion);
    S.ball([13, -13, 37], 4.2, lid);
    S.ball([15.5, -10.5, 38], 1.8, port);
    // 息の波
    const c = S.at(13, -13, 18);
    for (let n = 0; n < 3; n++) {
      const y = c[1] + 6 + n * 5 + Math.round(breath * 2), w = 4 + n * 2, pts = [];
      for (let x = -w; x <= w; x++) pts.push([c[0] + x - n, y + Math.round(Math.sin(x * 0.7 + ph * 4 + n))]);
      S.stroke(pts, ink(["#cbe8ff", "#7cbcf6", "#3f86e0"][n]), ink("#2a55b0"));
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
return cpap_machine_iso;
},
function(){
const ping_marker_iso = (() => {
  // 地点を知らせるピン合図　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 56, K = 0.95;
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
  const gold = ramp("#ffcb3d", 0.5), amber = ramp("#f08a24", 0.5), pearl = ramp("#e2e8f4", 0.35), shadow = ramp("#8a3a12");
  const ripple = [ramp("#fff09a", 0.3), ramp("#ffcb3d", 0.4), ramp("#cf8d1e", 0.45)], lite = flat("#fff8e4");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const hop = Math.round(6 * Math.abs(Math.sin(ph * 2)));
    // 波紋
    for (let k = 0; k < 3; k++) {
      const u = ((t % 24) / 24 + k / 3) % 1, r = 8 + u * 17;
      const mat = ripple[u < 0.35 ? 0 : u < 0.7 ? 1 : 2], w = u < 0.6 ? 2.6 : 1.7;
      S.cyl(0, 0, 0, u < 0.6 ? 2 : 1, r, r, mat, (x, y) => (Math.hypot(x, y) < r - w ? null : mat));
    }
    S.cyl(0, 0, 0, 0.8, 7 - hop * 0.5, 7 - hop * 0.5, shadow);
    // 菱形の標
    const z0 = 7 + hop, zm = z0 + 21, z1 = zm + 17, R = 18;
    const face = (x, y, z, nx, ny, nz) => {
      if (nz > 0.99 || nz < -0.99) return gold;
      const side = Math.abs(nx) > Math.abs(ny) ? y : x;
      const q = Math.abs(side) / 6 + Math.abs(z - zm) / 9;
      const sh = t % 24, d = z - zm + side * 0.6 - (18 - sh * 4);
      if (q < 0.42) return pearl;
      if (q < 1) return amber;
      if (q < 1.18) return shadow;
      return sh < 12 && d > 0 && d < 4 ? lite : gold;
    };
    S.grp(true);
    S.pyr(0, 0, z0, zm, 4, 0.6, R, 0, gold, face);
    S.grp(false);
    S.pyr(0, 0, zm, z1, 4, R, 0.6, 0, gold, face);
    S.line([0.4, 0.4, z1], [R * 0.7, 0.4, zm + 0.4], ink("#fff8e4"));
    S.line([0.4, 0.4, z1], [0.4, R * 0.7, zm + 0.4], ink("#ffffff"));
    // 落下の勢い線と着地の光
    const p = S.at(0, 0, zm);
    if (hop > 2) {
      for (const [dx, dy, l] of [[-22, -20, 9], [22, -20, 9], [-27, -10, 5], [27, -10, 5]]) {
        S.stroke([[p[0] + dx, p[1] + dy], [p[0] + dx, p[1] + dy + l]], ink("#fff09a"), ink("#cf8d1e"));
      }
    } else {
      for (const [dx, dy] of [[-22, 8], [22, 8], [-17, -2], [17, -2]]) S.spark(p[0] + dx, p[1] + dy, hop > 1 ? 1 : 2, ink("#ffffff"), ink("#ffcb3d"));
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
return ping_marker_iso;
},
function(){
const saihai_tassel_iso = (() => {
  // 武将の采配　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 59, K = 0.68;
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
  const lacquer = ramp("#383a54", 0.6), gold = ramp("#ffcb3d", 0.5), goldL = ramp("#ffe27a", 0.45), goldD = ramp("#cf8d1e"), red = ramp("#d02432");
  const gloss = ink("#bcc4d8");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const th = 0.3 * Math.sin(ph * 2), vel = Math.cos(ph * 2);
    const L = 41;
    const head = [Math.sin(th) * L, 0, Math.cos(th) * L + 3];
    // 柄
    const along = d => [Math.sin(th) * d, 0, Math.cos(th) * d + 3];
    S.rod(along(0), along(L - 3), 3.6, 3.6, lacquer);
    for (const d of [4, 17]) S.rod(along(d), along(d + 3), 4.1, 4.1, gold);
    S.line([Math.sin(th) * 8, 3.8, Math.cos(th) * 8 + 3], [Math.sin(th) * 15, 3.8, Math.cos(th) * 15 + 3], gloss);
    S.ball(along(-1), 4, goldD);
    S.chain([along(0), [7, 5, 5], [9 + vel, 7, 0]], 1.2, 1.5, red, 1);
    S.rod(along(L - 5), along(L), 5.6, 5.6, gold);
    // 房
    const spread = 0.82 + 0.3 * Math.abs(vel);
    const strand = (az, polar, len, mat, drop) => {
      const a = polar * spread;
      const dx = Math.sin(a) * Math.cos(az), dy = Math.sin(a) * Math.sin(az), dz = Math.cos(a);
      const c = [head[0] + dx * len + Math.sin(th) * 6, dy * len, head[2] + dz * len];
      const e = [c[0] + dx * len * 0.75 - vel * 6 * Math.sin(a), c[1] + dy * len * 0.75, c[2] + dz * len * 0.2 - drop * Math.sin(a)];
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const u = i / 6, v = 1 - u;
        pts.push([0, 1, 2].map(k => v * v * head[k] + 2 * u * v * c[k] + u * u * e[k]));
      }
      S.chain(pts, 1.35, 1.1, mat, 1.3);
    };
    for (let i = 0; i < 11; i++) strand(i * TAU / 11 + 0.2, 1.3, 14, i % 2 ? gold : goldD, 15);
    for (let i = 0; i < 8; i++) strand(i * TAU / 8 + 0.5, 0.9, 13, i % 2 ? goldL : gold, 12);
    for (let i = 0; i < 5; i++) strand(i * TAU / 5 + 0.9, 0.45, 10, i % 2 ? gold : goldL, 8);
    S.ball([head[0], 0, head[2] + 2], 3.4, goldL);
    if (Math.abs(vel) > 0.75) {
      const s = vel > 0 ? 1 : -1;
      for (const [r, c] of [[30, "#8b93ad"], [25, "#bcc4d8"]]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) pts.push([40 + s * (r - i * i * 0.08), 34 + i + (30 - r) * 1.4]);
        S.stroke(pts, ink(c));
      }
    }
    if (t % 16 < 5) { const p = S.at(head[0] - 12, 0, head[2] + 10); S.spark(p[0], p[1], t % 16 < 3 ? 2 : 1, ink("#ffffff"), ink("#ffcb3d")); }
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
return saihai_tassel_iso;
},
function(){
const auto_stir_cooker_iso = (() => {
  // 自動かき混ぜ調理鍋　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 58, K = 0.92;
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
  const pot = ramp("#d02432"), black = ramp("#3b3e58"), rimM = ramp("#dfe4f4", 0.52), steel = ramp("#bcc4d8"), grey = ramp("#8b93ad"), stew = ramp("#b01c2c", 0.4), swirl = ramp("#ec3d3c", 0.4), swirl2 = ramp("#ff7a62", 0.4);
  const vegs = [ramp("#f08a24", 0.45), ramp("#efe0bc", 0.4), ramp("#74cc55", 0.45)], panel = ramp("#262838", 0.5);
  const R = 22;
  function still(S) {
    for (const [x, y] of [[-12, 12], [12, -12], [12, 12]]) S.box(x, y, 2.5, 3.5, 3.5, 2.5, black);
    S.box(-25, 0, 18, 4, 5, 2.4, black);
    S.box(25, 0, 18, 4, 5, 2.4, black);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    S.cyl(0, 0, 4, 9, 18, R, pot);
    // 手前の操作パネル
    S.cyl(0, 0, 9, 22, R, R, pot, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return pot;
      const a = (Math.atan2(y, x) - Math.PI * 0.32) * R;
      if (Math.abs(a) > 12 || z < 10.5 || z > 19.5) return pot;
      if (a > -9 && a < -1 && z > 12.5 && z < 17.5) return flat((a + 9) % 3 < 2 ? ((t >> 3) % 3 >= Math.floor((a + 9) / 3) ? "#b4f2ea" : "#2a92a0") : "#1d5c66");
      if (Math.hypot(a - 3, z - 15) < 1.9) return flat(t % 16 < 8 ? "#b9ec7a" : "#3aa34a");
      if (Math.hypot(a - 8, z - 15) < 1.9) return steel;
      return panel;
    });
    // ふちと煮込み
    S.cyl(0, 0, 22, 25, R + 1.2, R + 1.2, rimM, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz < 0.5) return rimM;
      if (d > 20) return rimM;
      if (d > 18.5) return black;
      const s = ((Math.atan2(y, x) - ph * 2 + d * 0.22) % (Math.PI) + Math.PI * 2) % Math.PI;
      return s < 0.5 ? swirl : s > 1.6 && s < 1.95 ? swirl2 : stew;
    });
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + ph;
      S.ell(Math.cos(a) * 14, Math.sin(a) * 14, 25.5, 2.9, 2.9, 1.9, vegs[k % 3]);
    }
    // 回るへら
    for (const off of [0, Math.PI]) {
      const a = ph * 2 + off;
      S.grp(true);
      S.rod([0, 0, 30], [Math.cos(a) * 13, Math.sin(a) * 13, 28], 1.5, 1.5, steel);
      S.rot(Rz(a), [Math.cos(a) * 14, Math.sin(a) * 14, 27]);
      S.box(Math.cos(a) * 14, Math.sin(a) * 14, 27, 1.6, 4.6, 2.6, black);
      S.off();
      S.grp(false);
    }
    // 橋渡しのふたと軸
    const arch = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12; arch.push([-22 + u * 44, 0, 24 + Math.sin(u * Math.PI) * 14]); }
    S.chain(arch, 2.4, 2.4, rimM, 1.6);
    S.cyl(0, 0, 27, 38, 2.6, 2.6, grey);
    S.cyl(0, 0, 37, 45, 9, 8, steel);
    S.cyl(0, 0, 45, 46.5, 6.5, 5.5, rimM);
    S.box(0, 8.6, 41, 2.4, 0.8, 1.5, pot);
    // 湯気
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 6) % 24) / 24;
      const p = S.at([-15, 14, -8, 16][k], [2, -15, 14, -4][k], 27);
      S.puff(p[0] + Math.round(Math.sin(u * TAU + k) * 2.5), p[1] - Math.round(u * 20), 2.2 - u * 1.4, ink("#ffffff"), ink("#8b93ad"));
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
return auto_stir_cooker_iso;
},
function(){
const rotary_card_file_iso = (() => {
  // 回転式の名刺ホルダー　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 58, K = 0.84;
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
  const black = ramp("#3b3e58"), base2 = ramp("#565b7e"), steel = ramp("#bcc4d8"), knob = ramp("#5a5f78", 0.55), hub = ramp("#8b93ad");
  const card = [ramp("#ffffff", 0.3), ramp("#fff8e4", 0.32), ramp("#e2e8f4", 0.34)], line = ramp("#8b93ad", 0.35);
  const tabs = ["#d02432", "#3f86e0", "#3aa34a", "#ffcb3d"].map(h => ramp(h, 0.4));
  function still(S) {
    S.box(0, 0, 2.5, 23, 15, 2.5, black, (x, y, z, nx, ny, nz) => (nz > 0.5 ? base2 : black));
    for (const x of [-19, 19]) S.prism(0, x - 1.8, x + 1.8, [[-7, 5], [7, 5], [3, 27], [-3, 27]], base2);
  }
  function move(t, S) {
    const shift = t / N * 4;
    for (let k = 0; k < 12; k++) {
      const idx = (k + shift) % 12;
      const near = Math.min(idx, 12 - idx);
      const R = 19 + (k % 4 === 0 && near < 1 ? 7 * (1 - near) : 0);
      const th = 0.25 - idx * TAU / 12;
      S.rot(Rx(th), [0, 0, 25]);
      const off = (k % 4) * 5.5 - 11;
      S.box(0, 0, 25 + (R + 2.5) / 2, 14, 0.7, (R - 2.5) / 2, card[k % 3], (x, y, z) => {
        const d = z - 25;
        if (d > R - 3.5 && x > off && x < off + 9) return tabs[k % 4];
        if (d > R - 1.2) return line;
        if ((Math.abs(d - R * 0.48) < 0.8 || Math.abs(d - R * 0.68) < 0.8) && x > -10 && x < (k % 2 ? 5 : 10)) return line;
        return card[k % 3];
      });
      S.off();
    }
    // 軸とつまみ
    S.rod([-20, 0, 25], [20, 0, 25], 3, 3, steel);
    const spin = t / N * TAU * 4;
    for (const s of [-1, 1]) {
      S.rod([s * 19.5, 0, 25], [s * 25, 0, 25], 7, 7, knob, (x, y, z) => (Math.hypot(x, y) < 3.4 ? hub : knob));
      for (let k = 0; k < 4; k++) {
        const a = spin + k * TAU / 4;
        S.dot(s > 0 ? 25.4 : -18.6, Math.cos(a) * 4.8, 25 + Math.sin(a) * 4.8, ink("#e2e8f4"));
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
return rotary_card_file_iso;
},
function(){
const height_limit_gate_iso = (() => {
  // 高さ制限のゲート　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 55, K = 0.84;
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
  const road = ramp("#3b3e58"), curb = ramp("#8b93ad"), line = ramp("#e2e8f4", 0.3), pole = ramp("#bcc4d8"), yellow = ramp("#ffcb3d", 0.45), dark = ramp("#34364e"), foot = ramp("#565b7e");
  const cargo = ramp("#3f86e0"), cargoL = ramp("#7cbcf6"), cabM = ramp("#ffcb3d", 0.45), glass = ramp("#cbe8ff", 0.4), tyre = ramp("#34364e"), hub = ramp("#bcc4d8"), bell = ramp("#e8ac2c", 0.55), chain = ramp("#bcc4d8"), chainD = ramp("#5a5f78");
  const red = ramp("#ec3d3c"), redD = ramp("#8a1424");
  function still(S) {
    S.box(0, 0, -1.5, 21, 16, 1.5, road, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) < 1 && ((x + 40) % 12) < 6 ? line : nz > 0.5 && Math.abs(y) > 14 ? curb : road));
    for (const y of [-18, 18]) {
      S.cyl(0, y, -3, 5, 4.5, 3.8, foot);
      S.cyl(0, y, 5, 36, 2.6, 2.6, pole, (x, yy, z) => (z < 22 && Math.floor(z / 5) % 2 ? yellow : pole));
    }
  }
  function move(t, S) {
    // 通る車
    const c = ((t * 2 + 48) % 96) - 48;
    const cut = (mat, fn) => (x, y, z, nx, ny, nz) => (Math.abs(x) > 21 ? null : fn ? fn(x, y, z, nx, ny, nz) : mat);
    S.box(c - 5, 0, 11, 8, 7.5, 7, cargo, cut(cargo, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 16 ? cargoL : cargo)));
    S.box(c + 8, 0, 9.5, 5, 7.5, 5.5, cabM, cut(cabM, (x, y, z, nx, ny, nz) => (nz < 0.5 && z > 9.5 && z < 13.5 && ((ny > 0.5 && x > c + 6 && x < c + 11.5) || (nx > 0.5 && Math.abs(y) < 5.5)) ? glass : cabM)));
    for (const dx of [-8, 7]) {
      if (Math.abs(c + dx) > 18) continue;
      S.rod([c + dx, 5.5, 4], [c + dx, 9, 4], 4.2, 4.2, tyre, (x, y) => (Math.hypot(x, y) < 1.8 ? hub : tyre));
    }
    // 鈴の鎖
    for (let k = 0; k < 4; k++) {
      const y = -10.5 + k * 7;
      const since = (t - 2 * k + 40) % 48;
      const sw = since < 30 ? Math.sin(since * 0.75) * 6 * Math.exp(-since / 11) : 0;
      const lift = since < 6 ? 2 : 0;
      const bz = 22 + lift;
      for (let i = 1; i <= 4; i++) {
        const u = i / 5;
        S.ball([sw * u, y, 34 + (bz + 2 - 34) * u], 1, i % 2 ? chain : chainD);
      }
      S.cyl(sw, y, bz - 3, bz + 2, 3, 1.4, bell);
    }
    // しま模様の横梁
    S.box(0, 0, 37, 2.6, 22, 3.6, yellow, (x, y, z) => (((y - z + x + 80) % 9) < 4.5 ? yellow : dark));
    // 赤灯
    const on = t % 12 < 6;
    for (const y of [-17, 17]) {
      const lit = y < 0 ? on : !on;
      S.cyl(0, y, 40.6, 42.5, 4, 4, dark);
      S.ell(0, y, 43.5, 3.4, 3.4, 4.2, lit ? red : redD, (x, yy, z, nx, ny, nz) => (lit && nz > 0.5 && ny > 0.1 ? flat("#ffffff") : lit ? red : redD));
      if (lit) {
        const p = S.at(0, y, 45);
        for (const [dx, dy] of [[-7, 0], [7, 0], [-5, -5], [5, -5], [0, -7]]) { S.pix(p[0] + dx, p[1] + dy, ink("#ec3d3c")); S.pix(p[0] + Math.round(dx * 1.2), p[1] + Math.round(dy * 1.2), ink("#ff7a62")); }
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
return height_limit_gate_iso;
},
function(){
const redcap_goblin_iso = (() => {
  // 赤帽子の邪妖精レッドキャップ　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 43, OY = 65, K = 0.87;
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
  const skin = ramp("#3aa34a", 0.55), skinL = ramp("#74cc55", 0.55), cloth = ramp("#8a4a22"), cloth2 = ramp("#a5652f"), belt = ramp("#4a2416"), gold = ramp("#ffcb3d", 0.45);
  const iron = ramp("#6a7096"), ironD = ramp("#3b3e58"), steel = ramp("#bcc4d8"), wood = ramp("#a5652f"), cap = ramp("#d02432"), capD = ramp("#8a1424"), claw = ramp("#fff8e4", 0.45), dust = "#cdb694";
  const eyeC = flat("#ffcb3d"), pupil = flat("#251728"), mouth = flat("#6e0f1e"), tooth = flat("#ffffff");
  function still() {}
  function move(t, S) {
    const u = t % 24;
    const lift = u < 10 ? 0 : u < 18 ? Math.min(7, (u - 9) * 1.6) : u < 20 ? 3 : 0;
    const slam = u >= 20 && u < 23;
    const by = slam ? -2 : Math.round(lift * 0.2);
    const glow = t % 16 < 8;
    // 大鎌槍（奥側の手）
    const sx = 19, sy = -5;
    S.rod([sx, sy, 2], [sx, sy, 49], 1.3, 1.3, wood);
    S.cyl(sx, sy, 44, 48, 2.4, 2.4, gold);
    S.prism(1, sy - 0.9, sy + 0.9, [[sx, 43], [sx - 9, 45], [sx - 18, 36], [sx - 10, 51], [sx, 50]], steel);
    S.pyr(sx, sy, 49, 58, 4, 2.8, 0.3, 0, steel);
    S.line([sx - 16, sy + 1.2, 39], [sx - 9, sy + 1.2, 48], ink("#ffffff"));
    // 脚と鉄の靴
    for (const s of [-1, 1]) {
      const z = s < 0 ? lift : 0;
      S.rod([s * 6, 0, 13 + by], [s * 7, 1, 6 + z], 2.8, 2.8, cloth);
      S.grp(true);
      S.box(s * 7, 2, 3.5 + z, 4.6, 6, 3.5, iron);
      S.cyl(s * 7, 0, 6 + z, 8 + z, 4.4, 4.4, iron);
      S.grp(false);
      S.box(s * 7, 2, 1 + z, 5, 6.4, 1, ironD);
      for (const dx of [-2, 2]) S.dot(s * 7 + dx, 8.4, 4.5 + z, ink("#e2e8f4"));
    }
    // 胴
    S.cyl(0, 0, 11 + by, 25 + by, 11, 7.5, cloth, (x, y, z, nx) => (nx < -0.3 ? cloth2 : cloth));
    S.cyl(0, 0, 14 + by, 17 + by, 10.6, 10, belt);
    S.box(0, 10.5, 15.5 + by, 3, 1, 2.3, gold);
    // 腕と長い爪
    const hands = [[-17, 6, 17 + by], [19, -3, 23 + by]];
    [-1, 1].forEach((s, i) => {
      const h = hands[i];
      S.grp(true);
      S.rod([s * 8, 0, 23 + by], h, 3.4, 2.6, skin);
      S.ball(h, 3.6, skin);
      S.grp(false);
      if (s < 0) for (let k = -1; k <= 1; k++) S.rod([h[0] + k * 2.4, h[1] + 1, h[2] - 1], [h[0] + k * 3.6 - 3, h[1] + 4, h[2] - 9], 1.3, 0.4, claw);
      else for (let k = -1; k <= 1; k++) S.rod([h[0] + 1, h[1] + 2, h[2] + k * 2], [h[0] + 6, h[1] + 4, h[2] + k * 3 - 2], 1.2, 0.4, claw);
    });
    // 耳と顔
    const hz = 34 + by;
    S.rod([-9, 0, hz], [-21, -1, hz + 5], 4, 0.5, skinL);
    S.rod([9, 0, hz], [20, -3, hz + 3], 4, 0.5, skin);
    S.ell(0, 0, hz, 11.5, 11, 10.5, skin, (x, y, z, nx, ny, nz) => {
      const a = (nx - ny) * 0.707, f = (nx + ny) * 0.707;
      if (f > 0.35 || ny > 0.72) {
        const fa = nx * 0.92 - ny * 0.39, fz = nz, front = nx * 0.39 + ny * 0.92;
        if (front > 0.3) {
          for (const e of [-0.4, 0.4]) {
            if (Math.hypot(fa - e, (fz + 0.02) * 1.15) < 0.22) return Math.abs(fa - e) < 0.09 ? pupil : eyeC;
            if (Math.abs(fz - 0.28 - (Math.abs(fa) - 0.4) * 0.55) < 0.08 && Math.abs(fa - e) < 0.27) return pupil;
          }
          if (Math.abs(fa) < 0.56 && fz < -0.3 && fz > -0.66) {
            if ((fz > -0.42 || fz < -0.57) && Math.floor((fa + 1) * 7) % 2) return tooth;
            return mouth;
          }
        }
      }
      return skin;
    });
    S.rod([1.5, 10, hz - 1], [3, 14.5, hz - 3], 2.4, 1.2, skinL);
    // 真紅の尖り帽
    const tip = [-12 - (slam ? 1 : 0), -4, hz + 24 + (u >= 20 ? -1 : 0)];
    S.cyl(0, 0, hz + 9, hz + 11.5, 13, 12.5, capD);
    S.grp(true);
    S.cyl(0, 0, hz + 11.5, hz + 19, 11, 5.5, cap, (x, y, z, nx, ny) => (glow && ny > 0.4 && nx < 0 ? ramp("#ec3d3c") : cap));
    S.rod([0, 0, hz + 17], [-6, -2, hz + 24], 6, 3, cap);
    S.rod([-6, -2, hz + 23.5], tip, 3, 0.6, cap);
    S.grp(false);
    S.ball([3, 11.6, hz + 13], 2.6, gold, (x, y, z, nx, ny, nz) => (glow && nz > 0.3 ? flat("#ffffff") : gold));
    if (glow) {
      const a = S.at(tip[0], tip[1], tip[2] + 3), b = S.at(14, 4, hz + 18), r = t % 8 < 4 ? 1 : 2;
      S.spark(a[0] - 5, a[1] + 2, r, ink("#fff09a"), ink("#ec3d3c"));
      S.spark(b[0], b[1], 3 - r, ink("#fff09a"), ink("#ff7a62"));
    }
    // 足踏みの土煙
    if (u >= 20) {
      const s = u - 20, p = S.at(-7, 3, 1);
      for (const [dx, dy] of [[-11, 1], [-7, 7], [9, 8], [14, 4]]) {
        S.puff(Math.max(6, p[0] + dx + Math.sign(dx) * s), p[1] + dy - s, 2.6 - s * 0.45, ink(dust), ink("#73401f"));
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
return redcap_goblin_iso;
},
function(){
const air_controller_iso = (() => {
  // 航空管制官　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 56, K = 0.73;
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
  const deskM = ramp("#565b7e"), deskTop = ramp("#8b93ad"), metal = ramp("#8b93ad"), bezel = ramp("#bcc4d8"), black = ramp("#262838"), shirt = ramp("#3f86e0"), navy = ramp("#1c2f6e"), white = ramp("#ffffff", 0.3);
  const skin = ramp("#f8c29a", 0.42), hair = ramp("#73401f"), head2 = ramp("#3b3e58"), red = ramp("#ec3d3c"), redD = ramp("#8a1424");
  const scr = flat("#16442e"), ring = flat("#23703c"), sweep = [flat("#b9ec7a"), flat("#74cc55"), flat("#3aa34a"), flat("#23703c")], blip = flat("#fff09a"), eye = flat("#251728");
  const RX = 9, RZ = 36;
  function still(S) {
    S.box(9, -14, 9, 4, 3, 9, metal);
    S.box(5, 4, 7, 19, 8, 7, deskM);
    S.box(5, 4, 15, 20, 9, 1.2, deskTop);
    for (let x = -10; x < 6; x += 4) S.box(x, 12.2, 8, 1.2, 0.6, 3.6, black);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    // 丸いレーダー画面
    const sw = ph * 2;
    const blips = [[-7, 8, 1, -0.3], [9, 3, -0.6, -0.6], [3, -10, -0.3, 1]];
    const m = Math.sin(ph) * 3;
    S.rod([RX, -17, RZ], [RX, -10, RZ], 18.5, 18.5, metal, (x, y, z) => {
      const d = Math.hypot(x, y);
      if (z < 6.9) return metal;
      if (d > 16.4) return bezel;
      if (d > 14.6) return black;
      const a = -x, b = y;
      for (const [bx, bz, vx, vz] of blips) {
        const X = bx + vx * m, Z = bz + vz * m;
        if (Math.abs(a - X) < 1.4 && Math.abs(b - Z) < 1.4) return blip;
        if (Math.hypot(a - X + vx * 3, b - Z + vz * 3) < 1) return sweep[1];
      }
      const lag = ((Math.atan2(b, a) + sw) % TAU + TAU) % TAU;
      if (lag < 0.14 || (d < 1.6)) return sweep[0];
      if (lag < 0.4) return sweep[1];
      if (lag < 0.7) return sweep[2];
      if (lag < 1.05) return sweep[3];
      if (Math.abs(d - 5) < 0.6 || Math.abs(d - 10) < 0.6 || Math.abs(a) < 0.5 || Math.abs(b) < 0.5) return ring;
      return scr;
    });
    // 操作卓の灯
    for (let k = 0; k < 6; k++) S.box(2 + (k % 3) * 6, 5 + Math.floor(k / 3) * 4.5, 16.8, 1.8, 1.4, 0.9, flat((k + (t >> 2)) % 3 === 0 ? "#b9ec7a" : k % 2 ? "#ffcb3d" : "#ec3d3c"));
    S.box(-9, 9, 16.6, 4, 2.5, 0.6, black, (x, y, z) => (x < -12 + ((t >> 1) % 7) ? sweep[1] : black));
    // 管制官（画面の手前左）
    const bob = t % 24 < 12 ? 0 : -1;
    const px = -13, py = 19;
    S.box(px, py, 3, 6, 6, 3, black);
    S.grp(true);
    S.cyl(px, py, 6, 24, 8, 7, shirt);
    S.ell(px, py, 23, 7.5, 7.5, 4.5, shirt);
    S.grp(false);
    S.box(px + 7.4, py, 19, 0.8, 1.4, 5, navy);
    const hz = 36 + bob;
    S.cyl(px, py, 26, 29, 3, 3, skin);
    S.ball([px, py, hz], 9.5, skin, (x, y, z, nx, ny, nz) => {
      const f = nx * 0.83 + ny * 0.56, side = nx * -0.56 + ny * 0.83;
      if (nz > 0.38 + f * 0.2 || f < -0.1) return hair;
      for (const e of [-0.36, 0.3]) if (Math.abs(side - e) < 0.11 && Math.abs(nz + 0.02) < (t % 24 === 7 || t % 24 === 8 ? 0.06 : 0.17) && f > 0.5) return eye;
      if (f > 0.7 && nz < -0.4 && nz > -0.52 && Math.abs(side) < 0.22) return redD;
      return skin;
    });
    // 片耳の通話機
    const arc = [];
    for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI; arc.push([px - 1, py + Math.cos(a) * 10, hz + Math.sin(a) * 10.4]); }
    S.chain(arc, 1.3, 1.3, head2, 1.2);
    S.ell(px - 1, py + 9.6, hz - 1, 3.6, 2.4, 4.6, head2);
    S.ball([px - 1, py + 12, hz - 1], 1.6, t % 16 < 8 ? red : redD);
    S.chain([[px - 1, py + 11, hz - 4], [px + 4, py + 10, hz - 8], [px + 9, py + 3, hz - 7]], 0.9, 0.9, head2, 0.9);
    S.ball([px + 9, py + 3, hz - 7], 1.8, black);
    // 指差しの腕
    const r = t % 16 < 8 ? 0 : 2;
    const sh = [px + 4, py - 5, 22], el = [px + 10, py - 11, 19], hand = [px + 14 + r, py - 17 - r, 27 + r];
    S.grp(true);
    S.rod(sh, el, 3.6, 3, shirt);
    S.ball(el, 3, shirt);
    S.rod(el, hand, 3, 2.6, shirt);
    S.grp(false);
    S.ball(hand, 2.8, skin);
    S.rod(hand, [hand[0] + 3.5, hand[1] - 3.5, hand[2] + 3], 1.3, 1, skin);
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
return air_controller_iso;
}
]);
