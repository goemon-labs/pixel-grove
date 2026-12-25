window.pixelBatch("4931-iso",[
function(){
const jollof_rice_iso = (() => {
  // ジョロフライス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58.5, K = 0.895;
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

  const pot = ramp("#423a52", 0.55), potD = ramp("#2d2538"), rim = ramp("#6c6688");
  const rice = ramp("#ea6c1f", 0.48), grain = ramp("#ffa83a", 0.45), redG = ramp("#c4261e"), pea = ramp("#62c24a");
  const chicken = ramp("#9a4e24"), char = ramp("#5e2e1d"), bone = ramp("#f4e4c4", 0.45), plant = ramp("#eaae2a"), plantD = ramp("#a86420");
  const steamC = ramp("#e8f4ff", 0.3), gold = C("#fff39c");

  function build(t, S) {
    // 大鍋と持ち手
    S.cap([-22, 6, 13], [-25, 9, 13], 2.8, 2.8, potD);
    S.cap([22, -6, 13], [25, -9, 13], 2.8, 2.8, potD);
    S.cyl(0, 0, 0, 3, 17, 20.5, pot);
    S.cyl(0, 0, 3, 14, 20.5, 21.5, pot, (x, y, z) => (Math.hypot(x + 6, y - 20) < 3 && z > 8 ? rim : pot));
    S.cyl(0, 0, 14, 16.5, 23, 23, rim, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 20.6 ? potD : rim));
    // ご飯の山
    const grains = (x, y, z) => {
      const h = Math.abs(Math.floor(x * 0.72 + 50) * 37 + Math.floor(y * 0.72 + 50) * 91 + Math.floor(z * 0.9) * 53) % 17;
      return h === 0 ? redG : h === 1 ? pea : h < 6 ? grain : rice;
    };
    S.dome(0, 0, 16.6, 20, 20, 8, rice, grains);
    // 焼き鶏（骨つき）
    S.cap([-7, -5, 27], [-14, -10, 33], 2.2, 1.8, bone);
    S.ell(-15.6, -9.4, 34.2, 2.4, 2.4, 2.4, bone);
    S.ell(-13.6, -11.6, 34.2, 2.4, 2.4, 2.4, bone);
    S.cap([-1, 0, 26], [-7, -5, 27.5], 7, 3.6, chicken, (x, y, z) => (z > 2 && z < 3.2 ? char : chicken));
    S.line([-5, 3, 32], [2, -2, 33], char[1], true);
    // 揚げ調理用バナナ
    for (const q of [[10, -5, 24.6], [12, 6, 22.6], [2, 12, 23]]) {
      S.cyl(q[0], q[1], q[2], q[2] + 2.6, 6, 6, plantD, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return plantD;
        const d = Math.hypot(x - q[0], y - q[1]);
        return d > 4.6 ? plantD : d < 1.6 && (Math.floor(x) + Math.floor(y)) % 2 ? plantD : plant;
      });
    }
    // 湯気
    for (const [bx, by, bz, rise, phase] of [[-6, 12, 30, 13, 0], [1, -9, 33, 15, 8], [13, -1, 30, 13, 16]]) {
      const u = ((t + phase) % 24) / 24;
      const z = bz + u * rise, w = Math.sin(u * TAU) * 2, r = 1.3 + Math.sin(u * Math.PI) * 1.8;
      S.ell(bx + w, by - w, z, r, r, r, steamC);
      if (u < 0.75) S.ell(bx + w + 2, by - w - 1, z - 3, r * 0.6, r * 0.6, r * 0.6, steamC);
    }
    const s = t % 12;
    if (s < 6) {
      const k = Math.floor(t / 12);
      S.spark([[-12, 8, 24], [6, -12, 25], [-4, 16, 21], [16, 4, 25]][k], s > 1 && s < 4 ? 2 : 1, gold);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return jollof_rice_iso;
},
function(){
const remora_iso = (() => {
  // コバンザメ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 58, K = 0.986;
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

  const dk = ramp("#2d2a44", 0.5), dkL = ramp("#4a4666"), wh = ramp("#e8ebf6", 0.45), belly = ramp("#b4b7c8");
  const disc = ramp("#8b8ea3"), discL = ramp("#c6c8de"), slat = ramp("#35304a"), eyeW = flat("#ffffff"), eyeB = flat("#1b1424");
  const bub = C("#4aa6ee"), bubL = C("#e0f3ff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // x=-25..25、頭は右下向き
    const half = x => (x > 13 ? 8.6 * Math.sqrt(Math.max(0.05, 1 - Math.pow((x - 13) / 13, 2))) : 2.2 + 6.4 * Math.pow(Math.max(0, (x + 24) / 37), 0.7));
    const wave = x => Math.sin(ph * 4 + x * 0.12) * Math.max(0, 14 - x) * 0.095;
    const zc = x => 12 + wave(x);
    const yc = x => wave(x) * 0.7;
    // 尾びれ
    const ty = yc(-24), tz = zc(-24);
    S.pr(1, ty - 0.9, ty + 0.9, [[-34, tz - 12], [-31, tz - 12], [-23, tz - 1.6], [-23, tz + 1.6]], dk);
    S.pr(1, ty - 0.9, ty + 0.9, [[-23, tz - 1.6], [-23, tz + 1.6], [-31, tz + 12], [-34, tz + 12]], dkL);
    // 背びれ・尻びれ
    for (let x = -17; x <= 1; x += 2) {
      const h = 4.6 * Math.sin((x + 17) / 18 * Math.PI) + 1.6, m = (x + 17) % 4 === 0 ? dkL : dk;
      S.box(x, yc(x), zc(x) + half(x) + h / 2 - 0.6, 1.1, 0.8, h / 2 + 0.6, m);
      S.box(x, yc(x), zc(x) - half(x) - h / 2 + 0.6, 1.1, 0.8, h / 2 + 0.6, m);
    }
    // 体（黒白の縦じま）
    for (let x = -24; x <= 25; x += 1.4) {
      const r = half(x), cz = zc(x), cy = yc(x);
      S.ell(x, cy, cz, 2.6, r * 0.86, r, dk, (lx, ly, lz) => {
        const v = (lz - cz) / r;
        if (v > 0.8) return dkL;
        if (v > 0.5) return dk;
        if (v > 0.2) return wh;
        if (v > -0.26) return dk;
        if (v > -0.55) return wh;
        return belly;
      });
    }
    // 小判形の吸盤
    const top = zc(8) + half(8);
    S.ell(9, yc(9), top - 0.2, 14, 6.6, 2.8, disc, (x, y, z) => {
      const u = (x - 9) / 14, v = (y - yc(9)) / 6.6;
      if (u * u + v * v > 0.66) return discL;
      if (Math.abs(v) < 0.1) return slat;
      return ((x + Math.abs(y - yc(9)) * 0.7 + 30) % 3.4) < 1.3 ? slat : disc;
    });
    // 胸びれ
    const flap = Math.sin(ph * 4) * 3;
    S.cap([11, 6.6, 9], [2, 15, 5 + flap], 2.4, 0.7, dkL);
    // 目と口
    S.ell(19.5, 6, 13.4, 2.8, 1.8, 2.8, eyeW);
    S.ell(20.4, 7.3, 13.4, 1.7, 1, 1.8, eyeB);
    S.dot([19.6, 8.4, 14.4], WHITE, true);
    S.line([26.2, 1.5, 9.4], [21, 6.6, 8.6], eyeB[0], true);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, r = 1.6 + (k % 2) * 0.6;
      const b = [25 - k * 10, -5, 27 + u * 11 - k * 2];
      for (let a = 0; a < 12; a++) S.pix(b, Math.round(Math.cos(a * Math.PI / 6) * r), Math.round(Math.sin(a * Math.PI / 6) * r), bub);
      S.pix(b, -1, -1, bubL);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return remora_iso;
},
function(){
const nopperabo_iso = (() => {
  // のっぺらぼう　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 51, OY = 64.5, K = 1.063;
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

  const skin = ramp("#ffc9a0", 0.4), yukata = ramp("#2f5fb0"), yukataD = ramp("#1c2a6b"), dot = ramp("#e0f3ff", 0.4), collar = ramp("#f2f3fb", 0.4);
  const obi = ramp("#d5282f"), gold = flat("#ffd545"), wood = ramp("#8a4a26"), lamp = ramp("#ff8424", 0.45), lampL = ramp("#ffad42", 0.4), rib = ramp("#bd4a18");
  const glowC = ramp("#ffe08a", 0.3), black = ramp("#2d2538"), ink = flat("#251728"), pink = ramp("#ff8a90", 0.4), brow = flat("#5e2e1d"), lip = flat("#a5182c"), gray = C("#66687f");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const shake = (t < 16 || t >= 40) ? [0, 1, 0, -1][Math.floor(t / 2) % 4] * 0.8 : 0;
    const face = t >= 20 && t < 36;
    // 顔の正面は +y（左手前）
    let hand = [14, 8, 20];
    const rest = hand, brow1 = [6, 14, 44], chin = [6, 14, 34];
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    if (t >= 16 && t < 24) hand = lerp(chin, brow1, (t - 16) / 7);
    else if (t >= 24 && t < 32) hand = [13, 11, 31];
    else if (t >= 32 && t < 40) hand = lerp(brow1, chin, (t - 32) / 7);
    else if (t >= 40 && t < 44) hand = lerp(chin, rest, (t - 39) / 5);
    // 下駄と足
    for (const x of [-4.6, 4.6]) {
      S.box(x, 4, 0.7, 3, 6, 0.7, wood);
      S.box(x, 4, 2.2, 3.4, 7, 0.9, wood);
      S.ell(x, 4.5, 4, 2.8, 4.4, 2, skin);
    }
    // 浴衣
    const cloth = (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(x + 1.6 - (z - 14) * 0.02) < 0.6 && y > 0 && z < 18) return yukataD;
      const u = Math.floor((a + Math.PI) * 9 / 1.6), v = Math.floor((z - 5) / 2);
      const du = u % 5, dv = (v + (Math.floor(u / 5) % 2) * 2) % 4;
      return (du === 1 && dv < 3) || (dv === 1 && du < 3) ? dot : yukata;
    };
    S.cyl(0, 0, 4, 19, 11.8, 8.6, yukata, cloth);
    S.cyl(0, 0, 18, 23.5, 9.2, 9.2, obi, (x, y, z) => (Math.abs(z - 20.7) < 0.7 ? gold : obi));
    S.cyl(0, 0, 23.5, 31, 8.8, 7, yukata, (x, y, z) => {
      if (y > 0) {
        const d = Math.abs(x) - (z - 23.5) * 0.55;
        if (d < 0) return z > 27 ? skin : collar;
        if (d < 1.6) return collar;
      }
      return yukata;
    });
    // 頭
    const hx = shake, hz = 41;
    S.cyl(hx * 0.5, 0, 30, 33, 3.4, 3.4, skin);
    S.ell(hx, 0, hz, 10.4, 10, 11, skin);
    S.ell(hx - 10, -0.5, hz - 1, 2.2, 2, 3, skin);
    S.ell(hx + 10, -0.5, hz - 1, 2.2, 2, 3, skin);
    S.ell(hx - 3, 2, hz + 9.6, 3, 2.4, 1.2, ramp("#ffe4c8", 0.3));
    if (face) {
      for (const sx of [-4, 4]) {
        S.ell(hx + sx, 9.4, hz + 0.6, 1.5, 1, 1.8, ink);
        S.dot([hx + sx - 0.6, 10.6, hz + 1.4], WHITE, true);
        S.line([hx + sx - 2, 9.4, hz + 4.4], [hx + sx + 2, 9.4, hz + 4.8], brow[0], true);
      }
      S.line([hx, 10.4, hz - 0.6], [hx - 0.6, 10.6, hz - 3], skin[1], true);
      S.line([hx - 2.6, 9.6, hz - 5.4], [hx + 2.6, 9.6, hz - 5.4], lip[0], true);
    } else {
      S.ell(hx - 5.8, 8.2, hz - 3.6, 2.2, 1, 1.4, pink);
      S.ell(hx + 5.8, 8.2, hz - 3.6, 2.2, 1, 1.4, pink);
    }
    // 提灯を持つ腕
    S.cap([-7.4, 0, 27.5], [-13, 6, 21], 3.6, 3, yukata);
    S.ell(-13.6, 7, 20.6, 2.4, 2.4, 2.4, skin);
    const sw = Math.sin(ph * 2) * 1.4;
    S.cap([-13.4, 7.4, 21], [-19, 9.6, 27], 0.9, 0.9, wood);
    S.line([-19, 9.6, 27], [-19 + sw, 9.6, 21], ink[0]);
    const lx = -19 + sw, ly = 9.6;
    S.cyl(lx, ly, 19, 21, 3.6, 3.6, black);
    S.ell(lx, ly, 13.4, 6.4, 6.4, 7, t % 8 < 4 ? lamp : lampL, (x, y, z) => {
      if (Math.abs(((z - 13.4 + 20) % 3.6) - 1.8) < 0.45) return rib;
      return Math.hypot(x - lx + 0.5, z - 13) < 2.8 && y > ly ? glowC : t % 8 < 4 ? lamp : lampL;
    });
    S.cyl(lx, ly, 5.4, 7.4, 3.4, 3.4, black);
    // なでる腕
    const sh = [7.4, 0, 27.5];
    const el = [(sh[0] + hand[0]) / 2 + 6, (sh[1] + hand[1]) / 2, (sh[2] + hand[2]) / 2 - 3];
    S.cap(sh, el, 3.7, 3.2, yukata);
    S.cap(el, [hand[0] + 1, hand[1] - 0.6, hand[2] - 2], 3, 2.2, yukata);
    S.ell(hand[0], hand[1], hand[2] + 0.6, 3, 2.4, 3.6, skin);
    for (let k = -1; k <= 1; k++) S.line([hand[0] + k * 1.6, hand[1] + 2.6, hand[2] + 1], [hand[0] + k * 1.6, hand[1] + 2.4, hand[2] + 3.6], skin[1], true);
    if (t < 16 || t >= 40) {
      const d = t % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) S.pix([0, 0, 30], s * (17 + d + (k === 1 || k === 2 ? 1 : 0)), k, gray);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nopperabo_iso;
},
function(){
const cape_coat_iso = (() => {
  // ケープコート　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61, K = 1.193;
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

  const green = ramp("#236148", 0.55), greenL = ramp("#337f58"), greenD = ramp("#163c30"), inside = ramp("#1b1424");
  const gold = ramp("#eaae2a"), red = ramp("#d5282f", 0.45), redD = ramp("#a5182c"), pg = ramp("#1f5a40"), line = ramp("#ffd545"), stand = ramp("#8a4a26");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const w = Math.sin(ph * 2), lift = (w + 1) / 2;
    const plaid = (u, v) => {
      const a = ((Math.floor(u) % 6) + 6) % 6, b = ((Math.floor(v) % 6) + 6) % 6;
      if (a === 3 || b === 3) return line;
      if (a < 2 && b < 2) return pg;
      if (a < 2 || b < 2) return redD;
      return red;
    };
    const ang = (x, y) => Math.atan2(y, x) - Math.PI / 2; // 0 が正面（+y）
    const hem = a => 4 + Math.sin(a * 5 - ph * 4) * 1.6;
    // 台
    S.cyl(0, 0, -5, -3, 8, 7, stand);
    S.cyl(0, 0, -3, 12, 1.4, 1.4, stand);
    // 外套の身頃（前の合わせから裏地の格子がのぞく）
    S.cyl(0, 0, 1, 34, 18.5, 8, green, (x, y, z) => {
      const a = ang(x, y);
      if (z < hem(a)) return null;
      const d = Math.atan2(Math.sin(a), Math.cos(a));
      const open = 0.1 + (30 - z) * (0.009 + lift * 0.004);
      if (z < 27 && d > -open * 0.55 && d < open) return plaid(d * 16 + 30, z);
      if (z < 27 && d > -open * 0.55 - 0.09 && d < open + 0.09) return greenL;
      if (Math.abs(Math.sin(d * 4)) < 0.13 && z < 22) return greenD;
      return green;
    });
    // 翻る右前身頃（裏地が見える）
    const hinge = [6, 13.4, 17];
    S.xf(Ry(-lift * 1.05), hinge);
    S.pr(1, 13.6, 15.4, [[5, 3], [15, 4], [13, 14], [6, 20]], green, (x, y, z, nx, ny) => (ny > 0.5 ? (x > 13.2 - Math.max(0, z - 4) * 0.2 || z < 4.6 ? greenL : plaid(x, z)) : green));
    S.xf(null);
    // 肩掛け
    const d = w * 0.8;
    const capeHem = a => 22 + Math.sin(a * 6 - ph * 4) * 1.3 + Math.cos(a) * -1.4 + Math.abs(Math.sin(a)) * d;
    S.cyl(0, 0, 19, 37, 18, 6.6, greenL, (x, y, z) => {
      const a = ang(x, y), h = capeHem(a);
      if (z < h) return null;
      const q = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(q) < 0.05 + Math.max(0, 30 - z) * 0.022) return null;
      if (z < h + 1.5) return gold;
      if (Math.abs(Math.sin(q * 3)) < 0.12) return greenD;
      return greenL;
    });
    // 襟
    S.cyl(0, 0, 36, 40.5, 7, 8.4, green, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) < 5.8 ? inside : greenL) : green));
    S.tube([-1, 7.4, 38.6], [-9, 9.4, 33], 2.6, 0.7, greenL);
    S.tube([1.6, 7.4, 38.6], [9.4, 9, 33], 2.6, 0.7, green);
    // 金の留め金と鎖
    S.ell(-4.2, 11, 29.5, 2.4, 1.8, 2.4, gold);
    S.ell(4.2, 11, 29.5, 2.4, 1.8, 2.4, gold);
    for (let i = 0; i <= 6; i++) S.dot([-2.6 + i * 0.9, 12.6, 29.5 - Math.sin(i / 6 * Math.PI) * 1.8], gold[i % 2 ? 1 : 3], true);
    S.ell(-3.4, 13.4, 22.6, 1.6, 1.2, 1.6, gold);
    if (t % 24 < 6) S.spark([-4.2, 13, 30.5], t % 24 < 3 ? 1 : 2, gold[4]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cape_coat_iso;
},
function(){
const arepa_iso = (() => {
  // アレパサンド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.5, OY = 60.5, K = 0.986;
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

  const corn = ramp("#f4bf48", 0.5), cornD = ramp("#d9992f"), cornL = ramp("#ffd966", 0.45), toast = ramp("#b56d35"), toastD = ramp("#8a4a26");
  const meat = ramp("#b0512e"), meatL = ramp("#d8794a"), bean = ramp("#35243a", 0.5), avo = ramp("#94bf2c"), avoS = ramp("#236148"), avoL = ramp("#c4e244");
  const steamC = ramp("#e8f4ff", 0.3);

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const hop = Math.abs(Math.sin(ph * 3)) * 3;
    const spots = (cx, cy, list, base) => (x, y, z) => {
      for (const q of list) {
        const d = Math.hypot(x - cx - q[0], y - cy - q[1]) / q[2];
        if (d < 0.55) return toastD;
        if (d < 1) return toast;
      }
      return z < 3 ? cornD : base;
    };
    // 下の生地
    S.cyl(0, 0, 0, 7, 19, 22, cornD);
    S.dome(0, 0, 7, 22, 22, 4, corn, spots(0, 0, [[-12, 12, 3.6], [8, 16, 4], [17, 2, 3]], corn));
    // 裂き肉
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = 3 + (i * 7) % 16;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, z = 11.6 + (i % 4) * 0.7 + hop * 0.35;
      const b = i * 1.7;
      S.cap([x, y, z], [x + Math.cos(b) * 7, y + Math.sin(b) * 7, z + 0.4], 1.5, 1.1, i % 3 ? meat : meatL);
    }
    // アボカド
    for (let k = 0; k < 3; k++) {
      const x = 14 - k * 6, y = -2 + k * 6, z = 15 + hop * 0.8 + (k % 2);
      S.cap([x - 4, y - 4, z], [x + 4, y + 4, z + 2], 3.4, 2.4, avoS);
      S.cap([x - 3, y - 4, z + 2], [x + 3, y + 3, z + 3.6], 2.2, 1.6, avo);
      S.line([x - 1, y - 2, z + 4.6], [x + 2, y + 1, z + 5.4], avoL[3], true);
    }
    // 黒豆
    for (const q of [[-12, 12], [-4, 15], [-16, 4], [5, 17], [-8, 7]]) {
      const z = 14 + hop * (q[0] % 4 ? 0.9 : 0.5);
      S.ell(q[0], q[1], z, 3.2, 3, 2.8, bean);
      S.dot([q[0] - 1, q[1] + 1.4, z + 2.4], WHITE);
    }
    // 上の生地（奥へ持ち上げた口）
    const tz = 22 + hop * 1.4;
    const top = spots(-6, -6, [[-9, 4, 4], [3, -6, 3.4], [9, 5, 4.4], [-1, 3, 2.6]], corn);
    S.xf(mul(Rz(Math.PI / 4), mul(Rx(-0.2), Rz(-Math.PI / 4))), [-6, -6, tz]);
    S.cyl(-6, -6, tz, tz + 3, 18, 19.5, cornD);
    S.dome(-6, -6, tz + 3, 19.5, 19.5, 8.5, corn, (x, y, z, a, b, c) => (x + y < -20 && z > tz + 8 && x - y < 2 ? cornL : top(x, y, z)));
    S.xf(null);
    // 湯気
    for (const [bx, by, rise, phase] of [[-18, 4, 8, 0], [-8, -8, 10, 8], [4, -18, 9, 16]]) {
      const u = ((t + phase) % 24) / 24;
      const w = Math.sin(u * TAU) * 2, r = 1.2 + Math.sin(u * Math.PI) * 1.7;
      S.ell(bx + w, by - w, 35 + u * rise, r, r, r, steamC);
      if (u < 0.75) S.ell(bx + w + 2, by - w - 1, 32 + u * rise, r * 0.6, r * 0.6, r * 0.6, steamC);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return arepa_iso;
},
function(){
const mime_artist_iso = (() => {
  // パントマイマー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 54.5, OY = 67, K = 1.03;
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

  const black = ramp("#2d2538", 0.5), blackL = ramp("#5d5570"), white = ramp("#f2f3fb", 0.45), face = ramp("#f6f4f8", 0.38), stripe = ramp("#3a3450");
  const lip = flat("#d5282f"), ink = flat("#251728"), pink = ramp("#ff9ab8", 0.4), gold = flat("#ffd545"), wave = C("#4aa6ee"), floorC = ramp("#8b8ea3");

  function build(t, S) {
    const stage = Math.floor(t / 12), s = t % 12, ease = Math.min(1, s / 5);
    // 手のひら（正面 +y の見えない壁の上）
    const posL = [[-21, 13, 24], [-21, 13, 34]], posR = [[19, 13, 31], [19, 13, 19]];
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * ease, a[1], a[2] + (b[2] - a[2]) * ease + Math.sin(ease * Math.PI) * 4];
    const L = stage === 0 ? lerp(posL[1], posL[0]) : stage === 1 ? posL[0] : stage === 2 ? lerp(posL[0], posL[1]) : posL[1];
    const R = stage === 0 ? posR[1] : stage === 1 ? lerp(posR[1], posR[0]) : stage === 2 ? posR[0] : lerp(posR[0], posR[1]);
    const lean = [-1, 1, -1, 1][stage];
    // 脚と靴
    for (const sg of [-1, 1]) {
      S.cap([sg * 3.6, 0, 17], [sg * 6.6, 1, 3.4], 3.8, 2.8, black);
      S.ell(sg * 7.4, 3, 2.2, 3.6, 5.2, 2.4, blackL);
    }
    S.cyl(lean * 0.4, 0, 14, 20, 7, 6.6, black);
    // 胴（横じまと吊り）
    S.cyl(lean, 0, 19.5, 31, 6.8, 7.6, white, (x, y, z) => {
      if (y > 0 && Math.abs(Math.abs(x - lean) - 3.6) < 0.9) return black;
      return Math.floor((z - 19.5) / 2.4) % 2 ? stripe : white;
    });
    S.ell(lean, 0, 30.6, 7.6, 7.6, 3, stripe);
    S.ell(lean - 3.6, 7, 21.4, 1, 1, 1, gold); S.ell(lean + 3.6, 7, 21.4, 1, 1, 1, gold);
    // 腕（横じま）
    for (const [sg, h] of [[-1, L], [1, R]]) {
      const sh = [lean + sg * 7, 1, 30], hand = [h[0], h[1] - 2.4, h[2] - 4];
      const el = [(sh[0] + hand[0]) / 2 + sg * 2, (sh[1] + hand[1]) / 2 - 1, Math.min(sh[2], hand[2]) - 4];
      const pts = [sh, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2, (sh[2] + el[2]) / 2], el, [(el[0] + hand[0]) / 2, (el[1] + hand[1]) / 2, (el[2] + hand[2]) / 2], hand];
      for (let k = 0; k < 4; k++) S.cap(pts[k], pts[k + 1], 2.6, 2.6, k % 2 ? stripe : white);
    }
    // 頭
    const hx = lean;
    S.cyl(hx, 0, 31, 34, 2.8, 2.8, face);
    S.ell(hx, 0, 41, 8.6, 8.4, 9, face);
    S.ell(hx - 8.4, -0.4, 40.6, 1.8, 1.8, 2.4, face);
    S.ell(hx + 8.4, -0.4, 40.6, 1.8, 1.8, 2.4, face);
    S.xf(Rz(-0.5), [hx, 0, 0]); // 顔を少し見る側へ向ける
    for (const sx of [-3.2, 3.2]) {
      S.line([hx + sx, 7.8, 45.6], [hx + sx, 8.2, 43.6], ink[0], true);
      if (t % 24 === 20 || t % 24 === 21) S.line([hx + sx - 1.2, 8.4, 41.4], [hx + sx + 1.2, 8.4, 41.4], ink[0], true);
      else {
        S.ell(hx + sx, 7.8, 41.6, 1.3, 1, 1.6, ink);
        S.dot([hx + sx - 0.5, 9, 42.4], WHITE, true);
      }
      S.line([hx + sx, 8.2, 39.4], [hx + sx, 8.2, 38], ink[0], true);
      S.ell(hx + sx * 1.6, 6.4, 37.8, 1.4, 1, 1, pink);
    }
    S.line([hx - 2.2, 7.8, 35.8], [hx + 2.2, 7.8, 35.8], lip[0], true);
    S.xf(null);
    // ベレー帽
    S.ell(hx - 1.6, -0.6, 49.4, 10.2, 9.6, 3.2, black);
    S.ell(hx - 1, -0.4, 48, 7.4, 7, 2.4, blackL);
    S.cap([hx - 3, -1, 52], [hx - 4, -1.4, 55], 1.2, 1, black);
    // 開いた手のひら
    for (const [sg, h] of [[-1, L], [1, R]]) {
      const [x, y, z] = h;
      S.ell(x, y, z, 4.6, 2.2, 4.4, white);
      for (let k = 0; k < 4; k++) S.cap([x - 3.6 + k * 2.4, y, z + 2], [x - 4.4 + k * 2.9, y, z + (k === 0 || k === 3 ? 7 : 8.6)], 1.05, 1.05, white);
      S.cap([x - sg * 3, y, z - 1], [x - sg * 7, y, z + 2.4], 1.4, 1.2, white);
      S.cyl(x, y - 1.4, z - 6.4, z - 3.8, 2.8, 2.8, black);
      for (let k = 0; k < 2; k++) S.line([x - 1.4 + k * 2.8, y + 2.3, z + 0.6], [x - 1.4 + k * 2.8, y + 2.3, z + 2.6], face[1], true);
    }
    if (s >= 5 && s < 10) {
      const q = stage % 2 === 0 ? L : R;
      const sg = stage % 2 === 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        S.pix(q, sg * (7 + k), -6 - k, wave);
        S.pix(q, sg * (8 + k), 1, wave);
        S.pix(q, k === 2 ? sg : 0, -12 - k, wave);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mime_artist_iso;
},
function(){
const sprout_observation_iso = (() => {
  // 発芽の観察ポット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.944;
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

  const glass = ramp("#bcdcf6", 0.35), glassD = ramp("#8cb4e0", 0.4), cotton = ramp("#f2f3fb", 0.4), wet = ramp("#c6dcf4", 0.4);
  const root = ramp("#f4e4c4", 0.45), bean = ramp("#dcab68"), beanL = ramp("#f2cd8e"), stem = ramp("#94bf2c"), leaf = ramp("#4fae44"), lid = ramp("#4aa6ee");
  const edge = C("#5d7fb8"), edgeL = C("#ffffff"), drop = C("#4aa6ee"), gold = C("#ffd545"), vein = C("#c4e244");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const g = t < 30 ? 0.3 + 0.7 * t / 30 : t < 38 ? 1 : 1 - 0.7 * (t - 37) / 11;
    const H = 17, Z = 24;
    // 透明な容器：底と奥の2面
    S.box(0, 0, 1.6, H + 1, H + 1, 1.6, lid);
    S.box(-H - 0.4, 0, 3 + Z / 2, 0.6, H, Z / 2, glass);
    S.box(0, -H - 0.4, 3 + Z / 2, H, 0.6, Z / 2, glassD);
    // 湿った綿
    S.box(0, 0, 5.4, H - 1, H - 1, 2.4, wet);
    for (const q of [[-10, -9, 7], [2, -10, 7.4], [11, -8, 6], [-11, 3, 6.6], [0, 0, 8], [10, 3, 6.6], [-7, 10, 6], [6, 9, 6.4], [-2, -3, 7]]) S.ell(q[0], q[1], 7.6, q[2], q[2], 4.6, cotton);
    // 根（綿の手前をはって下へ）
    const n = 9;
    const rp = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n * Math.min(1, g * 1.2);
      rp.push([1 - u * 2 + Math.sin(u * 7) * 2.6, 8 + u * 10.4, 16.4 - u * 9]);
    }
    for (let i = 0; i < n; i++) S.cap(rp[i], rp[i + 1], 1.8 - i * 0.12, 1.7 - i * 0.12, root);
    if (g > 0.6) {
      S.cap(rp[3], [rp[3][0] - 7, rp[3][1] + 3, rp[3][2] - 2], 0.8, 0.6, root);
      S.cap(rp[5], [rp[5][0] + 7, rp[5][1] + 1, rp[5][2] - 2], 0.8, 0.6, root);
    }
    // 割れた豆
    S.ell(-3.6, 1.6, 15.4, 5.4, 4.6, 4.2, bean);
    S.ell(4.2, 0.4, 15.2, 4.6, 4, 3.6, beanL);
    // 茎
    const top = 20 + g * 22, sway = Math.sin(ph * 2) * 1.6 * g;
    const sp = [[1, 0, 16], [3.4, -1.6, 22], [1.6, -0.6, (22 + top) / 2], [sway, -sway, top]];
    for (let i = 0; i < 3; i++) S.cap(sp[i], sp[i + 1], 2.1 - i * 0.2, 1.9 - i * 0.2, stem);
    // 双葉
    const sz = 0.35 + g * 0.72;
    for (const s of [-1, 1]) {
      const d = [s * 0.707, -s * 0.707];
      const lift = 0.95 - g * 0.6;
      const c = [sway + d[0] * 8.6 * sz, -sway + d[1] * 8.6 * sz, top + Math.sin(lift) * 9 * sz];
      S.xf(mul(Rz(s > 0 ? -Math.PI / 4 : Math.PI * 3 / 4), Ry(-lift)), c);
      S.ell(c[0], c[1], c[2], 9.6 * sz, 6.4 * sz, 2.2 * sz + 0.4, leaf);
      S.xf(null);
      S.line([sway + d[0] * 2, -sway + d[1] * 2, top + 1.6], [c[0] + d[0] * 5 * sz, c[1] + d[1] * 5 * sz, c[2] + 2.6 * sz + 0.6], vein, true);
    }
    S.ell(sway, -sway, top, 2.2, 2.2, 2.2, stem);
    // ガラスの縁と反射
    const T = Z + 3, V = [[-H, -H], [H, -H], [H, H], [-H, H]];
    for (let i = 0; i < 4; i++) {
      const a = V[i], b = V[(i + 1) % 4];
      S.line([a[0], a[1], T], [b[0], b[1], T], edge);
      S.line([a[0], a[1], T + 1], [b[0], b[1], T + 1], edgeL);
    }
    for (const q of [V[1], V[2], V[3]]) S.line([q[0], q[1], 3], [q[0], q[1], T], edge);
    S.line([H, H - 1, 6], [H, H - 1, T - 2], edgeL);
    S.line([-H + 4, H, 11], [-H + 4, H, T - 4], edgeL);
    S.line([H, -H + 4, 14], [H, -H + 4, T - 5], edgeL);
    // 水滴ときらめき
    const u = (t % 24) / 24;
    const dp = [H + 0.6, -6, T - 4 - u * 17];
    S.pix(dp, 0, -1, edgeL); S.pix(dp, 0, 0, drop); S.pix(dp, -1, 1, drop); S.pix(dp, 0, 1, drop); S.pix(dp, 0, 2, edge);
    if (t >= 28 && t < 40) S.spark([sway + 10, -sway - 12, top + 7], t % 4 < 2 ? 2 : 1, gold);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sprout_observation_iso;
},
function(){
const audiometry_headset_iso = (() => {
  // 聴力検査ヘッドホン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 34, OY = 60, K = 0.919;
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

  const gray = ramp("#b4b7c8"), dark = ramp("#423a52", 0.5), blue = ramp("#2f74d4"), blueL = ramp("#4aa6ee"), red = ramp("#d5282f"), redL = ramp("#f2493f");
  const white = ramp("#f2f3fb", 0.45), gold = ramp("#ffd545"), stand = ramp("#8b8ea3"), cushion = ramp("#5d5570");

  function build(t, S) {
    const left = t < 24, s = t % 24;
    const press = s >= 12 && s < 20;
    const X = 18, Z = 17;
    // ヘッドバンド
    const band = i => { const a = Math.PI - i / 14 * Math.PI; return [Math.cos(a) * (X + 1), -6, Z + 6 + Math.sin(a) * 25]; };
    for (let i = 0; i < 14; i++) {
      const pad = i >= 3 && i < 11, r = pad ? 3.4 : 2.2;
      S.cap(band(i), band(i + 1), r, r, pad ? dark : gray);
    }
    // 耳当て（x軸向きの厚い円盤）
    const disc = (x0, x1, rz, ry, mat, pat) => S.pr(2, x0, x1, circle(-6, Z, ry, rz, 20), mat, pat);
    disc(-X - 5, -X + 1, 13, 10, blue);
    disc(-X + 1, -X + 5, 12, 9.4, cushion, (x, y, z, nx) => (nx > 0.5 && Math.hypot((y + 6) / 9.4, (z - Z) / 12) < 0.56 ? dark : cushion));
    disc(X - 5, X - 1, 12, 9.4, dark);
    disc(X - 1, X + 5, 13, 10, red, (x, y, z, nx) => {
      if (nx < 0.5) return red;
      const d = Math.hypot((y + 6) / 10, (z - Z) / 13);
      return d > 0.82 ? red : d > 0.62 ? redL : d > 0.3 ? red : gray;
    });
    S.ell(-X - 5, -6, Z, 2, 7, 9, blueL);
    for (const sg of [-1, 1]) S.box(sg * (X + 1), -6, Z + 12.6, 2.2, 2.6, 3.4, gray);
    // コード
    const cord = sg => [[sg * X, -5, Z - 12], [sg * (X + 3), 4, 1], [sg * 12, 12, 1], [sg * 5, 11, 1], [sg * 1.6, 13, 3]];
    for (const sg of [-1, 1]) S.path(cord(sg), 1, 1, dark);
    // 応答ボタン
    S.cyl(0, 14, 0, 17, 5.4, 5, white, (x, y, z) => (z > 2.5 && z < 4.2 ? gray : z > 8 && z < 12 && Math.hypot(x + y - 14, (z - 10) * 1.2) < 2.6 && y > 14 ? (press ? gold : dark) : white));
    S.cyl(0, 14, 17, 18.4, 5.8, 5.8, gray);
    S.dome(0, 14, 18.4, 4.6, 4.6, press ? 2.6 : 5.4, press ? gold : red);
    S.dot([-1.4, 14, press ? 21 : 23.6], WHITE);
    // 左右交互の音の輪
    if (s < 16) {
      const sg = left ? -1 : 1, mat = left ? blueL : redL;
      for (let k = 0; k < 2; k++) {
        const r = 14.5 + ((s + k * 3) % 6);
        const dir = sg < 0 ? Math.PI : 0;
        for (let i = -12; i <= 12; i++) {
          const a = i / 12 * 0.8;
          S.pix([sg * (X + 2), -6, Z], Math.round(Math.cos(dir + a) * (r - 6)) + sg * 4, Math.round(Math.sin(a) * r * 0.8), mat[2]);
        }
      }
    }
    if (press) {
      S.spark([-10, 16, 22], s % 4 < 2 ? 2 : 1, gold[3]);
      S.spark([10, 12, 23], s % 4 < 2 ? 1 : 2, gold[3]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return audiometry_headset_iso;
},
function(){
const lizard_tail_iso = (() => {
  // トカゲのしっぽ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 45, K = 0.971;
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

  const skin = ramp("#a8d63a", 0.55), skinD = ramp("#7ca628"), blue = ramp("#2f8ae4"), blueL = ramp("#6cc0f6"), belly = ramp("#d8ec74");
  const flesh = ramp("#ff8aa8", 0.45), meat = ramp("#d5282f"), bone = ramp("#fff0d8", 0.4), gold = C("#fff39c"), goldD = C("#ffd545"), gray = C("#8b8ea3");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const hop = Math.abs(Math.sin(ph * 4)) * 3;
    // 画面上の曲線を床の面へ置きかえる
    const N2 = 52, pts = [];
    for (let i = 0; i <= N2; i++) {
      const u = i / N2, v = 1 - u;
      const sx = v * v * v * 47 + 3 * v * v * u * 8 + 3 * v * u * u * 12 + u * u * u * 62;
      const sy = v * v * v * 62 + 3 * v * v * u * 46 + 3 * v * u * u * 2 + u * u * u * 20;
      const w = Math.sin(ph * 4 - u * 4.5) * 5 * u;
      const h = sx - 39 + w, d = sy - 41 + w * 0.4;
      const r = 0.9 + 8.4 * Math.pow(v, 0.8);
      pts.push([(d * 1.7 + h) * 0.62, (d * 1.7 - h) * 0.62, r + hop * (1 - u * 0.4), r]);
    }
    for (let i = 0; i <= N2; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N2, i + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
      const r = p[3], scale = Math.floor(i / 3) % 2;
      S.ell(p[0], p[1], p[2], r, r, r, skin, (x, y, z) => {
        const side = ((x - p[0]) * -ty + (y - p[1]) * tx) / L / r, up = (z - p[2]) / r;
        if (up > 0.2 && Math.abs(side) < 0.2) return i % 9 < 7 ? blue : blueL;
        if (up > -0.1 && Math.abs(Math.abs(side) - 0.66) < 0.13 && i < 42) return blue;
        if (up < -0.35) return belly;
        const q = Math.floor((Math.atan2(up, side) + 4) * 2.6);
        return (q + scale) % 2 ? skinD : skin;
      });
    }
    // 切り口
    const p = pts[0], q = pts[3];
    let dx = p[0] - q[0], dy = p[1] - q[1];
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const at = k => [p[0] + dx * k, p[1] + dy * k, p[2]];
    S.tube(at(0), at(p[3] + 0.6), p[3] * 0.98, p[3] * 0.86, flesh, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) < 0.5) return skinD;
      const d = Math.hypot(x, y) / p[3];
      return d < 0.24 ? bone : d < 0.66 ? meat : flesh;
    });
    const s = t % 12;
    S.spark([p[0] + dx * 11, p[1] + dy * 11, p[2] + 9], s < 6 ? 3 : 1, gold);
    if (s >= 4) S.spark([p[0] + dx * 7 - 6, p[1] + dy * 7 + 6, p[2] - 4], s < 8 ? 1 : 2, goldD);
    const d = Math.sin(ph * 4) > 0 ? 0 : 1;
    for (let k = -5; k <= 5; k++) {
      const a = k / 9;
      S.pix([0, 0, 8], Math.round(Math.cos(a) * (12 + d)) - 6, Math.round(Math.sin(a) * (12 + d)) - 10, gray);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lizard_tail_iso;
},
function(){
const senbon_kuji_iso = (() => {
  // 千本引きのひもくじ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.756;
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

  const wood = ramp("#b7824a"), woodD = ramp("#8a4a26"), red = ramp("#d5282f"), white = ramp("#f2f3fb", 0.45), gold = ramp("#eaae2a");
  const blue = ramp("#2f74d4"), green = ramp("#46a83c"), purple = ramp("#7447ae"), teal = ramp("#25998f"), skin = ramp("#eaa582", 0.45), pink = C("#ea6e98");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const p = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : 1 - (t - 35) / 13;
    const jump = t >= 16 && t < 36 ? Math.abs(Math.sin((t - 16) * Math.PI / 10)) * 3 : 0;
    const up = p * 11 + jump;
    // 台
    S.box(0, 0, 3.5, 27, 13, 3.5, woodD, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 1.5 && z < 5.5 && Math.floor((x + 27) / 5.4) % 2) return Math.floor((x + 27) / 10.8) % 2 ? red : white;
      return woodD;
    });
    S.box(0, 0, 8.2, 28, 14, 1.2, wood);
    // 景品の包み [x, y, 半幅, 高さ, 色]
    const gifts = [[-19, 5, 5.6, 10, blue], [-9, -5, 5.2, 13, green], [2, 6, 6.2, 12, red], [13, -5, 5, 10, purple], [21, 6, 5, 8, teal]];
    const knot = [-1, -3, 48];
    gifts.forEach((g, i) => {
      const [x, y, h, tall, mat] = g;
      const win = i === 2, z0 = 9.4 + (win ? up : 0), top = z0 + tall;
      const band = win ? gold : white;
      S.path([knot, [(knot[0] + x) / 2 + x * 0.16, (knot[1] + y) / 2, (knot[2] + top) / 2 + 3], [x, y, top + 1]], 0.75, 0.75, mat);
      S.box(x, y, z0 + tall / 2, h, h, tall / 2, mat, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return Math.abs(lx - x) < 1.3 || Math.abs(ly - y) < 1.3 ? band : mat;
        if (nx > 0.5) return Math.abs(ly - y) < 1.3 ? band : mat;
        return Math.abs(lx - x) < 1.3 ? band : mat;
      });
      S.ell(x - 2.2, y, top + 1.6, 2.6, 1.8, 1.8, band);
      S.ell(x + 2.2, y, top + 1.6, 2.6, 1.8, 1.8, band);
    });
    // 束ねた房
    [[-14, 3, -10, blue], [-7, 4, -15, green], [8, -5, -13, purple], [13, -8, -8, teal]].forEach((q, i) => {
      const s = Math.sin(ph * 2 + i) * 1.2;
      const end = [knot[0] + q[0] + s, knot[1] + q[1] - s, knot[2] + q[2]];
      S.path([knot, [knot[0] + q[0] * 0.7, knot[1] + q[1] * 0.7, knot[2] + 3], end], 0.7, 0.7, q[3]);
      S.ell(end[0], end[1], end[2] - 2, 2, 2, 3, q[3]);
    });
    S.cyl(knot[0], knot[1], knot[2] - 2.4, knot[2] + 2.4, 3.6, 3.6, gold);
    // ひもを引く手
    const hz = 56 + p * 5;
    S.cap(knot, [knot[0], knot[1], hz - 1], 1, 1, red);
    S.cap([knot[0] + 1, knot[1] - 1, hz], [knot[0] + 9, knot[1] - 8, hz + 1], 3.4, 3.8, skin);
    S.cap([knot[0], knot[1], hz], [knot[0] - 2, knot[1] + 2, hz - 1.6], 1.8, 1.3, skin);
    S.ell(knot[0] + 1.6, knot[1] + 1.4, hz + 1.6, 2.6, 2.6, 1.8, skin);
    S.cap([knot[0] + 9, knot[1] - 8, hz + 1], [knot[0] + 13, knot[1] - 12, hz + 1.6], 4.6, 4.6, blue);
    if (t >= 16 && t < 36) {
      const r = t % 6 < 3 ? 3 : 1;
      S.spark([-10, 10, 35], r, gold[3]);
      S.spark([15, 2, 33], 4 - r, gold[3]);
      S.spark([-18, 14, 26], r - 1, pink);
      S.spark([22, 2, 24], 3 - r, pink);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return senbon_kuji_iso;
}
]);
