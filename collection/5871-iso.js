window.pixelBatch("5871-iso",[
function(){
const coati_iso = (() => {
  // しま尾のハナグマ　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 62, K = 0.85;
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
  const fur = ramp("#a5652f"), furL = ramp("#cc8d4b"), furD = ramp("#73401f"), stripe = ramp("#4a2416"), belly = ramp("#ebbd7c", 0.45), cream = ramp("#efe0bc", 0.4), nose = ramp("#34364e"), pink = ramp("#e09a70", 0.45);
  const eye = flat("#251728"), white = flat("#ffffff"), mask = flat("#4a2416");
  function still() {}
  function move(t, S) {
    const ph = t * TAU / N;
    const sniff = 1.6 * Math.sin(ph * 4), nod = 1.2 * Math.sin(ph * 2), wag = Math.sin(ph * 2);
    // しま尾
    const p0 = [-13, 0, 19], p1 = [-30, 0, 18], p2 = [-24 + wag * 2, -wag * 2, 46], p3 = [-12 + wag * 8, wag * 5, 50 - Math.abs(wag) * 2];
    const bez = u => {
      const v = 1 - u;
      return [0, 1, 2].map(i => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]);
    };
    S.grp(true);
    for (let k = 0; k <= 36; k++) {
      const u = k / 36;
      S.ball(bez(u), 5.2 - u * 1.4, Math.floor(u * 8.99) % 2 ? stripe : furL);
    }
    S.grp(false);
    // 脚
    for (const [x, y, m] of [[-8, -6, furD], [9, -6, furD], [-9, 6, fur], [10, 6, fur]]) {
      S.grp(true);
      S.rod([x, y, 14], [x + 1, y, 3], 4.2, 3, m);
      S.ell(x + 3, y, 2.2, 4.8, 3.4, 2.4, stripe);
      S.grp(false);
    }
    // 胴
    S.grp(true);
    S.ell(-4, 0, 18, 13.5, 8.8, 9.5, fur, (x, y, z, nx, ny, nz) => (nz < -0.35 ? belly : nz > 0.75 ? furD : fur));
    S.ell(6, 0, 18, 9.5, 8, 8.8, fur, (x, y, z, nx, ny, nz) => (nz < -0.35 ? belly : fur));
    S.grp(false);
    // 頭
    const hz = 23 + nod;
    for (const y of [-6, 6]) {
      S.ell(12, y, hz + 8, 2.8, 2.8, 3.8, y < 0 ? furD : fur, (x, yy, z, nx) => (nx > 0.55 ? pink : y < 0 ? furD : fur));
    }
    S.ell(16, 0, hz, 9, 8.6, 8.4, fur, (x, y, z, nx, ny, nz) => {
      for (const s of [-1, 1]) {
        const ex = 0.66, ey = s * 0.7, ez = 0.2;
        const d = Math.hypot(nx - ex, ny - ey, nz - ez);
        if (s > 0 && nx > 0.5 && ny > 0.5 && nz > 0.42 && nz < 0.6) return cream;
        if (d < 0.17) return t % 24 === 11 || t % 24 === 12 ? cream : eye;
        if (d < 0.36) return mask;
      }
      return nz < -0.3 ? cream : fur;
    });
    const tip = [34, 2, 13 + sniff];
    S.grp(true);
    S.rod([20, 1, hz - 2], tip, 5.6, 2.4, furL);
    S.rod([20, 1, hz - 6], [31, 2, 9.5 + sniff], 3, 1.4, cream);
    S.grp(false);
    S.ball([35, 2.2, 13.5 + sniff], 2.7, nose);
    S.dot(34, 3, 16.5 + sniff, white[0]);
    S.dot(20.8, 6.8, hz + 3, white[0]);
    // 地面の匂い
    if (t % 12 < 8) {
      const s = t % 12, p = S.at(34, 4, 7);
      for (const [dx, dy] of [[1, 1], [-6, 3]]) {
        const x = p[0] + dx - Math.round(s * 0.5), y = p[1] + dy - Math.round(s * 0.6);
        S.puff(x, y, 1, ink("#cdb694"), ink("#73401f"));
        S.pix(x + 2, y - 2, ink("#a5652f"));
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
return coati_iso;
},
function(){
const suction_tentacle_iso = (() => {
  // 吸盤の並ぶ触手　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 42, OY = 32, K = 1.03;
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
    // 球・楕円体がいちばん手前に届く奥行き（隠れる画素の計算を省くため）
    o.far = o.k === 2 && !M ? o.c[0] + o.c[1] + o.c[2] + Math.hypot(o.e[0], o.e[1], o.e[2]) : 1e9;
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
          const i = y * size + x;
          if (B.dep[i] >= p.far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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

  const EDGE = 8;
  const skin = ramp("#8a3090", 0.55), skinD = ramp("#6e2c7e", 0.55), skinL = ramp("#b0489c", 0.5), sucker = ramp("#ffc4cc", 0.4), cup = ramp("#ff9a9a", 0.45);
  const water = "#7cbcf6";
  // 画面上の位置(sx, sy)と奥行きyから立体座標を求める
  const solid = (sx, sy, y) => [sx + y, y, (sx + 2 * y) / 2 - sy];
  function still(S) {
    const b = solid(-17, 27, 0);
    S.ell(b[0], b[1], b[2], 13, 13, 5, skinD);
  }
  function move(t, S) {
    const ph = t * TAU / N;
    const curl = 1 + 0.16 * Math.sin(ph), sway = 0.14 * Math.sin(ph * 2);
    const L = 104, n = 44, pts = [];
    let u = -17, v = 26;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const a = -1.5 + sway * s + 1.5 * s * curl + 6.2 * s * s * s * curl;
      pts.push({ u, v, a, s, y: Math.sin(s * Math.PI) * 5, r: 8.6 * (1 - s) + 1.7 });
      u += Math.cos(a) * L / n * 0.96;
      v += Math.sin(a) * L / n * 0.96;
    }
    S.grp(true);
    for (const p of pts) S.ball(solid(p.u, p.v, p.y), p.r, skin, (x, y, z, nx, ny, nz) => (nz > 0.72 ? skinL : skin));
    S.grp(false);
    // 吸盤（巻きの内側に並ぶ）
    for (let k = 0, i = 3; i <= n - 2; k++, i += Math.round(pts[i].r * 0.5) + 1) {
      const p = pts[i];
      const pop = Math.max(0, Math.sin(ph * 3 - k * 0.7)) > 0.75 ? 1 : 0;
      const r = Math.max(1.4, p.r * 0.42) + pop * 0.7;
      const off = p.r * 0.7 + pop;
      const at = solid(p.u - Math.sin(p.a) * off, p.v + Math.cos(p.a) * off, p.y + p.r * 0.7);
      S.grp(true);
      S.ball(at, r, sucker);
      if (r > 2) S.ball([at[0] + r * 0.6, at[1] + r * 0.6, at[2] + r * 0.6], r * 0.4, cup);
      S.grp(false);
    }
    // あぶく
    for (const [bx, by, o] of [[64, 66, 0], [12, 30, 16], [68, 48, 32]]) {
      const w = ((t + o) % 24) / 24;
      const x = bx + Math.round(Math.sin(w * TAU) * 2), y = by - Math.round(w * 14);
      S.puff(x, y, 1.8, ink(water), ink("#2a55b0"));
      S.pix(x - 1, y - 1, ink("#ffffff"));
    }
  }

  still(S);
  raster(list, base);
  const baseMarks = marks, baseSerial = serial;

  function render(t) {
    list = []; marks = []; serial = baseSerial; group = 0; tm = null; tt = null;
    move(t, S);
    list.sort((a, b) => b.far - a.far); // 手前の球から描く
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
return suction_tentacle_iso;
},
function(){
const sack_race_iso = (() => {
  // 麻袋の跳びくらべ　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 56, K = 0.79;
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
  const grass = ramp("#3aa34a"), grassL = ramp("#74cc55"), soil = ramp("#a5652f"), shade = ramp("#23703c");
  const sack = ramp("#cc8d4b", 0.5), sackL = ramp("#ebbd7c", 0.48), stitch = ramp("#a5652f"), crease = ramp("#73401f"), patch = ramp("#3f86e0");
  const shirt = ramp("#d02432"), white = ramp("#ffffff", 0.3), skin = ramp("#f8c29a", 0.42), hair = ramp("#73401f"), band = ramp("#3f86e0");
  const eye = flat("#251728"), cheek = flat("#ff9a9a"), mouth = flat("#6e0f1e");
  function still(S) {}
  function move(t, S) {
    const u = (t % 12) / 12;
    const hop = Math.round(6 * Math.sin(u * Math.PI));
    const land = t % 12 === 0 || t % 12 === 1 || t % 12 === 11;
    const sq = land ? 3 : 0;
    // 流れる地面
    S.box(0, 0, -2, 25, 12, 2, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 || z > -1.4) {
        const m = (x + t + 96) % 12;
        return nz > 0.5 && m < 3 && Math.abs(Math.abs(y) - 7) < 1.2 ? grassL : grass;
      }
      return soil;
    });
    if (hop > 3) S.cyl(0, 0, 0, 0.5, 11 - hop * 0.4, 11 - hop * 0.4, shade);
    S.rot(Ry(0.06 + 0.07 * Math.cos(u * TAU)), [0, 0, 6], [0, 0, hop]);
    const w = land ? 1.6 : 0;
    // 麻袋
    const cloth = (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x);
      const front = (a - Math.PI * 0.3) * 11;
      if (Math.abs(front) < 4.6 && z > 7 && z < 15) return Math.abs(front) > 3.6 || z > 14 || z < 8 ? white : patch;
      if (land && Math.abs(z - 8 - Math.sin(a * 5) * 1.6) < 0.8) return crease;
      if (land && Math.abs(z - 3.5 + Math.sin(a * 4) * 1.2) < 0.7) return crease;
      if (Math.floor(z / 3) % 2 === 0 && Math.floor((a + 4) * 3.4) % 2 === 0 && z % 3 < 1.2) return stitch;
      return sack;
    };
    S.grp(true);
    S.ell(0, 0, 8 - sq * 0.5, 12 + w, 11.5 + w, 8 - sq * 0.6, sack, cloth);
    S.cyl(0, 0, 8 - sq * 0.5, 22 - sq, 12 + w, 10.5, sack, cloth);
    S.grp(false);
    for (const y of [-6.5, 6.5]) S.ell(6, y, 3, 7, 4.6, 3, sackL);
    S.cyl(0, 0, 21 - sq, 24 - sq, 11.4, 11.4, sackL);
    // 胴
    const top = 23 - sq;
    S.grp(true);
    S.cyl(0, 0, top, top + 8, 7.5, 6.5, shirt, (x, y, z) => (Math.abs(z - top - 4) < 1.3 ? white : shirt));
    S.ell(0, 0, top + 8, 7, 7, 3, shirt);
    S.grp(false);
    // 頭
    const hz = top + 20;
    S.ball([0, 0, hz], 10, skin, (x, y, z, nx, ny, nz) => {
      const f = nx * 0.7 + ny * 0.714, side = nx * -0.714 + ny * 0.7;
      if (nz > 0.5 + Math.abs(Math.sin(side * 9)) * 0.1 || f < 0.05) return nz < 0.55 && nz > 0.36 ? band : hair;
      if (nz > 0.38) return band;
      for (const e of [-0.34, 0.34]) {
        if (land) { if (Math.abs(nz - 0.06 - Math.abs(side - e) * 0.5) < 0.08 && Math.abs(side - e) < 0.16) return eye; }
        else if (Math.abs(side - e) < 0.11 && Math.abs(nz - 0.08) < 0.19) return eye;
        if (Math.hypot(side - e * 1.7, nz + 0.16) < 0.13) return cheek;
      }
      if (Math.abs(side) < 0.2 && nz < -0.24 && nz > (land ? -0.36 : -0.52)) return mouth;
      return skin;
    });
    const flop = Math.round(2 * Math.cos(u * TAU));
    S.chain([[-9, -2, hz + 3], [-14, -3, hz + 2 + flop], [-18, -3, hz + flop * 2]], 1.6, 1.8, band, 1);
    S.ball([-6, -3, hz - 3], 5.5, hair);
    // 袋を握る腕
    for (const s of [-1, 1]) {
      const hand = [s * 3 + 4, s * 10.5, top + 1];
      S.grp(true);
      S.rod([0, s * 6, top + 7], hand, 2.8, 2.3, shirt);
      S.grp(false);
      S.ball(hand, 2.9, skin);
    }
    S.off();
    // 土煙
    if (t % 12 < 5) {
      const s = t % 12, p = S.at(0, 0, 1);
      for (const [dx, dy, d] of [[-20, -3, -1], [-22, 4, -1], [19, -2, 1], [21, 5, 1]]) {
        S.puff(p[0] + dx + Math.round(d * s * 1.2), p[1] + dy - Math.round(s * 0.8), 2.8 - s * 0.45, ink("#efe0bc"), ink("#73401f"));
      }
    }
    if (hop > 4) for (let k = 0; k < 3; k++) S.stroke([[8 + k, 28 + k * 9], [16 - k, 28 + k * 9]], ink("#ffffff"), ink("#8b93ad"));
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
return sack_race_iso;
},
function(){
const sofa_bed_iso = (() => {
  // 変身ソファベッド　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 52, K = 0.76;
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
  const green = ramp("#3aa34a", 0.52), greenL = ramp("#74cc55", 0.52), seam = ramp("#23703c"), leg = ramp("#a5652f"), yellow = ramp("#ffcb3d", 0.45), pillow = ramp("#fff8e4", 0.35), stripe = ramp("#cdb694", 0.35);
  function still(S) {
    for (const [x, y] of [[-20, -4], [20, -4], [-20, 14], [20, 14]]) S.cyl(x, y, 0, 4, 1.6, 2.4, leg);
    S.box(0, 5, 8, 18, 11, 4, green, (x, y, z, nx, ny, nz) => (z > 10.8 ? greenL : Math.abs(x) < 0.7 || z < 5.5 ? seam : green));
  }
  function move(t, S) {
    let p;
    if (t < 10) p = 0;
    else if (t < 18) p = (t - 9) / 8;
    else if (t < 37) p = 1;
    else if (t < 45) p = 1 - (t - 36) / 8;
    else p = 0;
    // 座面
    S.box(0, 5, 13.5, 17.5, 11, 1.8, greenL, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 0.7 ? seam : greenL));
    // 背もたれ（後ろへ倒れる）
    S.rot(Rx(p * Math.PI / 2), [0, -6, 13]);
    S.grp(true);
    S.box(0, -9, 23, 18, 3, 10, green, (x, y, z, nx, ny) => {
      if (Math.abs(x) < 0.7) return seam;
      if (ny > 0.5 && Math.abs(Math.abs(x) - 9) < 1 && Math.abs(z - 25) < 1) return seam;
      return green;
    });
    S.rod([-18, -9, 32], [18, -9, 32], 3, 3, greenL);
    S.grp(false);
    S.off();
    // 肘掛け
    const h = Math.round(22 - p * 7);
    for (const x of [-21, 21]) {
      S.grp(true);
      S.box(x, 5, (4 + h) / 2, 3.6, 11.5, (h - 4) / 2, green);
      S.rod([x, -6.5, h], [x, 16.5, h], 3.8, 3.8, p < 0.5 ? greenL : green);
      S.grp(false);
    }
    // クッション
    if (p < 0.55) {
      S.rot(mul(Rz(0.25), Rx(0.25 + p * 2.4)), [-9, -2, 16]);
      S.box(-9, -2, 22, 6.5, 2.2, 6, yellow, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x + 9) < 1.2 && Math.abs(z - 22) < 1.2 ? leg : yellow));
      S.off();
    }
    // ぽんと現れる枕
    if (t >= 20 && t < 37) {
      const k = t - 20;
      const s = k < 2 ? 0.6 : k < 4 ? 1.18 : k > 14 ? 0.7 : 1;
      const lift = k < 4 ? 4 - k : 0;
      const z = 17.5 + lift;
      S.grp(true);
      S.box(-10, 4, z, 5.5 * s, 8.5 * s, 2 * s, pillow, (x, y) => (Math.abs(x + 10) < 1.4 * s ? stripe : pillow));
      S.ell(-10, 4, z + 1.4 * s, 4.6 * s, 7.4 * s, 2.4 * s, pillow, (x) => (Math.abs(x + 10) < 1.4 * s ? stripe : pillow));
      S.grp(false);
      const q = S.at(-10, 4, z);
      if (k < 6) { S.spark(q[0] - 13, q[1] - 6, k < 3 ? 2 : 1, ink("#ffffff"), ink("#ffcb3d")); S.spark(q[0] + 10, q[1] - 11, k < 3 ? 2 : 1, ink("#ffffff"), ink("#ffcb3d")); }
      if (k > 4) {
        for (let j = 0; j < 2; j++) {
          const x = 41 + j * 9, y = 19 - j * 6 - ((t >> 2) % 3);
          S.stroke([[x, y], [x + 4, y], [x, y + 4], [x + 4, y + 4]], ink("#7cbcf6"), ink("#2a55b0"));
        }
      }
    }
    if (p > 0 && p < 1) {
      const a = S.at(-22, -6 - Math.sin(p * Math.PI / 2) * 18, 16 + Math.cos(p * Math.PI / 2) * 19), b = S.at(22, -6 - Math.sin(p * Math.PI / 2) * 18, 16 + Math.cos(p * Math.PI / 2) * 19);
      for (const q of [a, b]) S.stroke([[q[0], q[1] - 3], [q[0] + 2, q[1] - 6]], ink("#bcc4d8"), ink("#8b93ad"));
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
return sofa_bed_iso;
},
function(){
const brown_sugar_milk_iso = (() => {
  // 黒糖しましまミルク　12fps・48コマ（アイソメトリック立体）
  // 2:1投影。画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 65, K = 0.95;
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
  const milk = ramp("#fff8e4", 0.32), foam = ramp("#efe0bc", 0.35), syrup = ramp("#73401f"), syrupL = ramp("#a5652f"), tan = ramp("#cc8d4b", 0.45), pearl = ramp("#34364e", 0.6), pearlHi = flat("#8b93ad");
  const lid = ramp("#e2e8f4", 0.34), dome = ramp("#cbe8ff", 0.34), straw = ramp("#a2439c"), strawD = ramp("#6e2c7e"), glint = flat("#ffffff");
  const pearls = [];
  for (let k = 0; k < 9; k++) pearls.push([k * TAU / 9, 5 + (k % 2), k]);
  for (let k = 0; k < 8; k++) pearls.push([k * TAU / 8 + 0.3, 10.5 + (k % 3), k + 9]);
  pearls.push([0.9, 16, 3], [2.0, 15, 8]);
  function still(S) {}
  function move(t, S) {
    const ph = t * TAU / N;
    const slide = t * 0.5;
    const rad = z => 12.5 + 5 * z / 40;
    // カップと中身
    S.cyl(0, 0, 0, 40, rad(0), rad(40), milk, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return milk;
      const a = Math.atan2(y, x), r = rad(z);
      if (z < 21) for (const [pa, pz, k] of pearls) {
        let turn = a - pa;
        if (turn > Math.PI) turn -= TAU; else if (turn < -Math.PI) turn += TAU;
        const da = turn * r;
        if (da > 3.2 || da < -3.2) continue;
        const dz = z - pz - Math.sin(ph * 2 + k * 1.7) * (k > 8 ? 1.5 : 0.7);
        if (da * da + dz * dz < 10.2) return (da - 1) * (da - 1) + (dz - 1.1) * (dz - 1.1) < 1 ? pearlHi : pearl;
      }
      const d2 = Math.atan2(Math.sin(a - 2.0), Math.cos(a - 2.0)) * r;
      if (Math.abs(d2) < 1.2 && z > 14 && z < 36) return glint;
      const s = a * 16;
      const wob = z + slide + 4.5 * Math.sin(s * 0.34 + 1) + 2 * Math.sin(s * 0.9);
      const b = ((wob % 12) + 12) % 12;
      const fade = (40 - z) / 40;
      const drip = Math.sin(s * 1.05) > 0.55 && ((z + slide * 1.5 - s * 2.3) % 18 + 18) % 18 < 10;
      if ((b < 5.8 - fade * 3 || (drip && z > 18)) && z > 10) return b < 1.6 ? syrupL : syrup;
      if (b < 7.6 - fade * 3 && z > 12) return tan;
      return z < 10 ? foam : milk;
    });
    // ふた
    S.cyl(0, 0, 40, 43.5, 19, 19, lid);
    S.cyl(0, 0, 43.5, 47, 15, 11, dome);
    S.cyl(0, 0, 47, 47.6, 8, 8, lid);
    // ストロー
    S.grp(true);
    S.rod([1, -1, 47], [9, -7, 60], 3.3, 3.3, straw, (x, y, z, nx, ny, nz) => (nz > 0.8 ? strawD : straw));
    S.grp(false);
    // しずく
    for (const [x, o] of [[12, 0], [67, 24]]) {
      const v = (t + o) % 48;
      if (v < 30) {
        const y = 28 + v;
        S.puff(x, y, 1.7, ink("#cbe8ff"), ink("#2a55b0"));
        S.pix(x, y - 3, ink("#2a55b0")); S.pix(x, y - 2, ink("#7cbcf6"));
      }
    }
    if (t % 24 < 6) S.spark(18, 14, t % 24 < 3 ? 2 : 1, ink("#ffffff"), ink("#ffcb3d"));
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
return brown_sugar_milk_iso;
},
function(){
const fortune_ball_iso = (() => {
  // 答えが浮かぶ占い玉　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 40;
const shell = ramp("#3a3350", 0.62), rim = ramp("#aab3c8");
const deep = flat("#16284f"), water = flat("#24528c"), lite = flat("#3280c8"), foam = flat("#b4e8ff"), foam2 = flat("#57b4ee");
const die = flat("#57b4ee"), dieHi = flat("#b4e8ff"), star = flat("#ffcb3d"), gloss = flat("#8b95ad"), glossHi = flat("#e4ebf5");
// 窓は左手前の斜め上を向く円。窓の中は専用の2軸座標で描く
const unit = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
const WN = unit([0.5, 0.78, 0.62]), WU = unit([0.78, -0.5, 0]), WV = unit([WN[1] * WU[2] - WN[2] * WU[1], WN[2] * WU[0] - WN[0] * WU[2], WN[0] * WU[1] - WN[1] * WU[0]]);
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
if (WV[2] < 0) WV.forEach((v, i) => { WV[i] = -v; });

function build(t, S) {
  const f = (t + 32) % 48, dx = f < 12 ? [0, 1, 0, -1][f % 4] : 0;
  const R = 21, Rz = 25.7;
  const rise = f < 12 ? 0 : f < 42 ? ease(f, 14, 28) : 1 - ease(f, 42, 47);
  const s = 0.2 + 0.24 * rise, ty = -0.1 + 0.12 * rise + (f > 28 && f < 42 ? Math.sin(f * 0.6) * 0.04 : 0);
  const bubbles = [];
  if (f < 22) {
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + f * 0.55, r = 0.12 + (k % 4) * 0.11; bubbles.push([Math.cos(a) * r, Math.sin(a) * r, k % 2 ? 0.075 : 0.05]); }
  } else {
    for (let k = 0; k < 3; k++) bubbles.push([-0.32 + k * 0.32, -0.45 + ((f + k * 9) % 20) / 22, 0.05]);
  }
  S.ell(dx, -dx, 0, R, R, Rz, shell, (lx, ly, lz) => {
    const p = [(lx - dx) / R, (ly + dx) / R, lz / Rz], d = dot3(p, WN);
    if (d < 0.7) {
      const g = Math.hypot(p[0] + 0.28, p[1] - 0.35, p[2] - 0.86);
      return g < 0.1 ? glossHi : g < 0.24 ? gloss : shell;
    }
    if (d < 0.79) return rim;
    const a = dot3(p, WU), b = dot3(p, WV);
    if (rise > 0.05 && b < ty + s * 0.6 && b > ty - s * 1.05 && Math.abs(a) < (b - (ty - s * 1.05)) * 0.66) {
      if (rise > 0.7 && (Math.abs(a) + Math.abs(b - ty) < 0.11)) return star;
      return rise < 0.7 ? lite : a < 0 ? dieHi : die;
    }
    for (const [u, v, r] of bubbles) if (Math.hypot(a - u, b - v) < r) return r > 0.06 ? foam2 : foam;
    return d < 0.83 ? deep : b > 0.2 ? lite : water;
  });
  if (f >= 29 && f < 40) {
    S.spark(68, 16, f % 4 < 2 ? 4 : 2, C("#fff09a"));
    S.spark(10, 58, f % 4 < 2 ? 2 : 3, C("#fff09a"));
  }
  if (f < 12) for (const s2 of [-1, 1]) for (let k = 0; k < 5; k++) S.px(40 + s2 * (33 + (f % 2)) - (k === 0 || k === 4 ? s2 : 0), 34 + k * 2, C("#8b95ad"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fortune_ball_iso;
},
function(){
const arm_wrestling_iso = (() => {
  // 腕ずもうの力くらべ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 52;
const wood = ramp("#b06c36"), woodD = ramp("#733828"), top = ramp("#d99a50"), hoop = ramp("#8b95ad");
const skinA = ramp("#f4b886", 0.45), skinB = ramp("#b86c48", 0.45), red = ramp("#d02432"), blue = ramp("#3280c8");

function build(t, S) {
  const f = t;
  let lean;
  if (f < 30) lean = 2.4 * Math.sin(f * TAU / 15) + (f % 2 ? 0.7 : 0);
  else if (f < 42) lean = 9 * ease(f, 30, 35);
  else lean = 9 * (1 - ease(f, 42, 47));
  // 樽
  const stave = (lx, ly) => (Math.floor((Math.atan2(ly, lx) + 4) * 4.4) % 2 ? wood : woodD);
  S.cyl(0, 0, -14, -5, 15, 18, wood, stave);
  S.cyl(0, 0, -5, 4, 18, 15, wood, stave);
  for (const [z, r] of [[-12, 16.2], [2, 16.4]]) S.cyl(0, 0, z, z + 2.6, r, r, hoop, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? null : hoop));
  S.cyl(0, 0, 4, 6, 15.6, 15.6, top, (lx, ly, lz, nx, ny, nz) => {
    const r = Math.hypot(lx, ly);
    return nz > 0.6 && (Math.abs(r - 10) < 0.7 || Math.abs(r - 5) < 0.6) ? wood : top;
  });
  const hx = lean, hz = 27 - Math.abs(lean) * 0.55;
  const arm = (sg, skin, cloth) => {
    const elbow = [sg * 11, -sg * 3, 10];
    const wrist = [hx + sg * 4, -sg * 1.5, hz - 3];
    const shoulder = [sg * 17, -sg * 8, 19];
    const mid = [(elbow[0] + wrist[0]) / 2 + sg, (elbow[1] + wrist[1]) / 2, (elbow[2] + wrist[2]) / 2 + 1];
    S.chain([elbow, mid], 4.4, 4.8, skin, null, 2.2);
    S.chain([mid, wrist], 4.8, 2.9, skin, null, 2);
    const half = [(elbow[0] + shoulder[0]) / 2, (elbow[1] + shoulder[1]) / 2, (elbow[2] + shoulder[2]) / 2];
    S.chain([elbow, half], 4.6, 4.8, skin, null, 2.2);
    S.chain([half, shoulder], 5.6, 6, cloth, null, 1.8);
    S.chain([half, [half[0] + sg * 0.6, half[1] - sg * 0.4, half[2] + 0.4]], 5.9, 5.9, ramp("#fff0cc", 0.35), null, 0.8);
  };
  arm(-1, skinA, red);
  arm(1, skinB, blue);
  // 組んだ拳
  S.ell(hx, 0, hz, 5.6, 5, 5.2, skinA, lx => (lx > hx + 0.6 ? skinB : skinA));
  for (let k = 0; k < 4; k++) S.chain([[hx - 4.5, 3.6, hz + 3.6 - k * 2.6], [hx + 0.5, 5.4, hz + 3 - k * 2.6]], 1.4, 1.4, k % 2 ? skinA : ramp("#f0b480", 0.45));
  S.chain([[hx + 4, 0, hz + 3], [hx - 1, 1, hz + 6]], 2.2, 1.8, skinB);
  const c = S.at([hx, 0, hz]);
  for (let k = 0; k < 3; k++) {
    const u = (f + k * 5) % 14;
    if (u >= 9) continue;
    for (const s of [-1, 1]) {
      const x = c[0] + s * (11 + u * 1.2), y = c[1] - 6 - k * 3 + u * u * 0.12;
      S.px(x, y, C("#b4e8ff")); S.px(x, y + 1, C("#57b4ee")); S.px(x - s, y - 1, C("#b4e8ff"));
    }
  }
  if (f >= 34 && f < 40) {
    S.spark(c[0] + 10, c[1] + 12, 3, C("#ffcb3d"));
    S.spark(c[0] - 13, c[1] - 8, 2, C("#ffcb3d"));
  } else if (f < 30 && f % 6 < 3) {
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) S.px(c[0] + s * (3 + (k > 1)), c[1] - 12 - k, C("#ffcb3d"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return arm_wrestling_iso;
},
function(){
const napkin_ring_iso = (() => {
  // 布を束ねるナプキンリング　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 45;
const reds = [ramp("#d02432"), ramp("#a3162a"), ramp("#ec3d3c"), ramp("#b81d31")];
const gold = ramp("#ffcb3d"), silver = ramp("#c3cbdd"), silverD = ramp("#8b95ad"), core = ramp("#8a1426");

function build(t, S) {
  const f = t;
  const slide = f < 6 ? 0 : f < 24 ? ease(f, 6, 24) : f < 40 ? 1 : 1 - ease(f, 40, 47);
  const open = f < 18 ? 0 : f < 30 ? ease(f, 18, 30) : f < 40 ? 1 : 1 - ease(f, 40, 47);
  const flut = Math.sin(f * TAU / 12);
  const rx = -3 + 7 * slide;
  // 扇のひだ：baseから先端へ広がる板。交互に高さを変えて折り目を作る
  const fan = (x0, x1, half, lift, sweep) => {
    for (let k = 0; k < 6; k++) {
      const y0 = -half + k * half / 3, y1 = y0 + half / 3, hi = k % 2;
      const tip = x1 + (hi ? sweep * 3 : 0) + (k === 0 || k === 5 ? -sweep * 2 : 0);
      const za = 5 + (hi ? 3 : 0), zb = 5 + (hi ? 0 : 3), wave = lift * (hi ? flut : -flut);
      const stripe = lx => (Math.abs(lx - (x1 - sweep * 3.5)) < 1.3 ? gold : reds[k % 4]);
      S.tri([x0, k * 1.2 - 3.6, za], [tip, y0, za - 2 + wave], [tip, y1, zb - 2 + wave], 2.2, reds[k % 4], stripe);
      S.tri([x0, k * 1.2 - 3.6, za], [tip, y1, zb - 2 + wave], [x0, k * 1.2 - 2.4, zb], 2.2, reds[k % 4], stripe);
    }
  };
  fan(rx - 3, -21, 11 + 4 * open, 1.4, -1);
  fan(rx + 3, 19, 7 + 5 * open, 1.2, 1);
  // 花彫りの銀の輪
  const oct = circle(0, 8, 9.6, 9.6, 12, TAU / 24);
  S.xpr(rx - 4.5, rx + 4.5, oct, silver, (lx, ly, lz, nx) => {
    const r = Math.hypot(ly, lz - 8);
    if (nx > 0.7) return r < 7 ? (Math.floor((Math.atan2(lz - 8, ly) + 4) * 2.5) % 2 ? core : reds[1]) : silver;
    const a = Math.atan2(lz - 8, ly), u = lx - rx;
    if (Math.abs(Math.abs(u) - 3.4) < 0.6) return silverD;
    const pu = u, pv = ((a * 10.5 + 100) % 9) - 4.5;
    if (Math.hypot(pu, pv) < 1) return gold;
    if (Math.abs(Math.hypot(pu, pv) - 2.6) < 0.9 && (Math.abs(pu) < 1.2 || Math.abs(pv) < 1.2)) return silverD;
    return silver;
  });
  const sh = (f * 2) % 48;
  if (sh < 22) {
    const p = S.at([rx - 5 + sh * 0.45, 1, 18.5]);
    S.px(p[0], p[1], WHITE); S.px(p[0] + 1, p[1], WHITE); S.px(p[0], p[1] + 1, WHITE);
  }
  if (f >= 29 && f < 37) { S.spark(62, 22, 3, C("#fff09a")); S.spark(16, 56, 2, C("#fff09a")); }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return napkin_ring_iso;
},
function(){
const smoke_signal_iso = (() => {
  // 合図ののろし　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 38, OY = 61;
const stones = [ramp("#8b95ad"), ramp("#7a8298"), ramp("#9aa3ba")];
const log = ramp("#9c5430"), logEnd = ramp("#e8a85a"), ash = ramp("#463e58");
const fr = flat("#ec3d3c"), fo = flat("#f07a24"), fy = flat("#ffcb3d"), fw = flat("#fff09a");
const smoke = ramp("#e6e0e8", 0.36);

function build(t, S) {
  const f = t, flick = [0, 1, 2, 1][Math.floor(f / 2) % 4];
  S.cyl(0, 0, -1, 1, 14, 14, ash);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU + 0.3;
    S.ell(Math.cos(a) * 15, Math.sin(a) * 15, 2, 5, 5, 4, stones[k % 3]);
  }
  S.chain([[-9, 3, 3], [9, -3, 4]], 2.4, 2.4, log, null, 1);
  S.chain([[-2, -9, 4], [2, 9, 3]], 2.4, 2.4, log, null, 1);
  S.ball([9.6, -3.2, 4], 2.2, logEnd);
  S.ball([2.2, 9.8, 3], 2.2, logEnd);
  const flame = (x, y, h, r, m) => { S.ell(x, y, 5, r, r, r * 1.1, m); S.cyl(x, y, 5, 5 + h, r, 0.3, m); };
  flame(-5, 3, 9 + flick, 3.6, fr);
  flame(4, -5, 10 - flick, 3.6, fr);
  flame(0, 0, 17 + flick, 5.6, fr);
  flame(2.5, 2.5, 12 - flick, 4.2, fo);
  flame(3.6, 3.6, 8 + flick, 2.8, fy);
  S.ball([5, 5, 6], 1.8, fw);
  for (let k = 0; k < 3; k++) {
    const age = (f + 40 - k * 16) % 48;
    const z = 23 + age * 0.52;
    const r = 3.4 + Math.min(age, 28) * 0.13 - Math.max(0, age - 40) * 0.5;
    const d = Math.max(0, age - 12) * 0.22 + Math.sin(age * 0.3) * 0.8;
    const x = d, y = -d;
    S.ball([x - r * 0.6, y + r * 0.6, z - 1], r * 0.72, smoke);
    S.ball([x + r * 0.65, y - r * 0.65, z - 1], r * 0.68, smoke);
    S.ball([x, y, z + 1], r, smoke);
  }
  for (let k = 0; k < 4; k++) {
    const u = (f + k * 7) % 16;
    S.px(OX - 9 + k * 5 + Math.sin(u * 0.7 + k) * 2, OY - 18 - u * 0.8, u < 8 ? C("#ffcb3d") : C("#f07a24"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return smoke_signal_iso;
},
function(){
const pancake_ice_iso = (() => {
  // 丸い蓮葉氷　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");
  function ease(f, a, b) { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hash(x, y) { return (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 3) % 97; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0; }

  let prims = [], post = [], wires = [], curM = null, curT = null;

  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(p) { const w = world(p); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    if (o.pts) {
      for (const p of o.pts) {
        const w = world(p), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
      }
    } else {
      const w = world(o.c), x = w[0] - w[1], y = (w[0] + w[1]) * 0.5 - w[2];
      const rx = curM || !o.e ? o.r * 1.4143 : Math.hypot(o.e[0], o.e[1]);
      const ry = curM || !o.e ? o.r * 1.2248 : Math.hypot(o.e[0] * 0.5, o.e[1] * 0.5, o.e[2]);
      a = x - rx; b = x + rx; c = y - ry; d = y + ry;
    }
    o.sb = [a, b, c, d];
    if (o.pts) o.near = Math.max(...o.pts.map(p => { const w = world(p); return w[0] + w[1] + w[2]; }));
    else { const w = world(o.c); o.near = w[0] + w[1] + w[2] + o.r * 1.7321; }
    prims.push(o);
  }
  function boxPts(x0, x1, y0, y1, z0, z1) {
    const out = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push([x, y, z]);
    return out;
  }
  function polyPlanes(pts, a0, a1) { // 2軸平面上の凸多角形（どちら回りでもよい）の側面
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = s * ey / l, b = -s * ex / l, pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[a0] = a; pl[a1] = b;
      out.push(...pl);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) { // axis方向に伸びる多角柱
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const cap = [0, 0, 0, hi, 0, 0, 0, -lo];
    cap[axis] = 1; cap[4 + axis] = -1;
    const corners = [];
    for (const p of pts) for (const v of [lo, hi]) { const q = [0, 0, 0]; q[axis] = v; q[a0] = p[0]; q[a1] = p[1]; corners.push(q); }
    add(0, { pl: polyPlanes(pts, a0, a1).concat(cap), pts: corners, mat, pat });
  }
  function circle(cx, cy, rx, ry, n, rot) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (rot || 0); out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivotを中心に回転。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, pts: boxPts(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
      const dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const n = unit(cross(u, v)), pl = [n[0], n[1], n[2], dt(n, a) + th / 2, -n[0], -n[1], -n[2], -dt(n, a) + th / 2];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const m = unit(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], n));
        pl.push(m[0], m[1], m[2], dt(m, p));
      }
      const h = th * 0.8, pts = [];
      for (const p of [a, b, c]) pts.push(...boxPts(p[0] - h, p[0] + h, p[1] - h, p[1] + h, p[2] - h, p[2] + h));
      add(0, { pl, pts, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const m = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], pts: boxPts(cx - m, cx + m, cy - m, cy + m, z0, z1), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    at(p) { return screen(p); },
    wire(a, b, c, thick) { wires.push([screen(a), screen(b), c, thick]); }, // 奥行きを考慮する細線
    px(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    dot(p, c) { const s = screen(p); S.px(s[0], s[1], c); },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 ? c : WHITE;
        S.px(x - k, y, u); S.px(x + k, y, u); S.px(x, y - k, u); S.px(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A, sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; wires = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(OX + p.sb[0] - 1)), xb = Math.min(size - 2, Math.ceil(OX + p.sb[1]));
      const ya = Math.max(1, Math.floor(OY + p.sb[2] - 1)), yb = Math.min(size - 2, Math.ceil(OY + p.sb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, nx, ny, nz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, thick] of wires) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k), d = a[2] + (b[2] - a[2]) * k;
        for (let w = 0; w < (thick || 1); w++) {
          const i = (y + w) * size + x;
          if (x < 1 || x > size - 2 || y + w < 1 || y + w > size - 2 || d < dep[i] - 2) continue;
          col[i] = c; lin[i] = c; dep[i] = d; oid[i] = 0;
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 6, id = oid[i];
        px[i] = ((col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

const OX = 40, OY = 39;
const sea = ramp("#1d3864", 0.5), seaHi = ramp("#2f64a0", 0.5), seaLo = ramp("#132344", 0.5);
const rim = ramp("#eef6ff", 0.42), ice = ramp("#a9dcf5", 0.42), iceD = ramp("#7cbfe8", 0.42);

function build(t, S) {
  const f = t, ph = f * TAU / 48;
  S.box(0, 0, -5, 17.5, 17.5, 4, sea, (lx, ly, lz, nx, ny, nz) => {
    const w = Math.sin(lx * 0.55 + ly * 0.35 - ph * 2) + Math.sin(ly * 0.7 - lx * 0.2 + ph);
    if (nz < 0.5) return Math.sin((lx + ly) * 0.5 - ph * 2) + lz > -3.6 ? seaHi : sea;
    return w > 1.35 ? seaHi : w < -1.2 ? seaLo : sea;
  });
  // [x, y, 半径, 寄る向き]
  const discs = [[-11, -10, 6, 1], [2, -12, 5, -1], [12, -9, 4.5, 1], [-12, 3, 5, -1], [-1, -1, 7.2, 0], [11.5, 2, 5.5, -1], [-9, 12.5, 4.5, 1], [3, 11, 6, 0], [13, 13, 3.6, -1]];
  const push = Math.sin(ph * 2);
  discs.forEach(([x0, y0, r, s], k) => {
    const x = x0 + s * push * 0.7, y = y0 - s * push * 0.3;
    const z = 0.8 + 1.5 * Math.sin(ph * 2 - x0 * 0.18 - y0 * 0.12);
    S.cyl(x, y, z - 2.6, z + 0.6, r, r, rim, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.6) return lz > z - 0.8 ? rim : iceD;
      const d = Math.hypot(lx - x, ly - y);
      if (d > r - 1.5) return rim;
      if (hash(lx - x + k * 11 + 40, ly - y + 40) < 8) return rim;
      return (lx - x) + (ly - y) < -r * 0.35 || d > r - 2.4 ? iceD : ice;
    });
    S.wire([x - r * 0.4, y + r * 0.1, z + 0.8], [x - r * 0.05, y - r * 0.15, z + 0.8], C("#7cbfe8"));
  });
  if (Math.abs(push) > 0.8) {
    for (const p of [[-5, -7, 3], [-7, 7, 3], [8, -3, 3], [-2, 7, 3]]) {
      const [x, y] = S.at(p);
      S.px(x, y, WHITE); S.px(x - 1, y - 2, C("#b4e8ff")); S.px(x + 2, y - 1, WHITE); S.px(x + 1, y + 1, C("#b4e8ff"));
    }
  }
  const p = S.at(f < 24 ? [2, -12, 4] : [3, 11, 4]);
  S.spark(p[0] + 2, p[1], f % 12 < 6 ? 2 : 1, C("#b4e8ff"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pancake_ice_iso;
}
]);
