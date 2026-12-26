window.pixelBatch("5141-iso",[
function(){
const chapel_light_iso = (() => {
  // 光さす石の礼拝堂内　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56.6, K = 0.772;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = ramp("#8a95ad"), wallL = ramp("#a9b4cc"), mortar = ramp("#5d6680"), tile = ramp("#bcc6d8", 0.45), tile2 = ramp("#9aa6c0"), arch = ramp("#dfe5f2", 0.4), base = ramp("#6b6684");
  const lead = flat("#251728"), cream = ramp("#f4ecd9", 0.35), brass = ramp("#ffc63a");
  const GLASS = [["#a3162a", "#d02432", "#ff7a62"], ["#cf8d1e", "#ffc63a", "#ffe466"], ["#2850a0", "#3a86d8", "#6cc0f0"], ["#1f6b3c", "#359a45", "#6cc74e"], ["#5e3390", "#8a52c4", "#b884e6"], ["#c4501a", "#f47a24", "#ffc46a"]].map(c => c.map(flat));
  const BANDS = ["#d02432", "#ff9c32", "#ffe466", "#6cc74e", "#6cc0f0", "#3a86d8", "#b884e6"].map(c => ramp(c, 0.3));

  function build(t, S) {
    const ph = t / 48 * TAU;
    const stone = (s, z) => (Math.floor(z) % 6 === 0 || Math.floor(s + (Math.floor(z / 6) % 2) * 5 + 100) % 10 === 0 ? mortar : Math.floor(s * 3 + z + 300) % 19 < 3 ? wallL : wall);
    // ステンドグラスの壁（左奥）
    S.box(1, -18, 24, 19, 1.5, 24, wall, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return arch;
      if (ny < 0.5) return wall;
      const u = x - 1, top = z - 30;
      const d = top > 0 ? Math.hypot(u, top) : Math.abs(u);
      if (z > 10 && d < 12.4) {
        if (d > 10 || z < 12) return arch;
        const r = Math.hypot(u, z - 33);
        if (r < 4.2) return r > 3 ? lead : Math.sin(Math.atan2(z - 33, u) * 6 - ph * 2) > 0 ? GLASS[1][2] : GLASS[1][1];
        if (Math.abs(u) < 0.6 || Math.abs(Math.abs(u) - 5) < 0.6 || (z - 12) % 6 < 0.9) return lead;
        const c = u < -5 ? 0 : u < 0 ? 1 : u < 5 ? 2 : 3, row = Math.floor((z - 12) / 6);
        const g = GLASS[(c + row * 2) % 6], s = Math.sin(x * 0.4 + z * 0.3 - ph * 2);
        return g[s > 0.6 ? 2 : s < -0.6 ? 0 : 1];
      }
      return stone(x, z);
    });
    S.box(-18, 1.5, 24, 1, 19, 24, wall, (x, y, z, nx, ny, nz) => (nz > 0.5 ? arch : stone(y, z)));
    // 床と色の光
    const shift = Math.sin(ph) * 2;
    S.box(0, 1.5, -2, 19, 19, 2, tile, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return base;
      const v = (y + 16.5) / 31;
      if (v >= 0 && v <= 1) {
        const left = -10 + v * 6 + shift * v, width = 19 + v * 6, b = Math.floor((x - left) / width * 7);
        if (b >= 0 && b < 7 && (Math.sin(y * 0.8 - ph * 3 + b) > -0.6 || (Math.floor(x + y) & 1))) return BANDS[b];
      }
      return (Math.floor((x + 40) / 7) + Math.floor((y + 40) / 7)) % 2 ? tile2 : tile;
    });
    // 列柱と燭台
    for (const [x, y] of [[-15, -14], [16, -14], [-15, 16]]) {
      S.box(x, y, 1.5, 3.4, 3.4, 1.5, arch);
      S.cyl(x, y, 3, 36, 2.6, 2.4, wallL, (lx, ly) => (Math.floor((Math.atan2(ly - y, lx - x) + 4) * 4) % 2 ? wallL : wall));
      S.box(x, y, 37.5, 3.4, 3.4, 1.5, arch);
    }
    const flick = t % 6 < 3 ? 0 : 1;
    for (const [x, y] of [[-12, 6], [14, -6]]) {
      S.cyl(x, y, 0, 2, 2.6, 2.2, brass);
      S.cyl(x, y, 2, 9, 1.2, 1.2, cream);
      S.ell(x, y, 11.4 + flick * 0.4, 1.3, 1.3, 2.4 + flick * 0.6, [hex("#f47a24"), hex("#ff9c32"), hex("#ffc63a"), hex("#ffe466"), hex("#fff7bd")]);
    }
    for (let i = 0; i < 14; i++) {
      const u = (t + i * 17) % 48;
      const x = -8 + (i * 7) % 19 + Math.sin(ph + i), y = -11 + (i * 11) % 23;
      const z = 6 + (i * 5) % 20 + u * 0.2;
      if (u % 24 < 14) S.fx(x, y, z, hex(u % 24 < 6 ? "#ffffff" : "#ffe466"), 0, 0, 10);
      if (u % 24 < 3 && i % 3 === 0) S.spark(x, y, z, 1, hex("#ffc63a"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chapel_light_iso;
},
function(){
const switchback_road_iso = (() => {
  // つづら折りの峠道　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 45.92, K = 0.697;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#59b045", 0.45), grassL = ramp("#8fd04a", 0.4), forest = ramp("#2f8c3c"), peak = ramp("#b4e86a", 0.35), soil = ramp("#8a5234"), trunk = ramp("#763a20");
  const road = ramp("#8a8fa6", 0.4), dash = ramp("#eef3fa", 0.3), edge = ramp("#4a4560"), pineA = ramp("#1f7a48"), pineB = ramp("#3aa04a"), flag = ramp("#d02432");
  const CARS = [ramp("#d02432"), ramp("#3a86d8"), ramp("#ffc63a")];

  function build(t, S) {
    const H = 34, R0 = 24, R1 = 4;
    const rad = z => R0 + (R1 - R0) * z / H;
    // 麓から山頂へのつづら折り（角度は手前が約0.79）
    const path = [[-0.35, 1], [1.9, 6.5], [-0.3, 12], [1.85, 17.5], [-0.15, 23], [1.6, 28], [0.7, 32]];
    S.box(0, 0, -2, 24.5, 24.5, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor(x * 5 + y * 3 + 300) % 13 < 2 ? grassL : grass) : z > -1.1 ? forest : soil));
    S.cyl(0, 0, 0, H, R0, R1, grass, (x, y, z) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      for (let i = 1; i < path.length; i++) {
        const p = path[i - 1], q = path[i];
        const u = (a - p[0]) / (q[0] - p[0]);
        const k = u < 0 ? 0 : u > 1 ? 1 : u;
        const d = Math.hypot((u - k) * (q[0] - p[0]) * r, (z - (p[1] + (q[1] - p[1]) * k)) * 1.2);
        if (d < 2.2) return d < 0.55 && Math.floor(a * r / 2.6 + 90) % 2 ? dash : d > 1.6 ? edge : road;
      }
      if (z > 27) return peak;
      const tex = Math.floor(x * 13 + y * 7 + z * 3 + 900) % 31;
      return tex < 4 ? grassL : tex > 27 ? forest : grass;
    });
    for (const [a, z, s] of [[0.15, 4, 1.15], [1.35, 9.6, 1], [0.35, 15.4, 0.9], [1.3, 3, 1.1], [1.15, 20.8, 0.75], [-0.55, 9, 1], [2.3, 12, 1], [0.75, 8.8, 0.85], [2.35, 3, 1.1], [-0.75, 20, 0.8], [0.6, 20.4, 0.7]]) {
      const r = rad(z) + 1.2, x = Math.cos(a) * r, y = Math.sin(a) * r;
      S.cyl(x, y, z - 1, z + 1.4, 0.8 * s, 0.8 * s, trunk);
      S.cyl(x, y, z + 1, z + 6 * s, 3 * s, 0.4, pineA);
      S.cyl(x, y, z + 3.6 * s, z + 8 * s, 2.3 * s, 0.2, pineB);
    }
    S.cyl(0, 0, H, H + 2, R1, 2, peak);
    S.ln([0, 0, H + 1], [0, 0, H + 11], trunk[1], 2);
    const w = t % 8 < 4 ? 0 : 1;
    for (let i = 0; i < 4; i++) S.ln([0, 0, H + 11 - i], [6 - i * 0.6, -6 + i * 0.6, H + 9.4 - i * 0.6 - w], flag[2], 3);
    const lens = []; let total = 0;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1], q = path[i], d = Math.hypot((q[0] - p[0]) * rad(p[1]), q[1] - p[1]);
      lens.push(d); total += d;
    }
    for (let c = 0; c < 3; c++) {
      let d = ((t / 48 + c / 3) % 1) * total, i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const p = path[i], q = path[i + 1], u = Math.min(1, d / lens[i]);
      const a = p[0] + (q[0] - p[0]) * u, z = p[1] + (q[1] - p[1]) * u;
      const r = rad(z) + 1.6, x = Math.cos(a) * r, y = Math.sin(a) * r;
      const dir = q[0] > p[0] ? 1 : -1;
      const yaw = a + dir * Math.PI / 2;
      S.xf(Rz(yaw), [x, y, z]);
      S.box(x, y, z + 1.9, 3, 1.9, 1.3, CARS[c]);
      S.box(x - 0.4, y, z + 4, 1.6, 1.7, 1, CARS[c], (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? CARS[c] : dash));
      for (const s of [-1.2, 1.2]) S.pt(x + 3.4, y + s, z + 2, hex("#ffe466"), 3);
      S.pt(x - 3.4, y, z + 2, hex("#ff7a62"), 3);
      for (let k = 1; k < 3; k++) S.fx(x + 3.6 + k * 1.3, y, z + 2, hex("#ffc63a"), 0, 0, 4);
      S.xf(null);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return switchback_road_iso;
},
function(){
const ice_fishing_hole_iso = (() => {
  // 氷上の釣り穴　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 47.86, K = 0.775;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const snow = ramp("#f6faff", 0.3), ice = ramp("#6cc0f0", 0.4), iceD = ramp("#3a86d8"), crack = ramp("#bdeaff", 0.35), sparkle = ramp("#dcf2ff", 0.3);
  const waterA = flat("#2850a0"), waterB = flat("#3a86d8"), shade = flat("#1c2a5e"), ripple = flat("#bdeaff"), ripple2 = flat("#6cc0f0"), fishC = flat("#14143a");
  const wood = ramp("#a65a2a"), rod = ramp("#efb568", 0.45), red = ramp("#d02432"), steel = ramp("#8a95ad"), coat = ramp("#d02432"), white = flat("#ffffff");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const bite = t >= 28 && t < 38;
    const fu = -20 + ((t + 6) % 48) * 0.9, fx = fu * 0.707 + 1.5 * Math.sin(ph), fy = -fu * 0.707 + 2;
    S.box(0, 0, -4, 22, 22, 4, ice, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.6 ? snow : Math.floor((x - y) * 0.6 + z * 1.3 + 90) % 9 < 2 ? crack : z < -5 ? iceD : ice;
      const hx = x - 2, hy = y - 2, r = Math.hypot(hx, hy);
      if (r < 13) {
        if (Math.hypot(hx + 2, hy + 2) > 12.4) return ice;
        const a = (x - y - fx + fy) * 0.707, b = (x + y - fx - fy) * 0.707;
        if ((a / 5.4) ** 2 + (b / 2.4) ** 2 < 1 || (a < -4 && a > -9 && Math.abs(b) < (-a - 4) * 0.6 + (t % 4 < 2 ? 0.4 : 0))) return fishC;
        const d = Math.hypot(x - 4, y - 4);
        for (let k = 0; k < 2; k++) {
          const u = (t + k * 8) % 16, rr = 2.4 + u * (bite ? 0.65 : 0.45);
          if (Math.abs(d - rr) < 0.6) return u < 8 ? ripple : ripple2;
        }
        return Math.hypot(hx + 1, hy + 1) > 11 ? shade : r < 7 ? waterB : waterA;
      }
      if (r < 15) return crack;
      const l = Math.abs(x + y * 0.3 - 15) < 0.6 && y > 4 || Math.abs(y - x * 0.4 + 16) < 0.6 && x < 6;
      return l ? crack : Math.floor(x * 7 + y * 13 + 900) % 41 < 2 ? sparkle : snow;
    });
    const bend = bite ? 5 : 0;
    // 竿と竿掛け
    S.box(-13, 11, 3.5, 3.6, 3.6, 3.5, red, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 5.6 ? snow : red));
    const tip = [2, 6, 17 - bend], mid = [-5, 9, 17 - bend * 0.3], grip = [-14, 11, 9];
    S.chain([grip, [-11, 10.4, 11.4]], 1.6, 1.4, wood, 0.6);
    S.chain([[-11, 10.4, 11.4], mid], 0.9, 0.7, rod, 0.6);
    S.ln(mid, tip, rod[3], 1, true);
    S.ell(-10.6, 11.6, 9.6, 2.2, 2.2, 2.2, steel);
    S.pt(-10, 13.4, 9.6, red[2], 4);
    const bobZ = bite ? (t % 4 < 2 ? -0.8 : -1.6) : 1.2 + Math.sin(ph * 4);
    S.ln(tip, [4, 4, bobZ + 3], hex("#4a4560"), 2);
    S.ell(4, 4, bobZ + 1.6, 2.2, 2.2, 2.4, red, (x, y, z) => (z > Math.max(0, bobZ + 1.6) ? red : z > 0 ? snow : null));
    S.ln([4, 4, bobZ + 4], [4, 4, bobZ + 6], hex("#ffc63a"), 3, true);
    // バケツ
    S.cyl(14, -13, 0, 9, 3.8, 4.8, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x - 14, y + 13) < 3.6 ? iceD : sparkle) : z > 5 && z < 7 ? coat : steel));
    S.chain([[11, -10, 9], [12.6, -11.6, 13], [15.4, -14.4, 13], [17, -16, 9]], 0.6, 0.6, steel, 0.6);
    if (bite) {
      const k = (t - 28) % 5;
      for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) S.fx(4 + a * (3 + k), 4 + b * (3 + k) * 0.4, 3 + k, white[0], 0, 0, 30);
      const r = t % 4 < 2 ? 3 : 2;
      for (let i = 0; i < 6; i++) S.pt(-6, 1, 27 + i, hex("#ff9c32"), 30);
      S.pt(-6, 1, 24, hex("#ff9c32"), 30);
      S.spark(-1, -4, 29, r - 1, hex("#ffc63a"));
    }
    [[-18, -8, 0], [-6, 16, 20], [14, 4, 7], [8, -16, 31], [19, 14, 40], [-14, -18, 14]].forEach(([x, y, o]) => {
      const u = (t + o) % 48;
      S.fx(x + Math.sin(u / 6), y - Math.sin(u / 6), 34 - u * 0.66, hex("#6cc0f0"), 0, 0, 2);
      S.fx(x + Math.sin(u / 6), y - Math.sin(u / 6), 34 - u * 0.66, hex("#6cc0f0"), 1, 0, 2);
    });
    for (const [x, y, o] of [[-14, -4, 0], [15, 12, 18], [6, -14, 33]]) if ((t + o) % 48 < 8) S.spark(x, y, 1, (t + o) % 48 < 4 ? 2 : 1, hex("#3a86d8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ice_fishing_hole_iso;
},
function(){
const blink_platform_iso = (() => {
  // 点滅して消える足場　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.65, OY = 56.9, K = 0.704;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const top = ramp("#6cc0f0", 0.45), side = ramp("#3a86d8", 0.5), core = ramp("#1f7c86"), glow = ramp("#a8f4ee", 0.3), rim = ramp("#dffcff", 0.25);

  function build(t, S) {
    const pads = [[-10, 10, 0, 32], [0, 0, 19, 16], [10, -10, 38, 0]];
    pads.forEach(([cx, cy, cz, off], i) => {
      const p = (t + off) % 48, H = 9, A = 10;
      const V = (a, b, c) => [cx + a * A, cy + b * A, cz + c * H];
      const corners = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [1, -1, 0], [1, 1, 0], [-1, 1, 0]];
      const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [2, 5], [3, 6], [4, 5], [5, 6]];
      const body = () => S.box(cx, cy, cz + H / 2, A, A, H / 2, side, (x, y, z, nx, ny, nz) => {
        const u = x - cx, v = y - cy, w = z - cz;
        if (nz > 0.5) {
          const e = Math.max(Math.abs(u), Math.abs(v));
          return e > A - 1.3 ? rim : Math.abs(e - 5.2) < 0.7 ? glow : top;
        }
        const s = ny > 0.5 ? u : v;
        if (w > H - 1.3 || Math.abs(s) > A - 1.2 || w < 1) return glow;
        if (Math.abs(w - 4) < 1.2 && Math.abs(s) < 6) {
          const run = (t * 2 + i * 7) % 26;
          return Math.abs(s + 5 - Math.min(10, run)) < 1.6 ? rim : core;
        }
        return side;
      });
      const outline = (step, c) => {
        edges.forEach(([a, b], k) => {
          const P = V(...corners[a]), Q = V(...corners[b]);
          for (let j = 0; j <= 22; j++) {
            if ((j + k * 3 + t) % step >= 2) continue;
            S.fx(P[0] + (Q[0] - P[0]) * j / 22, P[1] + (Q[1] - P[1]) * j / 22, P[2] + (Q[2] - P[2]) * j / 22, hex(c), 0, 0, 3);
          }
        });
      };
      const bits = (spread, keep) => {
        for (let k = 0; k < 36; k++) {
          if (k % 6 >= keep) continue;
          const u = (k % 4) / 3 * 2 - 1, v = (Math.floor(k / 4) % 3) - 1, w = Math.floor(k / 12) / 2;
          const h = (k * 37) % 11, s = 1 + spread * 0.04;
          const x = cx + u * A * s + (h % 3 - 1) * spread * 0.3, y = cy + v * A * s + ((h + 1) % 3 - 1) * spread * 0.3, z = cz + w * H + spread * (h % 4) * 0.45;
          const c = hex(["#3fc4c8", "#3a86d8", "#2850a0", "#6cc0f0"][k % 4]);
          S.pt(x, y, z, c, 2);
          if (spread < 5) { S.pt(x + 1, y - 1, z, c, 2); S.pt(x, y, z - 1, hex("#2850a0"), 2); }
        }
      };
      if (p < 6) {
        outline(3, "#1f9fc8");
        if (p < 4) bits(7 - p, 3 + p);
        else { body(); S.spark(cx, cy, cz + H + 1, 8 - p, hex("#3fc4c8")); }
      } else if (p < 38) {
        body();
        outline(12, "#ffffff");
        if (p > 33 && p % 2) outline(3, "#ffffff");
      } else if (p < 46) {
        outline(4, "#3a86d8");
        bits(p - 37, Math.max(1, 6 - Math.floor((p - 38) / 1.5)));
      } else {
        outline(5, "#2850a0");
        if (p % 4 < 2) S.spark(cx, cy, cz + H, 1, hex("#3a86d8"));
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blink_platform_iso;
},
function(){
const curta_calculator_iso = (() => {
  // 手回し筒形計算機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 63, K = 1;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#4a4860", 0.55), knurl = ramp("#3a3650"), band = ramp("#bcc6d8", 0.5), steel = ramp("#8a95ad"), steelL = ramp("#cfd8e8", 0.45);
  const dial = ramp("#6b6684"), paper = ramp("#fbf2e2", 0.25), ink = flat("#251728"), knob = ramp("#d02432"), arrow = flat("#ffc63a");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const step = Math.floor(t / 4);
    const R = 14;
    S.cyl(0, 0, 0, 3, R + 1.2, R + 1.2, steel);
    S.cyl(0, 0, 3, 30, R, R, body, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), s = a * R;
      if (z < 11) return Math.floor(s / 2.2 + 90) % 2 ? body : knurl;
      if (z < 12.4) return steel;
      if (z >= 16 && z < 27) {
        // 数字窓（手前に5つ）
        const w = 6.6, u = s - (0.785 * R - w * 2.5), i = Math.floor(u / w), v = u - i * w;
        if (z < 17 || z > 26) return steelL;
        if (i >= 0 && i < 5 && v > 1) {
          const val = i === 4 ? step % 4 : i === 3 ? Math.floor(step / 3) % 4 : (i + Math.floor(step / 4)) % 4;
          const off = i === 4 && t % 4 === 0 ? 1 : 0;
          const row = Math.floor((24.6 + off - z) / 2);
          if (row >= 0 && row <= val && (24.6 + off - z) % 2 < 1.1 && Math.abs(v - 3.8) < (row % 2 ? 1.2 : 2)) return ink;
          return paper;
        }
        return steel;
      }
      if (z > 28) return steelL;
      return body;
    });
    // 上面の目盛り輪
    S.cyl(0, 0, 30, 33, R + 1, R + 1, steel, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return steelL;
      const r = Math.hypot(x, y), a = Math.atan2(y, x) - ph / 2;
      if (r > 10.6 && r < 13.6) return Math.floor(a / TAU * 14 + 70) % 2 && Math.abs(r - 12.1) < 1 ? ink : steelL;
      return r < 10 ? dial : band;
    });
    S.cyl(0, 0, 33, 36, 6.4, 5.4, band);
    S.cyl(0, 0, 36, 40, 2.4, 2.4, steel);
    // 手回し柄
    const a = ph * 2, kx = Math.cos(a) * 11, ky = Math.sin(a) * 11;
    S.chain([[0, 0, 40], [kx, ky, 40]], 2, 2, steelL, 0.6);
    S.cyl(kx, ky, 39, 41, 2.6, 2.6, steel);
    S.cyl(kx, ky, 41, 47, 2.2, 2.6, knob);
    S.ell(kx, ky, 47, 2.8, 2.8, 1.8, knob);
    S.ell(0, 0, 41.5, 3, 3, 2, steelL);
    if (t % 4 === 0) for (const [u, z] of [[0, 25], [0, 21], [0, 17]]) S.ln([1 + u, 18, z], [-2.5, 20.5, z + (z - 21) * 0.25], arrow[0], 20);
    if (t % 24 < 6) S.spark(-6, 13.5, 27, t % 24 < 3 ? 2 : 1, hex("#6cc0f0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return curta_calculator_iso;
},
function(){
const fish_finder_iso = (() => {
  // 魚群探知機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 63.33, K = 0.972;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const shell = ramp("#8a95ad"), shellL = ramp("#bcc6d8", 0.5), dark = ramp("#3a3f55"), black = flat("#17121f");
  const sea = [flat("#6cc0f0"), flat("#3a86d8"), flat("#2850a0"), flat("#1c2a5e")], sand = flat("#ffc46a"), soil = flat("#a65a2a"), wave = flat("#a8f4ee"), wave2 = flat("#3fc4c8");
  const fishY = flat("#ffe466"), fishO = flat("#ffc63a"), fishH = flat("#fff7bd"), white = flat("#ffffff"), green = flat("#6cc74e"), greenD = flat("#1f6b3c"), red = ramp("#d02432");

  function build(t, S) {
    const sweep = (t % 16) * 2.2;
    const fish = [[((t + 10) % 48) - 24, 21, 1, 1], [24 - ((t + 30) % 48), 14.5, -1, 0], [((t + 34) % 48) - 24, 11, 1, 0]];
    const screen = (u, v) => { // u:-17..17 右向き  v:0..28 下向き
      const bottom = 22.5 + 2 * Math.sin(u * 0.33) + Math.sin(u * 0.85);
      if (v > bottom) return v < bottom + 1.2 ? sand : soil;
      for (const [fx, fy, dir, big] of fish) {
        const dx = (u - fx) * dir, dy = v - (25 - fy) - 3;
        const body = (dx / (3.6 + big)) ** 2 + (dy / (1.7 + big * 0.8)) ** 2 < 1;
        const tail = dx < -3 - big && dx > -6.4 - big && Math.abs(dy) < (-3 - big - dx) * 0.8 + 0.5;
        if (body || tail) {
          if (body && Math.hypot(dx - 1.8 - big, dy + 0.4) < 0.7) return black;
          return Math.abs(u) < (v + 3) * 0.55 && t % 4 < 2 ? fishH : tail || dy > 0.4 ? fishO : fishY;
        }
      }
      const half = (v + 2) * 0.55, d = Math.hypot(u, v + 2);
      if (Math.abs(u) <= half && v > 2) {
        if (Math.abs(d - sweep) < 0.7 || Math.abs(d - (sweep + 17) % 35.2) < 0.7) return wave;
        if (Math.abs(Math.abs(u) - half) < 0.8 && Math.floor(v) % 2) return wave2;
      }
      return sea[v < 5 ? 0 : v < 12 ? 1 : v < 19 ? 2 : 3];
    };
    // 台座と首
    S.box(0, 0, 1.6, 14, 9, 1.6, dark);
    S.cyl(0, 0, 3.2, 10, 4.4, 3.4, shell);
    // 本体
    S.box(0, 0, 28, 22, 5, 18, shell, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return shellL;
      if (ny < 0.5) return nx > 0.5 && Math.floor(z) % 4 === 0 && z > 18 && z < 34 ? dark : shell;
      const u = x + 4, v = 43 - z;
      if (Math.abs(u) <= 16 && v >= 0 && v <= 28) return screen(u, v);
      if (Math.abs(u) <= 17.4 && v >= -1.4 && v <= 29.4) return black;
      if (Math.hypot(x - 17.2, z - 41) < 1.8) return t % 16 < 8 ? green : greenD;
      for (let i = 0; i < 3; i++) if (Math.hypot(x - 17.2, z - (33 - i * 7)) < 2.4) return i === 0 ? red : dark;
      return z > 44 ? shellL : shell;
    });
    for (const x of [-12, -4, 4]) S.box(x, 0, 46.8, 2.6, 2.4, 0.9, x === -12 ? red : dark);
    if (t % 24 < 4) S.spark(-19, 5.4, 43, 1, hex("#bdeaff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fish_finder_iso;
},
function(){
const smart_glasses_iso = (() => {
  // 拡張現実スマートグラス　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 28.85, OY = 55.37, K = 0.826;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const frame = ramp("#3a3650", 0.5), frameL = ramp("#6b6684"), lensT = flat("#3a86d8"), lensB = flat("#2850a0"), shine = flat("#6cc0f0");
  const holo = flat("#a8f4ee"), holoHi = flat("#ffffff"), holoB = flat("#bdeaff"), hud = ramp("#3fc4c8", 0.45), green = ramp("#6cc74e"), rubber = ramp("#8a52c4");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const bob = Math.sin(ph) * 1.2;
    const u = t % 48;
    const ringR = u < 6 ? u : u < 40 ? 6 : Math.max(0, 6 - (u - 39));
    const v = (t + 36) % 48;
    // ringは左レンズ、矢羽根は右レンズ。aは画面の右向き、bは上向き
    const left = (a, b) => {
      if (ringR <= 0) return null;
      const d = Math.hypot(a, b), an = Math.atan2(b, a) / TAU * 44 + 44;
      if (ringR > 2 && d < 1.3) return holoHi;
      if (Math.abs(d - ringR * 1.05) < 0.65 && (an + t) % 22 >= 5) return holo;
      if (ringR > 3 && Math.abs(d - (ringR - 3)) < 0.55 && (an + t * 2) % 11 < 6) return holoB;
      return null;
    };
    const right = (a, b) => {
      if (v >= 40) return null;
      const s = a - (v % 8) * 0.5 + 4;
      for (let k = 0; k < 2; k++) {
        const d = s - k * 5 + Math.abs(b) * 0.9;
        if (Math.abs(b) < 4.4 && d > 0 && d < 2.2) return d < 1 ? holoHi : holo;
      }
      return null;
    };
    const lens = (cx, draw) => {
      const z = 14 + bob;
      const pts = [[-7, -10], [7, -10], [11, -5], [12, 7], [10, 10], [-10, 10], [-12, 7], [-11, -5]].map(p => [cx + p[0], z + p[1]]);
      S.ypr(-1.6, 1.6, pts, frame, (x, y, lz, nx, ny, nz) => {
        if (ny < 0.5) return nz > 0.5 ? frameL : frame;
        const a = x - cx, b = lz - z;
        if (Math.abs(a) > 9.2 || b > 7.6 || b < -7.8 || Math.abs(a) - b > 14) return b > 8.6 ? frameL : frame;
        return draw(a, b) || (Math.abs(a + b - 7) < 1.2 || Math.abs(a + b - 3) < 0.6 ? shine : b < -3 ? lensB : lensT);
      });
    };
    lens(-14, left);
    lens(14, right);
    S.box(0, 0, 19 + bob, 3, 1.2, 1.2, frame);
    for (const s of [-1, 1]) {
      S.chain([[s * 25.6, 0, 20 + bob], [s * 26.4, -14, 20.6 + bob], [s * 26, -24, 20 + bob]], 1.5, 1.4, frame, 0.7);
      S.chain([[s * 26, -24, 20 + bob], [s * 25, -28, 17 + bob], [s * 23.6, -30, 13 + bob]], 1.7, 1.5, rubber, 0.7);
      S.box(s * 25.4, 0, 20 + bob, 1.6, 2, 2.2, frameL);
    }
    S.pt(-25.4, 2.2, 20 + bob, hex(t % 16 < 8 ? "#6cc74e" : "#1f6b3c"), 4);
    S.pt(25.4, 2.2, 20 + bob, hex("#6cc0f0"), 4);
    // 宙に浮かぶ表示：矢印と音量の棒
    if (u >= 8 && u < 40) {
      const z = 35 + bob + (u % 8 < 4 ? 0 : 1);
      S.ypr(-0.8, 0.8, [[-6, z], [6, z], [0, z + 6]], hud);
      S.box(0, 0, z - 2.4, 2.2, 0.8, 2.4, hud);
    }
    for (let i = 0; i < 4; i++) {
      const h = 2 + 2 + 2 * Math.sin(ph * 3 + i * 1.7);
      S.box(-7.5 + i * 5, 7, h / 2 - 3, 1.5, 1.5, h / 2, hud);
    }
    if (t % 24 < 6) S.spark(-21, 2, 21 + bob, t % 24 < 3 ? 2 : 1, hex("#bdeaff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_glasses_iso;
},
function(){
const sand_mandala_iso = (() => {
  // 彩色の砂曼荼羅　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 42.38, K = 0.793;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const C = {};
  for (const [k, c] of Object.entries({ red: "#d02432", redHi: "#ff7a62", dred: "#8e1a2a", gold: "#ffc63a", goldHi: "#ffe466", pale: "#fff7bd", blue: "#2850a0", blueHi: "#3a86d8", sky: "#3a86d8", skyHi: "#6cc0f0", green: "#359a45", greenHi: "#6cc74e", leaf: "#6cc74e", leafHi: "#b4e86a", white: "#f6f2ea", whiteHi: "#ffffff", sandA: "#d2bca4", sandB: "#a8927e", sandC: "#ecdcc4" })) C[k] = ramp(c, 0.4);
  const bright = new Map([[C.red, C.redHi], [C.dred, C.red], [C.gold, C.goldHi], [C.goldHi, C.pale], [C.blue, C.blueHi], [C.sky, C.skyHi], [C.green, C.greenHi], [C.leaf, C.leafHi], [C.white, C.whiteHi]]);
  const board = ramp("#a65a2a"), rimW = ramp("#cf8440"), brass = ramp("#ffc63a");

  function build(frame, S) {
    const t = (frame + 28) % 48;
    const reveal = t < 28 ? 2 + t * 1.05 : 40;
    const wv = t >= 24 ? (t - 24) * 1.5 : -9;
    const pattern = (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      const k = Math.abs((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * 2;
      let c;
      if (r < 2.5) c = C.gold;
      else if (r < 4) c = C.red;
      else if (r < 6 + 4 * k) c = k > 0.5 ? C.goldHi : C.gold;
      else if (r < 7.2 + 4 * k) c = C.white;
      else if (r < 13) c = k < 0.3 ? C.red : C.blue;
      else if (r < 14.4) c = C.gold;
      else if (r < 15.6) c = C.dred;
      else if (r < 15.6 + 7 * (1 - k * k)) c = r < 15.6 + 3.5 * (1 - k) ? C.leaf : r < 14.6 + 7 * (1 - k * k) ? C.green : C.white;
      else if (r < 22.5) c = k > 0.6 && Math.hypot(r - 20, (1 - k) * 12) < 2.2 ? C.goldHi : C.sky;
      else if (r < 23.8) c = C.white;
      else if (r < 26.4) c = Math.floor(a / (Math.PI / 16) + 32) % 2 ? C.red : C.gold;
      else c = Math.floor(a / (Math.PI / 24) + 48) % 2 ? C.blue : C.green;
      const grain = Math.floor(x * 11 + y * 7 + 2000);
      if (r > reveal) return grain % 11 < 2 ? C.sandB : grain % 7 === 0 ? C.sandC : C.sandA;
      if (Math.abs(r - reveal) < 1.6 && t < 28) return C.pale;
      if (Math.abs(r - wv) < 2.4) c = bright.get(c) || c;
      if (grain % 13 === 0) c = bright.get(c) || c;
      return c;
    };
    S.cyl(0, 0, 0, 5, 30.4, 30.4, board, (x, y, z, nx, ny, nz) => (nz > 0.5 ? rimW : z > 3.4 ? rimW : Math.floor((Math.atan2(y, x) + 4) * 8) % 4 === 0 && z > 1.4 ? brass : board));
    S.cyl(0, 0, 5, 6.4, 28.2, 28.2, C.sandA, pattern);
    S.cyl(0, 0, 6.4, 8, 14.4, 14.4, C.sandA, pattern);
    S.cyl(0, 0, 8, 9.6, 7.4, 6.6, C.sandA, pattern);
    if (reveal > 3) S.cyl(0, 0, 9.6, 14, 3.4, 0.5, C.gold, (x, y, z) => (z > 12.4 ? C.pale : C.gold));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + Math.PI / 8, u = (t + i * 6) % 24;
      const r = Math.min(reveal, 27);
      if (t < 28) S.fx(Math.cos(a) * r, Math.sin(a) * r, 10, hex("#ffffff"), 0, 0, 30);
      else if (u < 6) S.spark(Math.cos(a) * 20, Math.sin(a) * 20, 8, u < 3 ? 2 : 1, hex("#ffe466"));
    }
    if (t % 16 < 8) S.spark(0, 0, 15, t % 16 < 4 ? 3 : 2, hex("#ffc63a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sand_mandala_iso;
},
function(){
const flower_chozu_iso = (() => {
  // 花手水の水盤　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57.5, K = 1;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#9aa4bd"), stoneD = ramp("#77809c"), stoneL = ramp("#c3cbdd", 0.45), moss = ramp("#59a845"), base = ramp("#6b6684");
  const water = ramp("#3a86d8", 0.4), deep = ramp("#2850a0"), ripple = ramp("#bdeaff", 0.3), ripple2 = ramp("#6cc0f0", 0.35), leaf = ramp("#359a45"), bamboo = ramp("#e0b847"), node = ramp("#8a5412");
  const HYD = [["#2850a0", "#3a86d8", "#6cc0f0"], ["#5e3390", "#8a52c4", "#b884e6"], ["#c8487e", "#ee74a0", "#ffa6c0"]].map(p => p.map(c => ramp(c, 0.4)));
  const MUM = [["#cf8d1e", "#ffc63a", "#ffe466"], ["#a3162a", "#d02432", "#ff7a62"], ["#d2bca4", "#fbf2e2", "#ffffff"]].map(p => p.map(c => ramp(c, 0.38)));
  const dot = flat("#ffffff"), heart = ramp("#ffc63a");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const R = 24, rin = 19.4, wz = 13;
    S.cyl(0, 0, 0, 3, 17, 17, base);
    S.cyl(0, 0, 3, 16, 19, R, stone, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < rin ? null : stoneL;
      const s = Math.floor(x * 7 + y * 5 + z * 3 + 900) % 23;
      if (z < 8 && Math.sin((x - y) * 0.35) > 0.5 - (8 - z) * 0.1) return moss;
      return s < 3 ? stoneD : stone;
    });
    S.cup(0, 0, wz, 16, rin, rin, stoneD);
    S.cyl(0, 0, wz - 1, wz, rin, rin, water, (x, y) => {
      const d = Math.hypot(x, y);
      for (let k = 0; k < 3; k++) {
        const r = 3 + ((t + k * 8) % 24) * 0.72;
        if (Math.abs(d - r) < 0.55) return r < 12 ? ripple : ripple2;
      }
      return x + y < -14 ? deep : water;
    });
    // 竹の筧（奥から注ぐ）
    S.box(-4, -27, 14, 1.6, 1.6, 14, node);
    S.chain([[-4, -28, 29], [2, -13, 26]], 2, 2, bamboo, 0.8);
    S.ell(-1, -20.5, 27.6, 2.4, 2.4, 2.4, node);
    const hydrangea = (x, y, z, m) => {
      S.ell(x + 4.4, y + 1.4, z - 0.6, 3.4, 3.4, 1.2, leaf);
      S.ell(x, y, z + 1.6, 4.4, 4.4, 3.4, m[0]);
      for (const [dx, dy, dz, k] of [[-3, 0, 3.6, 1], [0, -3, 3.8, 2], [3, 0, 3.4, 1], [0, 3, 3.4, 1], [0, 0, 5, 2], [-2.4, -2.4, 3.6, 2], [2.4, 2.4, 2.8, 0]]) {
        S.ell(x + dx, y + dy, z + dz, 1.9, 1.9, 1.5, m[k]);
        S.pt(x + dx, y + dy, z + dz + 1.6, dot[0], 1.5);
      }
    };
    const mum = (x, y, z, m) => {
      S.ell(x - 1.4, y + 4.6, z - 0.6, 3.2, 3.2, 1, leaf);
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * TAU;
        S.chain([[x, y, z + 1.4], [x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4, z + 0.8]], 1.3, 1.2, k % 2 ? m[0] : m[1], 1);
      }
      for (let k = 0; k < 7; k++) {
        const a = k / 7 * TAU + 0.3;
        S.ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, z + 2.8, 1.5, 1.5, 1.3, m[2]);
      }
      S.ell(x, y, z + 3.4, 1.6, 1.6, 1.4, heart);
    };
    const kinds = [p => hydrangea(p[0], p[1], p[2], HYD[0]), p => mum(p[0], p[1], p[2], MUM[0]), p => hydrangea(p[0], p[1], p[2], HYD[1]), p => mum(p[0], p[1], p[2], MUM[1]), p => hydrangea(p[0], p[1], p[2], HYD[2]), p => mum(p[0], p[1], p[2], MUM[2])];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.sin(ph) * 0.3 + 0.2;
      kinds[i]([Math.cos(a) * 12.6, Math.sin(a) * 12.6, wz + Math.sin(ph * 2 + i * 1.8) * 0.6]);
    }
    mum(0, 0, wz + Math.sin(ph * 2) * 0.8, MUM[2]);
    const u = t % 24;
    if (u < 10) {
      const z = 25 - u * u * 0.12;
      S.pt(3, -10, z, hex("#6cc0f0"), 3); S.pt(3, -10, z + 1.2, hex("#bdeaff"), 3); S.pt(3, -10, z - 1, hex("#3a86d8"), 3);
    } else if (u < 15) {
      const k = u - 9;
      for (const s of [-1, 1]) S.fx(3 + s * k, -10 - s * k * 0.5, wz + 2 + k * 0.8, hex("#bdeaff"), 0, 0, 20);
    }
    for (const [x, y, z, o] of [[-13, 3, 20, 0], [12, 6, 18, 8], [2, 14, 19, 16], [6, -10, 21, 4]]) if ((t + o) % 24 < 6) S.spark(x, y, z, (t + o) % 24 < 3 ? 2 : 1, hex("#6cc0f0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return flower_chozu_iso;
},
function(){
const calavera_iso = (() => {
  // 花飾りの祝祭ドクロ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 62.87, K = 0.973;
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
  function ramp(h, dk) { // 5段階（暗→明）。影は紫寄り、光は暖色寄り
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const TAU = Math.PI * 2;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], tops = [], dots = [], curM = null, curT = null;
  function ap(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = ap(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
    return o;
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return add(0, { pl: planes, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function sides(pts, axis) { // 凸多角形（反時計回り）の各辺を面にする
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      return add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（xy）
      return solid(sides(pts, 2).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    ypr(y0, y1, pts, mat, pat) { // y方向に厚みをもつ板（xz）
      return solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みをもつ板（yz）
      return solid(sides(pts, 0).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    pyr(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay・上の半幅bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0], pts = [];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      for (const [a, b, z] of [[ax, ay, z0], [bx, by, z1]]) pts.push([cx - a, cy - b, z], [cx + a, cy + b, z]);
      return solid(pl, pts, mat, pat);
    },
    glass(cx, cy, z0, z1, r0, r1, wall, edge, shine) { // 透明な器（奥の壁・縁・側線・つや）
      S.cup(cx, cy, z0, z1, r0, r1, wall);
      const at = (a, z) => { const r = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, p = at(a, z1); S.pt(p[0], p[1], p[2], Math.sin(a + 0.8) > 0.2 ? shine : edge, 2); }
      for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.ln(at(a, z0), at(a, z1), edge, 2);
      S.ln(at(1.85, z0 + 2), at(1.85, z1 - 2), shine, 4);
      S.ln(at(1.65, z0 + 4), at(1.65, (z0 + z1) / 2), shine, 4);
      S.ln(at(0.1, z0 + 4), at(0.1, z1 - 3), edge, 4);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const rm = Math.max(r0, r1);
      return add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    cup(cx, cy, z0, z1, r0, r1, mat, pat) { // 器の内側（奥の壁と底）だけを描く
      const o = S.cyl(cx, cy, z0, z1, r0, r1, mat, pat); o.inner = true; return o;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      return add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    pt(x, y, z, c, bias) { // 奥行き判定つきの1点（輪郭線の対象）
      const p = ap(x, y, z), s = scr(p);
      dots.push([s[0], s[1], p[0] + p[1] + p[2] + (bias || 0), c]);
    },
    ln(a, b, c, bias, wide) { // 立体空間の線
      const p = ap(a[0], a[1], a[2]), q = ap(b[0], b[1], b[2]), s = scr(p), e = scr(q);
      const n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + (bias || 0);
        const x = Math.round(s[0] + (e[0] - s[0]) * k), y = Math.round(s[1] + (e[1] - s[1]) * k);
        dots.push([x, y, d, c]);
        if (wide) dots.push([x + 1, y, d, c]);
      }
    },
    fx(x, y, z, c, dx, dy, bias) { // 輪郭線をつけない光や粒（奥行き判定あり）
      const p = ap(x, y, z), s = scr(p);
      tops.push([s[0] + (dx || 0), s[1] + (dy || 0), p[0] + p[1] + p[2] + (bias === undefined ? 1 : bias), c]);
    },
    spark(x, y, z, r, c) { // 十字のきらめき（最前面）
      const s = scr(ap(x, y, z));
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === 0 ? WHITE : c;
        tops.push([s[0] + k, s[1], 1e9, cc]);
        if (k) tops.push([s[0], s[1] + k, 1e9, cc]);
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
      let lo = -1e9, hi = 1e9, bi = -1, li = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; li = i; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let sa, sb;
      if (A > 1e-9) {
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else { // 視線より寝た円すい面（笠や皿）
        if (A > -1e-9) return false;
        if (D < 0) { sa = -1e9; sb = 1e9; }
        else {
          const sq = Math.sqrt(D), m = (-B + sq) / A, n = (-B - sq) / A;
          if (zb >= n || zb <= m) { sa = -1e9; sb = 1e9; } else { sa = -1e9; sb = m; }
        }
      }
      const lo = sa > za ? sa : za, hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      if (p.inner) {
        s = lo;
        if (za >= sa) { hnx = 0; hny = 0; hnz = 1; }
        else {
          const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
          hnx = -x / l; hny = -y / l; hnz = 0;
        }
      } else if (sb >= zb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function render(t) {
    prims = []; tops = []; dots = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
          col[i] = r[l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    for (const q of dots) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; col[i] = q[3]; lin[i] = q[3]; oid[i] = -1;
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6 / K, o = oid[i];
        const edge = o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of tops) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] >= dep[i]) px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bone = ramp("#fbf4e6", 0.34), boneD = ramp("#e4d4bc", 0.4), socket = flat("#2e2a3e"), line = flat("#4a4560");
  const petalA = [flat("#a3162a"), flat("#ec3d3c"), flat("#ff7a62")], petalB = [flat("#5e3390"), flat("#8a52c4"), flat("#b884e6")];
  const teal = flat("#3fc4c8"), pink = flat("#c8487e"), pinkL = flat("#ee74a0"), gold = flat("#ffc63a"), white = flat("#ffffff"), green = flat("#359a45"), blue = flat("#3a86d8");
  const marigold = [ramp("#f47a24", 0.45), ramp("#ff9c32", 0.4), ramp("#ffc63a", 0.4)], rose = [ramp("#c8487e", 0.45), ramp("#ee74a0", 0.4), ramp("#ffa6c0", 0.4)], leaf = ramp("#359a45");

  function build(t, S) {
    const Y = 0.9; // 顔の向き（斜め手前）
    const c = Math.cos(Y), s = Math.sin(Y);
    const W = (f, h, z) => [f * c + h * s, f * s - h * c, z]; // f:前  h:画面の右
    const local = (x, y) => [x * c + y * s, x * s - y * c];
    const face = (x, y, z) => {
      const [f, h] = local(x, y);
      if (f < 2) return bone;
      const v = z - 24;
      for (const ex of [-7.4, 7.4]) {
        const dx = h - ex, dy = v + 0.5, d = Math.hypot(dx, dy * 1.05);
        if (d < 6.2) {
          const spin = (ex < 0 ? 1 : -1) * t / 48 * TAU * 2 / 5;
          const a = Math.atan2(dy, dx) - spin - Math.PI / 2;
          const p = ex < 0 ? petalA : petalB;
          if (d < 1.4) return white;
          if (d < 2.2) return gold;
          if (d < 3.4 + 1.6 * Math.cos(a * 5)) return d < 3.2 ? p[1] : p[2];
          return socket;
        }
        if (d < 8.2) return Math.floor(Math.atan2(dy, dx) / TAU * 14 + 14) % 2 ? pink : teal;
      }
      // 鼻
      const nv = v + 8.4;
      if (nv > -2.6 && nv < 3 && Math.abs(h) < (3 - nv) * 0.55 && !(nv < -1.6 && Math.abs(h) < 0.6)) return socket;
      // 額の花
      const fd = Math.hypot(h, v - 10);
      if (fd < 1.4) return gold;
      if (fd < 3 + 1.2 * Math.cos(Math.atan2(v - 10, h) * 5 - Math.PI / 2)) return teal;
      if (Math.abs(v - 9 + Math.abs(h) * 0.25) < 0.8 && Math.abs(h) > 5 && Math.abs(h) < 11) return pink;
      for (const sx of [-1, 1]) {
        const d = Math.hypot(h - sx * 12, v + 9);
        if (d < 1) return gold;
        if (d < 2.6) return pinkL;
        if (Math.hypot(h - sx * 9, v + 11.6) < 1.1) return blue;
      }
      return bone;
    };
    S.ell(0, 0, 24, 17, 17, 16.5, bone, face);
    const jaw = W(5, 0, 7.6);
    S.ell(jaw[0], jaw[1], jaw[2], 11.4, 11.4, 7.6, bone, (x, y, z) => {
      const [f, h] = local(x, y);
      if (f < 8) return bone;
      const m = z - 8 - h * h * 0.022;
      if (Math.abs(m) < 0.7 && Math.abs(h) < 9.4) return line;
      if (Math.abs(m) < 3 && Math.abs(h) < 8.6 && Math.floor(h / 3.2 + 10.5) !== Math.floor((h - 0.9) / 3.2 + 10.5)) return line;
      if (z < 3.6 && Math.hypot(h, z - 2.6) < 2) return teal;
      return z < 3 ? boneD : bone;
    });
    // 花冠
    const flower = (p, r, m) => {
      S.ell(p[0], p[1], p[2], r, r, r * 0.66, m[0]);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU;
        S.ell(p[0] + Math.cos(a) * r * 0.68, p[1] + Math.sin(a) * r * 0.68, p[2] + r * 0.3, r * 0.4, r * 0.4, r * 0.32, m[1]);
      }
      S.ell(p[0], p[1], p[2] + r * 0.55, r * 0.55, r * 0.55, r * 0.4, m[2]);
      S.pt(p[0], p[1], p[2] + r, gold[0], 2);
    };
    for (const [f, h, z, r, m] of [[4, 0, 43, 5.6, marigold], [0, -10, 41, 5.2, rose], [0, 10, 41, 5.2, rose], [-6, -15, 36, 5.2, marigold], [-6, 15, 36, 5.2, marigold], [-8, -7, 43, 4.8, marigold], [-8, 7, 43, 4.8, marigold], [-12, 0, 40, 4.8, rose]]) flower(W(f, h, z), r, m);
    for (const [f, h, z] of [[-2, -16, 38], [-2, 16, 38], [2, -6, 41], [2, 6, 41]]) { const p = W(f, h, z); S.ell(p[0], p[1], p[2], 2.6, 2.6, 1.3, leaf); }
    // 舞う花びら
    for (let i = 0; i < 6; i++) {
      const u = (t + i * 8) % 48;
      const h = [-23, 23, -20, 21, -24, 22][i] + 2 * Math.sin(u / 5 + i);
      const p = W([4, 0, 10, 8, -2, 6][i], h, 40 - u * 0.86);
      const flip = Math.floor(u / 4) % 2;
      const col = hex(i % 3 === 2 ? "#ee74a0" : "#ff9c32"), col2 = hex(i % 3 === 2 ? "#c8487e" : "#c4501a");
      S.fx(p[0], p[1], p[2], col, 0, 0, 2); S.fx(p[0], p[1], p[2], col, 1, flip ? 1 : 0, 2); S.fx(p[0], p[1], p[2], col2, flip ? 0 : 1, 1, 2);
    }
    if (t % 24 < 6) { const p = W(16, -11, 30); S.spark(p[0], p[1], p[2], t % 24 < 3 ? 2 : 1, hex("#6cc0f0")); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calavera_iso;
}
]);
