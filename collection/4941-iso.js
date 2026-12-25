window.pixelBatch("4941-iso",[
function(){
const food_waste_dryer_iso = (() => {
  // 生ごみ処理機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.5, OY = 64.5, K = 0.84;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#e8ebf6", 0.45), green = ramp("#46a83c"), greenD = ramp("#236b37"), dark = ramp("#2d2538"), inside = ramp("#423a52");
  const ring = ramp("#b4b7c8"), soil = ramp("#8a4a26"), grain = ramp("#dcab68"), orange = ramp("#ea6c1f"), lime = ramp("#94bf2c"), gold = ramp("#eaae2a"), red = ramp("#d5282f"), blue = ramp("#4aa6ee");

  function build(t, S) {
    const open = t < 14, dry = t >= 32;
    const H = 17, D = 13;
    const oct = (w, d) => [[w, -d + 4], [w, d - 4], [w - 4, d], [-w + 4, d], [-w, d - 4], [-w, -d + 4], [-w + 4, -d], [w - 4, -d]];
    // 脚
    for (const x of [-10, 10]) for (const y of [-8, 8]) S.cyl(x, y, 0, 3, 2.8, 2.8, dark);
    // 中で回る野菜くず
    const a0 = t * Math.PI / 6;
    const veg = [[orange, 0], [lime, 1.26], [gold, 2.52], [greenD, 3.78], [red, 5.04]];
    const win = (x, z) => {
      const u = x, v = z - 17;
      const r = Math.hypot(u, v) * 0.93;
      if (r > 11.4) return null;
      if (r > 9) return ring;
      if (t >= 8 && !dry) {
        for (const [m, off] of veg) {
          const a = a0 + off;
          if (Math.hypot(u - Math.cos(a) * 5, v - Math.sin(a) * 5) < 2.5) return m;
        }
      } else {
        const h = -3 - Math.sqrt(Math.max(0, 1 - u * u / 70)) * -2.4;
        if (v < h - 0.4) return ((Math.floor(u * 1.3 + 40) * 7 + Math.floor(v * 1.3 + 40) * 11) % 5) < 2 ? grain : soil;
      }
      if (u - v < -7 && r > 6.6 && r < 8) return blue;
      return inside;
    };
    // 本体
    S.pr(0, 3, 32, oct(H, D), white, (x, y, z, nx, ny, nz) => {
      if (z > 26) return green;
      if (z > 24.8) return greenD;
      if (ny > 0.9) { const m = win(x, z); if (m) return m; }
      if (nx > 0.9 && z > 8 && z < 20 && Math.floor(z) % 3 === 0 && Math.abs(y) < 6) return ring;
      return white;
    });
    S.pr(0, 32, 34, oct(H, D), green, (x, y, z, nx, ny, nz) => (open && nz > 0.5 && Math.abs(x) < 11 && Math.abs(y) < 8.5 ? (Math.abs(x) < 9 && y < 6 ? dark : inside) : green));
    // 蓋
    if (open) S.xf(Rx(1.05), [0, -D, 34]);
    S.pr(0, 34, 38, oct(H - 1, D - 1), green, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x + y * 0.2 + 6) < 1 ? white : green));
    S.pr(0, 38, 40, oct(6, 3), greenD);
    S.xf(null);
    // 表示灯
    const lamp = dry ? green : open ? blue : t % 6 < 3 ? orange : gold;
    S.ell(10, D + 0.4, 29, 2.4, 1.8, 2.4, lamp);
    S.dot([9.4, D + 2.4, 29.8], WHITE, true);
    S.line([-11, D + 0.2, 29.4], [-3, D + 0.2, 29.4], green[4]);
    S.line([-13, D + 0.2, 7], [-13, D + 0.2, 22], WHITE);
    // 落ちる野菜くず
    if (t < 12) {
      const z = 58 - t * 2;
      const dx = (6 - t) * 0.4;
      S.tube([-5 + dx, 0, z + 2], [0 + dx, 0, z - 3], 3, 0.6, orange);
      S.cap([-6 + dx, -1, z + 4], [-8 + dx, -2, z + 7], 1, 0.6, greenD);
      S.ell(5 - dx, 2, z + 3, 4.6, 3.4, 2, lime);
      S.path([[7, -4, z - 4], [10, -5, z - 1], [12, -4, z - 4], [11, -4, z - 7]], 1.2, 1.2, gold);
    }
    if (dry) {
      for (let i = 0; i < 5; i++) S.dot([-6 + (i * 5) % 13, D + 0.6, 22 - ((t * 1.2 + i * 4) % 9)], grain[3], true);
      if (t % 8 < 4) { S.spark([-18, D, 30], 2, green[3]); S.spark([19, 0, 14], 1, green[3]); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_waste_dryer_iso;
},
function(){
const makgeolli_iso = (() => {
  // マッコリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.5, OY = 59, K = 0.883;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const brass = ramp("#edba28", 0.55), brassD = ramp("#c28c18"), brassL = ramp("#ffdb48", 0.45), milk = ramp("#efe6cf", 0.35), milkD = ramp("#d9ccb0", 0.3);
  const gray = ramp("#8b8ea3"), wood = ramp("#8a4a26"), foam = C("#ffffff"), foamD = C("#b9a98e"), gold = C("#ffd545");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const bob = Math.sin(ph * 2);
    // 浅い椀
    const bx = 13, by = 8;
    S.cyl(bx, by, 0, 2.4, 9, 9, brassD);
    S.cyl(bx, by, 2.4, 10, 10, 18, brass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - bx, y - by) < 15.8 ? milk : brassL;
      return brass;
    });
    // やかん
    const P = [-12, -5, 28 + bob];
    const tilt = Ry(0.34);
    S.xf(tilt, P);
    const [cx, cy, cz] = P;
    S.cyl(cx, cy, cz - 9, cz, 13, 14.6, brass);
    S.ell(cx, cy, cz, 14.6, 14.6, 9, brass, (x, y, z) => {
      for (const q of [[-4, 13, 4, 3.2], [8, 11, -1, 2.6], [12, 3, 4, 2.4]]) {
        const d = Math.hypot(x - cx - q[0], y - cy - q[1], (z - cz - q[2]) * 1.2) / q[3];
        if (d < 0.7) return brassD;
        if (d < 1.1) return brassL;
      }
      return brass;
    });
    S.cyl(cx, cy, cz + 8, cz + 10, 8.6, 8, brassL);
    S.ell(cx, cy, cz + 12, 2.8, 2.8, 2.6, wood);
    // 持ち手
    const h = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI - i / 10 * Math.PI; h.push([cx + Math.cos(a) * 12, cy, cz + 6 + Math.sin(a) * 14]); }
    for (let i = 0; i < 10; i++) S.cap(h[i], h[i + 1], i > 2 && i < 7 ? 2.6 : 1.7, i > 2 && i < 7 ? 2.6 : 1.7, i > 2 && i < 7 ? wood : gray);
    // 注ぎ口
    S.cap([cx + 12, cy + 2, cz - 3], [cx + 18, cy + 4, cz + 1], 4.2, 3, brass);
    S.cap([cx + 18, cy + 4, cz + 1], [cx + 22, cy + 6, cz + 5], 3, 2.2, brass);
    S.xf(null);
    const rel = apply(tilt, [22, 11 - 5, 5]);
    const tip = [cx + rel[0], cy + rel[1], cz + rel[2]];
    // 注ぐ流れ
    const end = [bx - 1, by - 1, 10];
    const sp = [tip, [tip[0] + 3.4, tip[1] + 1.4, tip[2]], [(tip[0] + end[0]) / 2 + 4, (tip[1] + end[1]) / 2 + 1, (tip[2] + end[2]) / 2 + 2], end];
    S.path(sp, 1.6, 2.2, milk);
    for (let k = 0; k < 3; k++) {
      const u = ((t * 2 + k * 8) % 24) / 24;
      S.dot([sp[1][0] + (end[0] - sp[1][0]) * u + 2.4 * Math.sin(u * Math.PI), sp[1][1] + (end[1] - sp[1][1]) * u + 2, sp[1][2] + (end[2] - sp[1][2]) * u + 1], foam, true);
    }
    S.ell(end[0], end[1], 10, 4 + (t % 4 < 2 ? 1 : 0), 4, 1.4, ramp("#ffffff", 0.25));
    // はじける泡
    [[6, 8, 0], [9, -1, 5], [-1, 10, 9], [2, -8, 13], [11, 3, 18], [-7, 6, 21]].forEach(q => {
      const u = (t + q[2]) % 24, p = [bx + q[0], by + q[1], 10.4];
      if (u < 14) {
        const r = 1 + Math.floor(u / 6);
        S.ell(p[0], p[1], p[2], r + 0.3, r + 0.3, r + 0.2, milkD);
        S.pix(p, -1, -1, foam);
      } else if (u < 18) {
        S.pix(p, -3, -2, foamD); S.pix(p, 3, -2, foamD); S.pix(p, 0, -4, foamD);
      }
    });
    if (t % 16 < 6) S.spark([29, -2, 17], t % 16 < 3 ? 1 : 2, gold);
    if ((t + 8) % 16 < 6) S.spark([24, -12, 30], 1, gold);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return makgeolli_iso;
},
function(){
const obidome_netsuke_iso = (() => {
  // 根付の飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.5, OY = 55, K = 0.829;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const ivory = ramp("#f0dcb8", 0.45), ivoryL = ramp("#f8ead0", 0.42), pink = ramp("#f0909c", 0.4), cord = ramp("#d5282f"), cordD = ramp("#a5182c");
  const jade = ramp("#25998f"), gold = ramp("#eaae2a"), ink = ramp("#7a4a2a"), stand = ramp("#3a3450"), z1 = C("#4aa6ee");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const sw = Math.sin(ph) * 3.2;
    const tw = t >= 20 && t < 32 ? [0, 0.18, 0.32, 0.12, -0.04, 0.24, 0.32, 0.16, 0, -0.05, 0, 0][t - 20] : 0;
    const br = Math.sin(ph * 2) * 0.6;
    // 体（頭は左下向き）
    S.ell(0, -5, 12 + br * 0.5, 14, 17, 12 + br, ivory, (x, y, z) => (Math.abs(Math.hypot(y + 9, z - 8) - 8.6) < 0.55 && x > 6 && z < 15 ? ivoryL : ivory));
    S.ell(7, -12, 9, 9, 10, 9, ivory);
    S.ell(-7, -12, 9, 9, 10, 9, ivory);
    S.ell(0, -22, 12, 5, 5, 5, ivoryL);
    // 前足
    S.ell(-5.6, 14, 3.4, 4, 6.4, 3.2, ivoryL);
    S.ell(5.6, 14, 3.4, 4, 6.4, 3.2, ivoryL);
    // 頭
    S.ell(0, 12, 14, 11, 10.4, 9.8, ivory);
    S.ell(0, 19.4, 10.8, 6, 4.4, 4.4, ivoryL);
    // 耳
    for (const sg of [-1, 1]) {
      const lift = sg > 0 ? tw : tw * 0.4;
      S.xf(mul(Rz(sg * -0.2), Rx(-0.34 - lift)), [sg * 4.6, 9, 21]);
      S.ell(sg * 4.6, -3, 21, 4.2, 14, 2.8, ivoryL, (x, y, z) => (z > 21.6 && Math.hypot((x - sg * 4.6) / 2.3, (y + 4) / 10) < 1 ? pink : ivoryL));
      S.xf(null);
    }
    // 眠る顔
    for (const sg of [-1, 1]) S.line([sg * 3, 22, 17], [sg * 4.6, 21.6, 15.6], ink[0], true), S.line([sg * 4.6, 21.6, 15.6], [sg * 7, 20.4, 16.4], ink[0], true);
    S.ell(0, 23.4, 12.4, 1.6, 1.2, 1.2, pink);
    S.line([0, 23.8, 11], [0, 23.8, 9.4], ink[1], true);
    S.line([0, 23.8, 9.4], [2, 23.2, 8.6], ink[1], true);
    S.line([0, 23.8, 9.4], [-2, 23.2, 8.6], ink[1], true);
    S.ell(-7.6, 19, 11.4, 2, 1.4, 1.4, pink);
    S.ell(7.6, 19, 11.4, 2, 1.4, 1.4, pink);
    // 緒締め玉と赤い組紐
    const B = [13 + sw * 0.4, -13 - sw * 0.4, 31];
    const braid = (pts, r) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 3));
        for (let k = 0; k < n; k++) {
          const p = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
          S.cap(p(k / n), p((k + 1) / n), r, r, (i + k) % 2 ? cordD : cord);
        }
      }
    };
    const s = sw * 0.707;
    braid([B, [B[0] - 7 + s, B[1] + 7 - s, 39], [B[0] - 4 + s, B[1] + 4 - s, 46], [B[0] + 4 + s, B[1] - 4 - s, 46], [B[0] + 6 + s, B[1] - 6 - s, 40], B], 1.3);
    braid([B, [8, -10, 26], [4, -7, 22]], 1.4);
    const E = [20 + s, -4 - s, 21];
    braid([B, [19 + s * 0.6, -10 - s * 0.6, 30], E], 1.2);
    S.cyl(E[0], E[1], E[2] - 3, E[2], 2.6, 2.4, gold);
    S.cyl(E[0] - sw * 0.2, E[1] + sw * 0.2, E[2] - 13, E[2] - 3, 4.2, 2.2, cord, (x, y) => (Math.floor(Math.atan2(y - E[1], x - E[0]) * 4 + 20) % 2 ? cordD : cord));
    S.ell(B[0], B[1], B[2], 5, 5, 5, jade, (x, y, z) => (Math.abs(z - B[2] + (x - B[0]) * 0.3) < 0.8 ? gold : jade));
    S.dot([B[0] - 1, B[1] + 3, B[2] + 4], WHITE, true);
    const zz = t % 24;
    if (zz < 16) {
      const p = [-14, 18, 24];
      const ox = Math.round(-zz * 0.3), oy = Math.round(-zz * 0.6);
      for (const [x, y] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) S.pix(p, x + ox, y + oy, z1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return obidome_netsuke_iso;
},
function(){
const baseball_base_iso = (() => {
  // 滑り込みのベース　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.5, OY = 52, K = 0.739;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const dirt = ramp("#bd7438", 0.5), dirtD = ramp("#95542a"), dirtL = ramp("#d99650"), white = ramp("#f2f3fb", 0.45), strap = ramp("#b4b7c8");
  const sock = ramp("#e8ebf6", 0.45), red = ramp("#d5282f"), pants = ramp("#2f74d4"), shoe = ramp("#3a3050", 0.5), sole = ramp("#8b8ea3"), spike = ramp("#dadce6", 0.45);
  const dust = ramp("#e0bc8c", 0.35), gold = C("#ffd545");

  function build(t, S) {
    const off = t < 12 ? -7 + 7 * Math.sin(t / 12 * Math.PI / 2) : t < 36 ? 0 : -7 * (t - 36) / 12;
    const bump = t >= 11 && t < 23 ? [2, 3, 2, 0, -0.6, 0, 1, 1, 0, 0, 0, 0][t - 11] : 0;
    // 土
    const ground = [[27, -16], [27, 16], [16, 27], [-16, 27], [-27, 16], [-27, -16], [-16, -27], [16, -27]];
    S.pr(0, 0, 5, ground, dirtD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.6 ? dirt : dirtD;
      const h = Math.abs(Math.floor(x * 0.55 + 40) * 37 + Math.floor(y * 0.55 + 40) * 91) % 23;
      return h === 0 ? dirtL : h === 1 ? dirtD : dirt;
    });
    // 塁
    S.box(10, -2, 7.5 + bump, 11, 11, 2.6, white, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x - 10) > 8.6 || Math.abs(y + 2) > 8.6) ? strap : white));
    // 脚（すべり込み）
    const o = off;
    S.cap([-23 + o, 4, 33], [-13 + o, 3, 21], 6.4, 5.4, sock);
    for (const d of [0.34, 0.56]) {
      const p = u => [-23 + o + 10 * u, 4 - u, 33 - 12 * u];
      S.tube(p(d), p(d + 0.1), 6.5, 6.3, red);
    }
    S.cap([-13 + o, 3, 21], [-6 + o, 2, 14], 4.8, 4.2, pants);
    // スパイク（爪先を上げ、底の歯が前を向く）
    const P = [-3 + o, 2, 13];
    S.xf(Ry(-0.62), P);
    S.box(P[0] + 4, P[1], P[2] + 1, 7.5, 5, 4, shoe);
    S.dome(P[0] + 11, P[1], P[2] - 3, 6, 5, 7.6, shoe);
    S.ell(P[0] - 2, P[1], P[2] + 3, 4.4, 4.4, 4, shoe);
    S.box(P[0] + 6.5, P[1], P[2] - 4, 11, 5.4, 1.2, sole);
    for (let k = 0; k < 4; k++) for (const sy of [-4.4, 4.4]) S.tube([P[0] - 2 + k * 5.2, P[1] + sy, P[2] - 5], [P[0] - 1 + k * 5.2, P[1] + sy * 1.15, P[2] - 9], 1.7, 0.4, spike);
    for (let k = 0; k < 3; k++) S.line([P[0] + 3 + k * 3, P[1] - 3, P[2] + 5.4], [P[0] + 3 + k * 3, P[1] + 3, P[2] + 5.4], WHITE, true);
    S.xf(null);
    // 土煙
    const u = t < 12 ? t / 12 * 0.4 : (t - 12) / 36;
    [[2, 17, 5.6, -10, 6], [-6, 14, 4.6, -6, 3], [8, 19, 3.8, -2, 3], [24, -14, 3.4, 6, -6], [-14, 16, 3.2, -4, 2]].forEach((q, i) => {
      if (i === 3 && (t < 11 || t > 34)) return;
      const s = Math.sin(Math.min(1, u * 1.1 + 0.25) * Math.PI);
      const r = q[2] * (0.45 + 0.65 * s), x = q[0] + q[3] * u, y = q[1] + q[4] * u, z = 6 + r * 0.7 + u * 6;
      S.ell(x, y, z, r, r, r * 0.8, dust);
      S.ell(x + r * 0.9, y - r * 0.2, z - 1, r * 0.6, r * 0.6, r * 0.5, dust);
      S.ell(x - r * 0.5, y + r * 0.4, z + r * 0.5, r * 0.5, r * 0.5, r * 0.5, dust);
    });
    if (t >= 11 && t < 30) {
      for (let k = 0; k < 6; k++) {
        const v = (t - 11) / 18, a = -2.4 + k * 0.5;
        S.ell(16 + Math.cos(a) * 14 * v, 4 + Math.sin(a) * 18 * v + k, 10 + Math.sin(v * Math.PI) * (10 + k), 1.3, 1.3, 1.3, k % 2 ? dirtL : dirt);
      }
      if (t < 18) { S.spark([22, -12, 24], 3, gold); S.spark([8, -16, 24], 1, gold); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return baseball_base_iso;
},
function(){
const finless_porpoise_iso = (() => {
  // スナメリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.708;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#a3b1c9", 0.5), skinD = ramp("#8493b0"), belly = ramp("#e6eef7", 0.4), ink = ramp("#251728", 0.3), pink = ramp("#ff9ab8", 0.4);
  const ring = C("#4aa6ee"), ringL = C("#e0f3ff"), bub = C("#4aa6ee"), mouth = C("#56627e");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const bob = Math.sin(ph * 2) * 2;
    const spin = t >= 30 ? (t - 30) / 18 * Math.PI * 2 : 0;
    const flip = Math.sin(ph * 4) * 3.2;
    const O = [0, 0, 18];
    const turn = spin ? Rz(spin) : Rz(0);
    S.xf(turn, O, [0, 0, bob]);
    const paint = (x, y, z) => (z < 14.4 - Math.max(0, -x) * 0.12 ? belly : skin);
    // 尾びれ（水平）と尾の付け根
    const tz = 19 + flip;
    S.pr(0, tz - 1.1, tz + 1.1, [[-31, -13], [-26, -12], [-20, -1.4], [-22, 0]], skin);
    S.pr(0, tz - 1.1, tz + 1.1, [[-22, 0], [-20, 1.4], [-26, 12], [-31, 13]], skin);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = -22 + u * 24, r = 2.4 + u * 8.6;
      S.ell(x, 0, 18 + flip * (1 - u) * (1 - u) - (u - u * u) * 1, r * 1.1, r, r, skin, paint);
    }
    // 胸びれ
    for (const sg of [-1, 1]) S.cap([3, sg * 9, 13], [-4 - flip * 0.3, sg * 18, 6], 3.6, 1, skinD);
    // 丸い頭と体
    S.ell(3, 0, 19, 15, 12.4, 12, skin, paint);
    S.ell(12, 0, 20, 11.6, 11.4, 11.4, skin, paint);
    S.ell(9, -2, 27.6, 4.6, 3.6, 2.6, ramp("#c6d2e2", 0.4));
    // 笑み顔（両側と正面）
    for (const sg of [-1, 1]) {
      const e = [18.6, sg * 8.2, 22.6];
      if (t % 24 === 14 || t % 24 === 15) S.line([17, sg * 9.8, 22.4], [20.6, sg * 8.6, 22.4], ink[0]);
      else {
        S.ell(e[0], e[1], e[2], 2.3, 2.3, 2.6, ink);
        S.dot([e[0] + 1.6, e[1] + sg * 1.4, e[2] + 1.8], WHITE);
      }
      S.ell(20.2, sg * 8, 17.6, 1.8, 2, 1.4, pink);
      S.line([23.6, sg * 0.4, 16], [22.4, sg * 4, 15.8], mouth);
      S.line([22.4, sg * 4, 15.8], [20.2, sg * 7.6, 17.4], mouth);
    }
    S.xf(null);
    // 水の輪
    if (t < 30) {
      for (let k = 0; k < 2; k++) {
        const u = (t - k * 10) / 20;
        if (u < 0 || u > 1) continue;
        const x = 27 + u * 8, z = 18 + u * 17 + bob, r = 2.6 + u * 4;
        for (let i = 0; i < 40; i++) {
          const a = i / 40 * TAU;
          S.dot([x, Math.cos(a) * r, z + Math.sin(a) * r], Math.sin(a) > 0.2 ? ringL : ring);
          S.dot([x, Math.cos(a) * (r + 1.3), z + Math.sin(a) * (r + 1.3)], ring);
        }
      }
    }
    [[-20, 8, 30, 0], [2, 20, 5, 17], [18, -15, 9, 31], [-10, -10, 33, 40]].forEach(q => {
      const u = ((t + q[3]) % 48) / 48, p = [q[0], q[1], q[2] + u * 7];
      for (const [x, y] of [[-1, -2], [0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1]]) S.pix(p, x, y, bub);
      S.pix(p, -1, -1, ringL);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return finless_porpoise_iso;
},
function(){
const water_bed_iso = (() => {
  // ウォーターベッド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 51.5, K = 0.716;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a4a26"), woodD = ramp("#5e2e1d"), pad = ramp("#dcab68"), gold = ramp("#eaae2a");
  const w0 = ramp("#1f4aa8"), w1 = ramp("#2766c4"), w2 = ramp("#3b93e6"), w3 = ramp("#6cc0f6"), w4 = ramp("#c4ecff", 0.35);
  const white = ramp("#f2f3fb", 0.42), seam = ramp("#b9bbd6"), sparkC = C("#e0f3ff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const surf = x => 17 + Math.sin(ph * 3 + x * 0.2) * 2.8 * Math.sin(Math.max(0, Math.min(1, (x + 24) / 49)) * Math.PI);
    // 脚・枠
    for (const x of [-27, 27]) for (const y of [-14, 14]) S.box(x, y, 1.5, 2.4, 2.4, 1.5, woodD);
    S.box(0, 0, 6, 27, 16, 3.4, wood, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(((x + 30) % 13) - 6.5) < 1.3 && Math.abs(z - 6) < 1.3) return gold;
      return ny > 0.5 && Math.abs(z - 4.2) < 0.6 ? woodD : wood;
    });
    // ヘッドボードと足板
    S.box(-28, 0, 16, 2.6, 17, 13, wood, (x, y, z, nx) => (nx > 0.5 && Math.abs(y) < 12 && z > 18 && z < 26 ? pad : wood));
    S.cap([-28, -15, 30.4], [-28, 15, 30.4], 2.4, 2.4, woodD);
    S.box(27.6, 0, 9, 2.2, 17, 6, woodD);
    // 水のマット（波打つ帯を並べる）
    const bubbles = [[-14, 0, 1.7], [-3, 13, 2.3], [8, 29, 1.6], [18, 7, 2.1], [2, 38, 1.4], [13, 20, 1.3]];
    for (let i = 0; i < 24; i++) {
      const x0 = -25 + i * 2.08, xc = x0 + 1.04;
      const h = surf(xc), slope = surf(xc + 1.5) - surf(xc - 1.5);
      S.box(xc, 0.5, (9 + h) / 2, 1.1, 14, (h - 9) / 2, w2, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          if (Math.abs(y - 0.5) > 12.4) return w4;
          if (slope > 0.55) return w4;
          if (slope < -0.55) return w2;
          return Math.sin(x * 0.45 + y * 0.45 - ph * 4) > 0.8 ? w4 : w3;
        }
        if (ny > 0.5) {
          for (const q of bubbles) {
            const u = ((t + q[1]) % 48) / 48;
            const bx = q[0] + Math.sin(u * 12) * 1.5, bz = 10 + u * (surf(q[0]) - 11);
            const d = Math.hypot(x - bx, z - bz);
            if (d < q[2] - 0.5) return w3;
            if (d < q[2] + 0.5) return w4;
          }
          if (z > h - 1.6) return w4;
          if (z < 11) return w0;
          return Math.sin(x * 0.4 + z * 0.9 - ph * 4) > 0.85 ? w3 : z < 13 ? w1 : w2;
        }
        return z < 12 ? w0 : w1;
      });
    }
    // 枕
    const pz = surf(-17) + 2.6;
    S.xf(Ry(-(surf(-13) - surf(-21)) * 0.04), [-17, 0, pz]);
    S.box(-17, 0, pz, 5.4, 9.6, 2, white, (x, y) => (Math.abs(y) < 0.6 ? seam : white));
    for (const sg of [-1, 1]) S.ell(-17, sg * 8.4, pz, 6, 3.4, 2.8, white);
    S.ell(-17, 0, pz + 0.6, 5.6, 8.6, 2.8, white);
    S.xf(null);
    // 跳ねるしずく
    [[2, 8, 0], [12, -4, 16], [19, 6, 32]].forEach(q => {
      const u = ((t + q[2]) % 24) / 24;
      if (u < 0.7) {
        const v = u / 0.7;
        S.ell(q[0] + v * 4, q[1], surf(q[0]) + 2 + Math.sin(v * Math.PI) * 11, 1.6, 1.6, 2, w3);
      }
    });
    if (t % 16 < 8) S.spark([-4, -8, 26], t % 16 < 4 ? 1 : 2, sparkC);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return water_bed_iso;
},
function(){
const sos_emergency_post_iso = (() => {
  // 非常通報ポール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61.5, K = 0.829;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const yel = ramp("#f0b814", 0.5), gray = ramp("#8b8ea3"), grayL = ramp("#b4b7c8"), dark = ramp("#2d2538"), white = ramp("#f2f3fb", 0.45);
  const red = ramp("#d5282f"), redL = ramp("#ff5a48", 0.4), l0 = ramp("#1e48c0"), l1 = ramp("#2a78ee"), l2 = ramp("#54b0ff", 0.4), l3 = ramp("#c8ecff", 0.3);
  const wave = C("#54b0ff"), waveD = C("#2a78ee"), alarm = C("#f2493f");

  function build(t, S) {
    const glow = t % 12 < 6;
    // 土台
    S.box(0, 0, 2, 15, 15, 2, gray);
    S.box(0, 0, 5.4, 11, 11, 1.4, dark);
    // 黄色い柱（正面は +y）
    S.box(0, 0, 28, 8.6, 8, 22, yel, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x : y;
      if (z < 12) return Math.floor((u + z + 40) / 3.2) % 2 ? dark : yel;
      if (ny > 0.5) {
        if (Math.abs(x) < 6 && z > 16 && z < 27) {
          if (Math.abs(x) > 5 || z < 17.2 || z > 25.8) return grayL;
          return Math.floor(z / 2.2) % 2 ? dark : grayL;
        }
      }
      return yel;
    });
    // 赤い押しボタン
    const round = r => circle(0, 39, r, r, 24);
    S.pr(1, 8, 9.6, round(7.6), white);
    S.ell(0, 9.6, 39, 5.4, 3.4, 5.4, glow ? redL : red);
    S.dot([-1.8, 13, 41.4], WHITE); S.dot([-0.8, 13, 41.8], WHITE);
    // 青い回転灯
    S.box(0, 0, 51.4, 10, 9.4, 1.6, grayL);
    S.cyl(0, 0, 53, 54.6, 7.8, 7.8, gray);
    const lamp = (x, y, z) => {
      const d = (((Math.atan2(y, x) - (t % 12) / 12 * TAU) % TAU) + TAU) % TAU;
      return d < 0.8 ? l3 : d < 1.7 ? l2 : d > 4 ? l0 : l1;
    };
    S.cyl(0, 0, 54.6, 59, 6.8, 6.8, l1, lamp);
    S.dome(0, 0, 59, 6.8, 6.8, 6, l1, lamp);
    S.dot([-3, 3, 64], WHITE); S.dot([-4, 2.4, 63], WHITE);
    // 広がる波（水平の輪）
    for (let k = 0; k < 2; k++) {
      const r = 11 + ((t + k * 6) % 12);
      for (let i = -9; i <= 9; i++) {
        for (const base of [-Math.PI / 4, Math.PI * 3 / 4]) {
          const a = base + i / 9 * 0.62;
          S.dot([Math.cos(a) * r, Math.sin(a) * r, 58], wave);
          if (Math.abs(i) < 6) S.dot([Math.cos(a) * (r + 1.2), Math.sin(a) * (r + 1.2), 58], waveD);
        }
      }
    }
    if (glow) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) S.pix([0, 10, 39], s * (10 + k), 0, alarm);
        for (let k = 0; k < 2; k++) { S.pix([0, 10, 39], s * (9 + k), -6 - k, alarm); S.pix([0, 10, 39], s * (9 + k), 6 + k, alarm); }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sos_emergency_post_iso;
},
function(){
const mine_tunnel_rails_iso = (() => {
  // 灯りの灯る坑道　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38, OY = 54.5, K = 0.673;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#716279", 0.55), rockD = ramp("#54475f"), rockL = ramp("#958598"), void0 = flat("#0c0814"), void1 = flat("#160f22"), void2 = ramp("#3a3048", 0.3);
  const soil = ramp("#6a4a34"), soilD = ramp("#4a3426"), wood = ramp("#8a4a26"), woodL = ramp("#b56d35"), rail = ramp("#b4b7c8"), dark = ramp("#2d2538");
  const o1 = ramp("#2f74d4"), o2 = ramp("#4aa6ee", 0.45), lampA = ramp("#ffd545", 0.3), lampB = ramp("#ffe668", 0.2), ray = C("#ffd545"), rayD = C("#eaae2a"), gl = C("#9fdcff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const stone = (x, y, z) => {
      const h = Math.abs(Math.floor((x + y) / 4.2 + Math.floor(z / 4.5) * 0.5 + 40) * 37 + Math.floor(z / 4.5) * 91) % 7;
      return h === 0 ? rockL : h < 3 ? rockD : rock;
    };
    // 床
    S.box(0, 0, 2, 22, 26, 2, soilD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x) < 13 ? soil : soilD) : stone(x, y, z)));
    // 左の岩壁と奥の岩壁
    S.box(-20, -1, 23, 3, 23, 19, rock, stone);
    S.box(2, -25, 23, 23, 3, 19, rock, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const inside = (w, h) => Math.abs(x) < w && (z < h - w || Math.hypot(x, z - (h - w)) < w);
        if (inside(4.4, 20)) return void0;
        if (inside(8, 27)) return void1;
        if (inside(12, 33)) return void2;
      }
      return stone(x, y, z);
    });
    for (const q of [[-19, -22, 40, 7], [-8, -25, 42, 6], [8, -25, 42, 7], [21, -24, 39, 6], [-20, -10, 42, 6], [-20, 4, 41, 5], [-20, 18, 39, 5]]) {
      S.ell(q[0], q[1], q[2], q[3], q[3], q[3] * 0.62, rock, stone);
    }
    S.ell(20, -14, 6, 4, 6, 4, rock, stone);
    S.ell(20, 16, 5, 3.6, 4.6, 3.2, rock, stone);
    // 線路と枕木
    for (let y = -20; y <= 24; y += 6.4) S.box(0, y, 4.8, 11, 1.7, 0.9, woodL);
    for (const x of [-6.4, 6.4]) S.box(x, 2, 6.4, 0.9, 24, 0.9, rail);
    // 木の支柱
    for (const y of [-19, -2]) {
      for (const x of [-14, 14]) S.box(x, y, 21, 2, 2, 17, wood, (lx, ly, lz) => (Math.floor(lz * 0.7 + lx) % 6 === 0 ? woodL : wood));
      S.box(0, y, 39.6, 17.6, 2.4, 2.2, woodL);
      for (const sg of [-1, 1]) S.tube([sg * 13, y, 31], [sg * 7, y, 38], 1.3, 1.3, wood);
    }
    // 青い鉱石
    [[-16.4, 12, 16, 0], [-16.4, -10, 28, 12], [-17, 21, 8, 24], [-11, -21.6, 14, 36], [18, -21.6, 26, 30], [19, 15, 8, 6]].forEach(q => {
      const [x, y, z, off] = q;
      S.gem(x + 0.6, y, z + 1.6, 2.8, 2.8, 6, o2);
      S.gem(x + 1.6, y + 2.8, z - 0.8, 2.2, 2.2, 4, o1);
      S.gem(x + 1, y - 2.8, z - 1.2, 2, 2, 3.4, o1);
      const u = (t + off) % 24;
      if (u < 8) S.spark([x + 2, y + 1, z + 6], u > 2 && u < 6 ? 3 : 1, gl);
    });
    // 吊り灯
    const a = Math.sin(ph * 2) * 0.3;
    const P = [0, 2.4, 38];
    S.xf(Ry(a), P);
    S.cyl(0, 2.4, 30, 38, 0.6, 0.6, rail);
    S.cyl(0, 2.4, 28.6, 30.6, 5.2, 3, dark);
    S.cyl(0, 2.4, 21.6, 28.6, 4.6, 4.6, t % 8 < 4 ? lampA : lampB, (x, y, z) => (Math.hypot(x, y - 2.4) && Math.abs(x + y - 2.4) < 1.2 ? lampB : t % 8 < 4 ? lampA : lampB));
    S.cyl(0, 2.4, 20, 21.6, 5.4, 5.4, dark);
    S.xf(null);
    const c = apply(Ry(a), [0, 0, -13]);
    const L = [c[0], 2.4, 38 + c[2]];
    for (let k = 0; k < 8; k++) {
      const q = k * Math.PI / 4 + 0.39, r = 9 + (t % 8 < 4 ? 0 : 1);
      S.pix(L, Math.round(Math.cos(q) * r), Math.round(Math.sin(q) * r), ray);
      S.pix(L, Math.round(Math.cos(q) * (r + 1)), Math.round(Math.sin(q) * (r + 1)), rayD);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mine_tunnel_rails_iso;
},
function(){
const raised_bog_iso = (() => {
  // 苔の高層湿原　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36.5, OY = 51.5, K = 0.739;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const peat = ramp("#6e3a1e"), peatD = ramp("#4a2a1c"), red = ramp("#b4463c"), redL = ramp("#d8694a"), redD = ramp("#8a2c34");
  const moss = ramp("#62902c"), mossL = ramp("#8fba38"), mossD = ramp("#406622"), water = ramp("#2f74d4"), waterL = ramp("#4aa6ee"), ripple = ramp("#bcdcf6", 0.3);
  const plank = ramp("#dcab68"), plankD = ramp("#b7824a"), stem = ramp("#b4c250"), fluff = ramp("#f4f4fa", 0.36), seed = C("#ffffff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // 泥炭の土台
    const oct = [[27, -13], [27, 13], [13, 27], [-13, 27], [-27, 13], [-27, -13], [-13, -27], [13, -27]];
    S.pr(0, 0, 7, oct, peat, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return mossD;
      if (z > 5.2 - Math.abs(Math.sin((x - y) * 0.7)) * 1.4) return mossD;
      return Math.floor(z * 0.8 + Math.sin((x + y) * 0.3)) % 2 ? peatD : peat;
    });
    const mound = (x, y, rx, ry, rz, c, hi, lo) => {
      S.dome(x, y, 7, rx, ry, rz, c, (lx, ly, lz) => {
        const h = Math.abs(Math.floor(lx * 0.8 + 60) * 37 + Math.floor(ly * 0.8 + 60) * 91 + Math.floor(lz) * 17) % 11;
        return h < 2 ? hi : h < 4 ? lo : c;
      });
    };
    mound(-15, -13, 11, 11, 9, red, redL, redD);
    mound(1, -18, 11, 8, 7, moss, mossL, mossD);
    mound(15, -13, 10, 10, 8, red, redL, redD);
    mound(-19, 4, 7, 9, 6, moss, mossL, mossD);
    mound(20, 1, 6, 8, 4.6, moss, mossL, mossD);
    mound(-13, 17, 8, 8, 4.4, red, redL, redD);
    // 小池
    const P = [1, 5];
    S.pr(0, 7, 7.9, circle(P[0], P[1], 14, 13, 24), water, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot((x - P[0]) / 14, (y - P[1]) / 13);
      if (nz < 0.5 || d > 0.9) return mossL;
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 12) % 24) / 24;
        if (Math.abs(d - (0.18 + u * 0.66)) < 0.045) return ripple;
      }
      return d > 0.68 ? water : waterL;
    });
    S.line([-6, 6, 8], [-1, 1, 8], WHITE);
    // 木道
    for (let i = 0; i < 6; i++) {
      const x = 22 - i * 3.2, y = 7 + i * 3.5;
      S.box(x, y, 9.4, 4.8, 1.45, 0.9, i % 2 ? plankD : plank);
    }
    // 綿毛の草
    [[-21, -5, 19, 0], [-12, -15, 24, 1], [-3, -19, 18, 2], [14, -15, 16, 3], [21, -5, 19, 4], [-17, 14, 14, 5]].forEach(q => {
      const s = Math.sin(ph * 2 + q[3] * 0.9) * 2.4 * 0.707;
      const base = [q[0], q[1], 9], mid = [q[0] + s * 0.3, q[1] - s * 0.3, 9 + q[2] * 0.55], top = [q[0] + s, q[1] - s, 9 + q[2]];
      S.cap(base, mid, 0.85, 0.85, stem);
      S.cap(mid, top, 0.85, 0.85, stem);
      S.ell(top[0], top[1], top[2] + 1, 3.4, 3.4, 3, fluff);
      S.ell(top[0] - 1.8, top[1] + 1.8, top[2] - 0.6, 2, 2, 1.8, fluff);
      S.ell(top[0] + 1.6, top[1] - 1.6, top[2] + 2.2, 2, 2, 1.8, fluff);
    });
    const u = (t % 48) / 48;
    const sp = [-22 + u * 44, 6 - u * 36, 32 + Math.sin(u * 19) * 3];
    S.dot(sp, seed, true); S.pix(sp, 1, 0, seed); S.pix(sp, 0, -1, seed);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raised_bog_iso;
},
function(){
const quena_iso = (() => {
  // ケーナ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 28, OY = 67, K = 1.015;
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
  function C(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const WHITE = C("#ffffff");
  let OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 反時計回りの凸多角形の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function circle(cx, cy, rx, ry, n) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  const S = {
    // 位置合わせ：pivot を中心に M で回し、T だけ平行移動
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = apply(M, p);
      curM = M;
      curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    pr(ax, a0, a1, pts, mat, pat) { // 角柱。ax=0:真上(pts=xy) 1:y方向(pts=xz) 2:x方向(pts=yz)
      const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
      const pl = polyPlanes(pts, ax).concat([[n[0], n[1], n[2], a1], [-n[0], -n[1], -n[2], -a0]]);
      const at = (p, a) => ax === 0 ? [p[0], p[1], a] : ax === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]];
      const b = bounds(pts.map(p => at(p, a0)).concat(pts.map(p => at(p, a1))));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    gem(cx, cy, cz, rx, ry, rz, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        const n = [a / rx, b / ry, c / rz], l = Math.hypot(n[0], n[1], n[2]);
        pl.push(n[0] / l, n[1] / l, n[2] / l, (1 + n[0] * cx + n[1] * cy + n[2] * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dome(cx, cy, z0, rx, ry, rz, mat, pat) { // 底が平らな半球
      S.ell(cx, cy, z0, rx, ry, rz, mat, (x, y, z, a, b, c) => z < z0 ? null : pat ? pat(x, y, z, a, b, c) : mat);
    },
    tube(a, b, r0, r1, mat, pat) { // 任意の向きの丸棒（模様のzは a からの長さ）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 0.01;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const sm = curM, st = curT;
      curT = world(a); curM = sm ? mul(sm, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = sm; curT = st;
    },
    cap(a, b, r0, r1, mat, pat) { // 両端を丸めた棒
      S.tube(a, b, r0, r1, mat, pat);
      S.ell(a[0], a[1], a[2], r0, r0, r0, mat); S.ell(b[0], b[1], b[2], r1, r1, r1, mat);
    },
    path(pts, r0, r1, mat) { // 折れ線に沿う丸ひも
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat);
    },
    // ここから下は立体の後に重ねる点と線。free を指定すると奥行きを無視する
    dot(p, c, free) { const w = world(p); over.push([scr(w), w[0] + w[1] + w[2], c, free]); },
    line(p, q, c, free) {
      const a = world(p), b = world(q), sa = scr(a), sb = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([[sa[0] + (sb[0] - sa[0]) * k, sa[1] + (sb[1] - sa[1]) * k], a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k, c, free]);
      }
    },
    spark(p, r, c, core) { // 十字のきらめき
      if (r < 0) return;
      const q = scr(world(p));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? core || WHITE : c;
        over.push([[q[0] + k, q[1]], 0, cc, true]);
        if (k) over.push([[q[0], q[1] + k], 0, cc, true]);
      }
    },
    pix(p, dx, dy, c) { const q = scr(world(p)); over.push([[q[0] + dx, q[1] + dy], 0, c, true]); }
  };
  function scr(w) { return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }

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
      let A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      if (A < 1e-6 && A > -1e-6) A = 1e-6;
      const D = B * B - A * Cq;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cq = x * x + y * y + z * z - 1, D = B * B - A * Cq;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const c = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(c[0] - rx)), xb = Math.min(size - 2, Math.ceil(c[0] + rx));
      const ya = Math.max(1, Math.floor(c[1] - ry)), yb = Math.min(size - 2, Math.ceil(c[1] + ry));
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
    for (const o of over) {
      const x = Math.floor(o[0][0]), y = Math.floor(o[0][1]);
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (!o[3] && col[i] && dep[i] > o[1] + 1.5) continue;
      px[i] = o[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bam = ramp("#d98f28", 0.55), bamD = ramp("#ad6518"), bamL = ramp("#f2b445"), dark = ramp("#2a1610", 0.4), red = ramp("#d5282f"), green = ramp("#46a83c");
  const gold = ramp("#eaae2a"), skin = ramp("#eaa582", 0.45), teal = ramp("#25998f"), purple = ramp("#7447ae"), blue = ramp("#2f74d4");
  const wind = C("#8cb4e0"), windL = C("#bcdcf6");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const A = [-5, 9, 2], B = [7, -10, 52];
    const len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const at = d => [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * d / len);
    const R = 6;
    // 竹の管と節
    S.tube(A, B, R, R, bam, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.5) return Math.hypot(x, y) < 4 ? dark : bamL;
      if (z > 43 && z < 50.5) {
        const k = Math.floor(Math.atan2(y, x) * 3 + 20);
        if (Math.abs(z - (k % 2 ? 45.4 : 46.6)) < 0.8) return green;
        if (Math.abs(z - 48.8) < 0.6 && k % 3 === 0) return gold;
        return red;
      }
      return bam;
    });
    for (const d of [2.4, 15]) S.tube(at(d - 1.3), at(d + 1.3), R + 0.7, R + 0.7, bamD);
    // 管の表面で手前側の向き
    const axis = [(B[0] - A[0]) / len, (B[1] - A[1]) / len, (B[2] - A[2]) / len];
    const v0 = [0.62, 0.74, 0.3], dp = v0[0] * axis[0] + v0[1] * axis[1] + v0[2] * axis[2];
    let f = [v0[0] - axis[0] * dp, v0[1] - axis[1] * dp, v0[2] - axis[2] * dp];
    const fl = Math.hypot(f[0], f[1], f[2]); f = [f[0] / fl, f[1] / fl, f[2] / fl];
    const off = (d, k) => { const p = at(d); return [p[0] + f[0] * k, p[1] + f[1] * k, p[2] + f[2] * k]; };
    // 切り欠き
    S.ell(...off(len - 1.6, R - 1.4), 2.8, 2.8, 2.8, dark);
    // 指穴と指
    const step = Math.floor(t / 4) % 12;
    const closed = step <= 6 ? step : 12 - step;
    [38, 33, 28, 23, 18.6, 11].forEach((d, i) => {
      S.ell(...off(d, R - 0.7), 1.8, 1.8, 1.8, dark);
      if (i < closed) {
        const tip = off(d, R + 0.8), root = off(d - 1, R + 2);
        root[0] += 4.6; root[1] -= 2.8;
        S.cap(tip, root, 1.6, 1.9, skin);
      }
    });
    // 房
    const s = Math.sin(ph * 2) * 2.4 * 0.707;
    const knot = off(45, R + 0.6);
    const hang = (dx, dz, mat) => {
      const p = [knot[0] - dx + s, knot[1] + dx * 0.9 - s, knot[2] - dz];
      S.path([knot, [knot[0] - dx * 0.8, knot[1] + dx * 0.8, knot[2] - 3], p], 1, 1, mat);
      S.cyl(p[0], p[1], p[2] - 2, p[2] + 0.6, 2.4, 2.2, gold);
      S.cyl(p[0], p[1], p[2] - 10, p[2] - 2, 3.6, 2, mat);
    };
    hang(10, 15, red);
    hang(5, 20, green);
    // 風の音符
    [[0, teal], [16, purple], [32, blue]].forEach(q => {
      const u = ((t + q[0]) % 48) / 48;
      const w = Math.sin(u * 9) * 2;
      const p = [18 + u * 4 + w, -14 + u * 6 - w, 50 - u * 40];
      S.ell(p[0], p[1], p[2], 3, 3, 2.6, q[1]);
      S.cyl(p[0] + 1.6, p[1] - 1.6, p[2], p[2] + 9, 0.8, 0.8, q[1]);
      S.tube([p[0] + 1.6, p[1] - 1.6, p[2] + 9], [p[0] + 5, p[1] - 4, p[2] + 5], 1.1, 0.6, q[1]);
      for (let i = 0; i < 9; i++) S.pix([14, -16, 54 - u * 32], i + Math.round(u * 6), Math.round(Math.sin(i * 0.7 + ph * 4) * 1.4), i < 5 ? wind : windL);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return quena_iso;
}
]);
