window.pixelBatch("5131-iso",[
function(){
const kente_robe_iso = (() => {
  // ケンテ織の礼装　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.82, OY = 63.51, K = 1.045;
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

  const gold = ramp("#f0b42c", 0.45), yellow = ramp("#ffe466", 0.4), red = ramp("#d02432"), green = ramp("#27884a"), black = flat("#251728");
  const skin = ramp("#a85f3c"), hair = ramp("#2e2a3e"), white = flat("#ffffff"), lip = flat("#6e2e1e");
  const bright = new Map([[gold, yellow], [yellow, ramp("#fff7bd", 0.3)], [red, ramp("#ff7a62", 0.4)], [green, ramp("#6cc74e", 0.45)]]);

  function weave(s, z, shine) {
    const band = Math.floor(s / 5), c = ((s % 5) + 5) % 5;
    if (c < 0.75) return black;
    const row = (((z + band * 4) % 12) + 12) % 12, kind = ((band % 3) + 3) % 3;
    let m;
    if (kind === 0) m = row < 4 ? (row > 1.5 && row < 2.8 ? yellow : red) : row < 8 ? ((Math.floor(c) + Math.floor(row)) % 2 ? gold : yellow) : green;
    else if (kind === 1) m = row < 6 ? (Math.abs(c - 2.8) + Math.abs(row - 3) < 3 ? red : gold) : (row > 8.4 && row < 10 ? yellow : gold);
    else m = row < 3 ? green : row < 6 ? (Math.floor(c) % 2 ? yellow : green) : row < 9 ? red : (Math.floor(c) % 2 ? black : gold);
    if (((band % 12) + 12) % 12 === shine && m !== black) m = bright.get(m) || m;
    return m;
  }

  function build(t, S) {
    const ph = t / 48 * TAU, shine = Math.floor(t / 4) % 12;
    // 裾（下ほど大きく揺れる）
    for (let i = 0; i < 6; i++) {
      const z0 = i * 4.4, sway = (5 - i) * 0.28, dx = Math.sin(ph * 2 + i * 0.7) * sway;
      const r0 = 13.6 - i * 1.15, r1 = r0 - 1.15;
      S.cyl(dx, -dx, z0, z0 + 4.6, r0, r1, gold, (x, y, z) => {
        const a = Math.atan2(y + dx, x - dx);
        const fold = Math.sin(a * 7 + z * 0.12) < -0.82;
        const m = weave(a * 13 + z * 0.35 + 60, z, shine);
        return fold && m !== black ? (m === yellow ? gold : m === gold ? ramp_dim : m) : m;
      });
    }
    // 胴（右肩だけ布が掛かる）
    S.ell(0, 0, 29, 7.4, 7.4, 9.5, skin, (x, y, z) => (z < 29.5 + (x - y) * 0.75 ? weave((x - y) * 0.7 + (z - 20) * 0.9 + 60, x + y + 40, shine) : skin));
    S.ell(6.2, -6.2, 33.5, 4.6, 4.6, 4.2, gold, (x, y, z) => weave((x + y) * 0.9 + 60, z * 1.3, shine));
    // 右腕（布の下から垂れる）と左腕（素肌）
    S.chain([[-6.5, 6.5, 33], [-9, 9, 25], [-8, 10, 18]], 2.6, 1.9, skin, 0.9);
    S.chain([[7, -7, 34], [9.5, -9.5, 28], [10, -10, 20]], 4.4, 3.4, gold, 1.1);
    for (let i = 0; i < 9; i++) {
      const z = 32 - i * 3, w = Math.sin(ph * 2 - i * 0.55) * i * 0.16;
      S.box(8.4 + i * 0.35 + w, -8.4 - i * 0.35 - w, z, 2.6, 2.6, 1.6, gold, (x, y, lz) => weave((x - y) * 1.1 + 60, lz, shine));
    }
    // 首・頭
    S.cyl(0, 0, 36, 41, 2.6, 2.4, skin);
    S.ell(0.4, 0.4, 45, 5.8, 5.8, 6.4, skin, (x, y, z) => {
      const h = (x - y) * 0.707, f = (x + y) * 0.707 - 0.56;
      if (z > 48.4 || f < -1.2 && z > 43) return hair;
      if (f > 3) {
        if (Math.abs(Math.abs(h) - 2.1) < 0.75 && Math.abs(z - 45.6) < 0.8) return black;
        if (Math.abs(h) < 1.6 && Math.abs(z - 42.2) < 0.6) return lip;
      }
      return skin;
    });
    S.ell(-0.6, -0.6, 50.4, 4.6, 4.6, 2.4, hair);
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 24) % 48;
      if (u % 12 < 4) {
        const p = [[13, 4, 8], [10, -5, 34], [3, 11, 16], [-5, 12, 4]][Math.floor(u / 12)];
        S.spark(p[0], p[1], p[2], u % 12 < 2 ? 2 : 1, hex("#fff7bd"));
      }
    }
  }
  const ramp_dim = ramp("#c98a1e", 0.45);

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kente_robe_iso;
},
function(){
const huipil_iso = (() => {
  // 刺繍の貫頭衣ウィピル　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57.24, K = 0.932;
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

  const cloth = ramp("#f6efe0", 0.34), fold = ramp("#dccdb4", 0.4), red = flat("#d02432"), blue = flat("#2850a0"), pink = flat("#c8487e"), gold = flat("#ffc63a");
  const green = flat("#359a45"), leaf = flat("#6cc74e"), dark = flat("#3a2c48"), wood = ramp("#a65a2a");
  const PETALS = [["#d02432", "#ff7a62"], ["#8a52c4", "#e2c4fa"], ["#c8487e", "#ffa6c0"], ["#2850a0", "#6cc0f0"], ["#f47a24", "#ffc46a"], ["#cf8d1e", "#ffe466"], ["#8e2a5a", "#ee74a0"]].map(p => p.map(flat));
  const FLOWERS = [[-9.5, 27.5, 0, 3.6], [-8, 17.5, 1, 3.8], [0, 22.5, 2, 5.2], [8, 17.5, 3, 3.8], [9.5, 27.5, 4, 3.6], [-9, 9.5, 5, 3], [1, 11.5, 6, 3.8]];

  function build(t, S) {
    const ph = t / 48 * TAU, bloom = Math.floor(t / 6) % 8;
    const front = (x, z, y) => {
      if (Math.abs(Math.abs(x) - 15) < 1.1) return Math.floor(z / 3) % 2 ? red : blue;
      if (z < 6.6 && z > 4.4) return Math.floor(x / 2 + 20) % 2 ? pink : gold;
      if (z <= 4.4 && z > 2.6) return Math.floor(x / 2 + 20) % 2 ? green : blue;
      // 襟ぐり
      const n = Math.hypot(x, (z - 37) * 1.15);
      if (n < 5) return dark;
      if (n < 7) return Math.floor(Math.atan2(z - 37, x) * 5 + 20) % 2 ? gold : red;
      if (n < 9.4) return red;
      for (const [fx, fz, i, r] of FLOWERS) {
        const on = bloom === i, dx = x - fx, dz = z - fz, d = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx) - (on ? 0.4 : 0);
        const R = (r + (on ? 0.9 : 0)) * (0.82 + 0.3 * Math.cos(a * 5));
        if (d < 1.3) return on ? flat_hi : gold;
        if (d < R) return d < 2.2 ? PETALS[i][0] : PETALS[i][on ? 1 : 0];
        if (Math.hypot((dx - r - 1) * 0.8, (dz + 2.4) * 1.4) < 1.8) return green;
      }
      return Math.floor((x + 40) / 7 + z * 0.02) % 2 === 0 && z < 17 && Math.floor(x + 40) % 7 < 1 ? fold : cloth;
    };
    S.ypr(-3, 3, [[-18, 2], [18, 2], [17, 38], [-17, 38]], cloth, (x, y, z, nx, ny) => (ny > 0.5 ? front(x, z, y) : nx > 0.5 ? (Math.floor(z / 3) % 2 ? red : cloth) : cloth));
    // 短い袖
    for (const s of [-1, 1]) {
      S.ypr(-2.4, 2.4, s > 0 ? [[17, 25], [22, 27], [21, 38], [17, 38]] : [[-22, 27], [-17, 25], [-17, 38], [-21, 38]], cloth, (x, y, z) => (z < 29 ? (Math.floor(x) % 2 ? red : blue) : cloth));
    }
    S.chain([[-26, 0, 38.6], [26, 0, 38.6]], 1.3, 1.3, wood, 0.8);
    for (const s of [-1, 1]) S.ell(s * 26.5, 0, 38.6, 2.2, 2.2, 2.2, wood);
    // 房飾り
    for (let i = 0; i < 8; i++) {
      const x = -15.75 + i * 4.5, s = Math.sin(ph * 2 - i * 0.7) * 1.6, m = [red, gold, green, blue, pink][i % 5];
      S.ln([x, 1.5, 2], [x + s * 0.5, 2.5, -1], m[2], 1);
      S.ell(x + s * 0.6, 2.6, -1.6, 1.3, 1.3, 1.3, m);
      S.box(x + s, 2.6, -4.6, 1.1, 1.1, 2.2, m);
    }
    if (bloom < 7) {
      const f = FLOWERS[bloom];
      S.spark(f[0] + f[3], 3.4, f[1] + f[3], t % 6 < 3 ? 2 : 1, hex("#ffc63a"));
    }
  }
  const flat_hi = flat("#fff7bd");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return huipil_iso;
},
function(){
const straw_mino_iso = (() => {
  // 藁の雨蓑　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.92, OY = 63.97, K = 0.841;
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

  const straw = [ramp("#cf8d1e"), ramp("#cf8440"), ramp("#e6b044"), ramp("#efc568"), ramp("#c99a30"), ramp("#a65a2a")];
  const binding = ramp("#8a4a24"), hat = ramp("#efc568", 0.42), rib = ramp("#cf8d1e"), hatIn = ramp("#a86a28");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const layer = (z0, z1, r0, r1, seed) => {
      const dx = Math.sin(ph * 3 + seed) * 0.8;
      S.cyl(dx, -dx, z0 - 3, z1, r0, r1, straw[0], (x, y, z) => {
        const a = Math.atan2(y + dx, x - dx);
        const u = (z1 - z) / (z1 - z0);
        const n = Math.floor((a + Math.sin(ph * 3 + seed + a * 3) * 0.03 * u + 4) * 12);
        if (z < z0 - [0, 2.6, 0.8, 3, 1.6, 0.2, 2.2][((n % 7) + 7) % 7]) return null;
        if (z > z1 - 1.6) return binding;
        return straw[((n * 5 + seed) % 6 + 6) % 6];
      });
    };
    layer(3, 17, 17, 11.5, 2);
    layer(13, 26, 14, 8.5, 1);
    layer(22, 34, 10.5, 4.5, 0);
    // 菅笠
    S.cyl(0, 0, 36.2, 37.4, 16.6, 17.2, hatIn);
    S.cyl(0, 0, 37.4, 47, 17.2, 1.2, hat, (x, y, z) => {
      const a = Math.floor((Math.atan2(y, x) + 4) * 7);
      if (z < 38.8) return rib;
      if (Math.abs(z - 42) < 0.7) return rib;
      return ((a % 3) + 3) % 3 === 0 ? rib : hat;
    });
    S.ell(0, 0, 47.4, 2.2, 2.2, 1.8, binding);
    // 雨粒
    const drops = [[-18, 6, 0], [-9, -9, 5], [3, -15, 9], [14, -12, 2], [17, 6, 11], [-3, 17, 13], [7, 7, 7], [-12, 16, 3]];
    drops.forEach(([x, y, o]) => {
      const u = (t + o) % 16, r = Math.hypot(x, y);
      const floor = r < 17 ? 47 - r * 0.58 : 4;
      const z = 58 - u * 4.4;
      if (z > floor) {
        S.fx(x, y, z, hex("#2f8fe0"), 0, 0, 2);
        S.fx(x, y, z + 1.3, hex("#6cc0f0"), 0, 0, 2);
        S.fx(x, y, z + 2.6, hex("#6cc0f0"), 0, 0, 2);
      } else {
        const k = Math.floor((floor - z) / 4.4);
        if (k < 3) for (const s of [-1, 1]) S.fx(x + s * (1 + k), y - s * (1 + k), floor + (k < 2 ? 1 + k : 1), hex("#2f8fe0"), 0, 0, 6);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return straw_mino_iso;
},
function(){
const pointe_shoes_iso = (() => {
  // トウシューズ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.05, OY = 57.01, K = 0.895;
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

  const satin = ramp("#ffa6c0", 0.42), satinD = ramp("#ee74a0", 0.45), tip = ramp("#e27ba2", 0.5);
  const inner = ramp("#7a2450", 0.45), insole = ramp("#eaa97c", 0.45), lining = ramp("#fff0f3", 0.25);

  function build(t, S) {
    const ph = t / 48 * TAU;
    const shoe = (dir) => {
      const x = -Math.cos(ph) * 8.5 * dir + Math.sin(ph) * 3 * dir, y = Math.cos(ph) * 8.5 * dir + Math.sin(ph) * 3 * dir;
      const z = dir * Math.sin(ph) * 2.2 + 2.4;
      const P = (u, h) => [x + u * 0.707 * dir, y - u * 0.707 * dir, z + h];
      // 長い履き口（中敷きが見える）を手前の面に描く
      const skin = m => (lx, ly, lz) => {
        const h = lz - z, s = ((lx - x) - (ly - y)) * 0.707 * dir, front = (lx - x) + (ly - y);
        if (front > 0) {
          const d = Math.hypot((s + 0.6 + (h - 25) * 0.06) / 2.9, (h - 25) / 11.5);
          if (d < 0.78) return s < -0.6 ? insole : inner;
          if (d < 1.08) return lining;
        }
        return h < 5 ? tip : m;
      };
      const spine = [[0, 3, 3.3], [0.4, 10, 4.5], [1, 19, 4.8], [0.4, 27, 4.6], [-1, 33, 4], [-1.8, 36, 2.8]];
      S.cyl(x, y, z, z + 3.4, 2.7, 3.3, tip);
      for (let i = 1; i < spine.length; i++) {
        const a = spine[i - 1], b = spine[i];
        for (let k = 0; k <= 5; k++) {
          const q = k / 5, p = P(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q), r = a[2] + (b[2] - a[2]) * q;
          S.ell(p[0], p[1], p[2], r, r, r * 1.15, satin, skin(i > 3 ? satinD : satin));
        }
      }
      // ほどけて螺旋を描くリボン
      for (const s of [0, 1]) {
        let prev = null;
        for (let k = 0; k <= 30; k++) {
          const u = k / 30, a = u * Math.PI * 2.5 - ph * 2 * dir + s * Math.PI + (dir > 0 ? 0 : 1.6);
          const r = 5.2 + u * 5.6;
          const p = [x + Math.cos(a) * r, y + Math.sin(a) * r, z + (s ? 18 : 23) - u * (s ? 17 : 19)];
          if (prev) S.ln(prev, p, hex(Math.cos(a - 0.8) > 0.3 ? "#ffd8e0" : Math.cos(a - 0.8) > -0.4 ? "#ee74a0" : "#c8487e"), 1, true);
          prev = p;
        }
      }
    };
    shoe(1);
    shoe(-1);
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 16) % 48;
      if (u < 8) {
        const p = [[-18, 18, 30], [18, -18, 20], [6, 6, 44]][i];
        S.spark(p[0], p[1], p[2], u < 2 || u > 5 ? 1 : 2, hex("#ee74a0"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pointe_shoes_iso;
},
function(){
const caipirinha_iso = (() => {
  // ライムのカイピリーニャ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.92, OY = 60.61, K = 0.918;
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

  const wall = ramp("#cfeeff", 0.3), base = ramp("#9ed4f4", 0.45), juice = ramp("#b4e86a", 0.4), juiceD = ramp("#6cc74e", 0.45);
  const ice = ramp("#d8f4ff", 0.35), rind = ramp("#2f8c3c"), pith = ramp("#fff7bd", 0.35), pulp = ramp("#b4e86a", 0.35), seg = ramp("#8fd04a", 0.4);
  const wood = ramp("#cf8440"), woodD = ramp("#a65a2a");

  function build(t, S) {
    const u = t % 16;
    const down = u < 4 ? u * 2 : u < 8 ? 8 : u < 12 ? 8 - (u - 7) * 2 : 0;
    const crush = u >= 3 && u < 9;
    // くし切りライム：切り口は放射状
    const wedge = (x, y, z, r, a, tilt) => {
      S.xf(Rz(a), [x, y, z]);
      const pts = [];
      for (let i = 0; i <= 8; i++) { const q = Math.PI + i / 8 * Math.PI; pts.push([x + Math.cos(q) * r, z - Math.sin(q) * r * (tilt || 1)]); }
      S.ypr(y - 2, y + 2, pts.reverse(), rind, (lx, ly, lz, nx, ny) => {
        if (Math.abs(ny) < 0.5) return rind;
        const d = Math.hypot(lx - x, (lz - z) / (tilt || 1));
        if (d > r - 1.4) return rind;
        if (d > r - 2.6 || d < 1.4) return pith;
        return Math.floor(Math.atan2(lz - z, lx - x) * 3 + 20) % 2 ? pulp : seg;
      });
      S.xf(null);
    };
    S.cyl(0, 0, 0, 5, 14.6, 15.6, base);
    S.glass(0, 0, 5, 29, 15.6, 17.6, wall, hex("#3a86d8"), hex("#ffffff"));
    S.cyl(0, 0, 5, 17, 14.6, 15.8, juice, (x, y, z, nx, ny, nz) => (nz > 0.5 ? juice : (Math.floor(x * 3 + y * 2 + z * 5 + 300) % 23 < 3 ? juiceD : z < 9 ? juiceD : juice)));
    const cube = (x, y, z, a, s) => { S.xf(Rz(a), [x, y, z]); S.box(x, y, z, s, s, s, ice); S.xf(null); };
    const dy = crush ? 1 : 0;
    cube(-9, 2, 16.5 - dy, 0.5, 3.4);
    cube(2, -9, 17, 0.9, 3.2);
    cube(3, 7, 16 + dy * 0.6, 0.2, 3.6);
    cube(-6, -7, 18, 1.2, 3);
    wedge(-5, 7, 19 - (crush ? 2 : 0), 7, 0.5, 1);
    wedge(9, -4, 19 + (crush ? 1 : 0), 6.5, -0.9, 1);
    // すりこぎ
    const lift = 8 - down;
    S.chain([[1, 0, 18 + lift], [3.5, -2.5, 25 + lift]], 4.4, 3.8, woodD, 0.9);
    S.chain([[3.5, -2.5, 25 + lift], [10, -9, 43 + lift]], 2.6, 2.8, wood, 0.9);
    S.ell(10.6, -9.6, 44 + lift, 3.6, 3.6, 3.4, wood);
    // 縁に差したライム
    wedge(-11.5, 11.5, 29, 7.5, -0.785, 1);
    if (u >= 4 && u < 14) {
      const k = u - 4;
      for (const [vx, vy, x0, y0] of [[-2.2, 0.6, -6, 2], [-1, -2, 0, -6], [0.8, 2.2, 0, 6], [1.8, 0.2, 7, 2], [-1.6, 1.8, -5, 5], [1.4, -1.6, 5, -5]]) {
        const x = x0 + vx * k, y = y0 + vy * k, z = 27 + 3.6 * k - 0.45 * k * k;
        if (z > 25) {
          S.fx(x, y, z, hex("#6cc74e"), 0, 0, 30); S.fx(x, y, z, hex("#2f8c3c"), 0, 1, 30);
          S.fx(x, y, z, hex("#b4e86a"), 1, 0, 30); S.fx(x, y, z, hex("#2f8c3c"), 1, 1, 30);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return caipirinha_iso;
},
function(){
const moscow_mule_iso = (() => {
  // 銅マグのモスコミュール　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33.41, OY = 63.01, K = 1.098;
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

  const copper = ramp("#e08250", 0.55), copperHi = ramp("#f8b080", 0.45), copperD = ramp("#a34b2a"), drink = ramp("#f0d488", 0.4);
  const ice = ramp("#d8f4ff", 0.35), rind = ramp("#359a45"), pith = ramp("#fff7bd", 0.3), pulp = ramp("#b4e86a", 0.35), mint = ramp("#47b04a");

  function build(t, S) {
    const bob = t % 24 < 12 ? 0 : 0.8;
    const oct = r => { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
    // 持ち手
    const h = 0.707;
    S.chain([[13 * h, -13 * h, 26], [21 * h, -21 * h, 26], [23 * h, -23 * h, 19], [21 * h, -21 * h, 11], [13 * h, -13 * h, 8]], 2.4, 2.4, copperHi, 1);
    S.vpr(0, 3, oct(13.6), copperD);
    S.vpr(3, 31, oct(15.4), copper, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        return d > 12.6 ? copperHi : d > 11.6 ? copperD : drink;
      }
      if (z > 28.6) return copperHi;
      const a = Math.floor((Math.atan2(y, x) + 4) * 9), b = Math.floor((z + (a % 2) * 3) / 6);
      return (a * 7 + b * 5) % 11 < 2 ? copperHi : copper;
    });
    const cube = (x, y, z, a) => { S.xf(Rz(a), [x, y, z]); S.box(x, y, z, 3.6, 3.6, 3.2, ice); S.xf(null); };
    cube(-4, 2, 32 + bob, 0.4);
    cube(4, -4, 32 - bob + 0.8, 1.1);
    cube(3, 6, 31.4 + bob * 0.5, 0.8);
    // ライムの輪切り
    S.xf(Ry(Math.PI / 2), [-6, 9, 35]);
    S.cyl(-6, 9, 33.8, 36.2, 8, 8, rind, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) < 0.5) return rind;
      const d = Math.hypot(x + 6, y - 9), a = Math.atan2(y - 9, x + 6);
      return d > 6.8 ? rind : d > 5.6 || d < 1.2 || Math.abs(((a + 6.3) % 1.047) - 0.52) > 0.4 ? pith : pulp;
    });
    S.xf(null);
    for (const [x, y, z, a, b] of [[-9, -3, 35, 2, 4.4], [-8, -7, 37, 4.4, 2.2], [-11, 1, 33, 2.6, 2.6]]) S.ell(x, y, z, a, b, 1.8, mint);
    // 結露の水滴
    for (const [a, z, o] of [[1.75, 26, 0], [1.2, 22, 17], [0.55, 27, 31], [2.15, 14, 40], [0.1, 17, 9]]) {
      const u = (t + o) % 48;
      const fall = u < 16 ? 0 : Math.pow((u - 16) / 32, 1.6) * (z - 5);
      const x = Math.cos(a) * 15.4, y = Math.sin(a) * 15.4;
      S.pt(x, y, z - fall, hex("#ffffff"), 3);
      S.pt(x, y, z - fall - 1.2, hex("#bdeaff"), 3);
      if (u > 17) for (let k = 2; k < Math.min(fall, 8); k += 1.6) S.pt(x, y, z - fall + k, hex("#ffc994"), 3);
    }
    // 炭酸の泡
    for (const [a, r, o] of [[3.9, 10, 0], [4.8, 9, 7], [2.4, 11, 3], [0.6, 9, 12], [5.6, 12, 9], [1.6, 11, 5]]) {
      const u = (t + o) % 16, x = Math.cos(a) * r, y = Math.sin(a) * r, z = 34 + u * 0.7;
      const c = hex("#3a86d8"), w = hex("#ffffff");
      if (u < 9) {
        S.fx(x, y, z, w, 0, 0, 40);
        if (u > 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.fx(x, y, z, c, dx, dy, 40);
      } else if (u < 12) {
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) S.fx(x, y, z, c, dx, dy, 40);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return moscow_mule_iso;
},
function(){
const cendol_iso = (() => {
  // 緑麺のチェンドル　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 66.24, K = 0.972;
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

  const wall = ramp("#cfeeff", 0.3), base = ramp("#9ed4f4", 0.45), milk = ramp("#fbf6e8", 0.32), syrup = ramp("#763a20"), syrupL = ramp("#a65a2a"), caramel = ramp("#cf8440"), latte = ramp("#efd0a0", 0.35);
  const noodle = ramp("#8fd84e", 0.4), noodleD = ramp("#2f8c3c"), ice = ramp("#d8f4ff", 0.35), steel = ramp("#bcc6d8", 0.5);

  function build(t, S) {
    const ph = t / 48 * TAU;
    S.cyl(0, 0, 0, 2, 11, 10, base);
    S.cyl(0, 0, 2, 7, 3.4, 4, base);
    S.glass(0, 0, 7, 45, 9.6, 15.4, wall, hex("#3a86d8"), hex("#ffffff"));
    S.cyl(0, 0, 7.5, 40, 9, 13.8, milk, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      if (nz > 0.5) {
        const s = Math.sin(a * 2 + r * 0.7 - ph * 3);
        return r > 2 && s > 0.72 ? (r < 8 ? syrupL : caramel) : s > 0.45 && r > 2 ? latte : milk;
      }
      const sw = Math.sin(a * 2 + z * 0.45 - ph * 3);
      if (z < 16 + 2.4 * Math.sin(a * 4 + ph * 2)) return z < 12 ? syrup : sw > 0.3 ? syrupL : syrup;
      for (let i = 0; i < 5; i++) {
        const h = 20 + i * 4 + Math.sin(a * 6 + i * 2 - ph * 2) * 1.6;
        if (Math.abs(z - h) < 1.15 && Math.sin(a * 2 + i * 2.3) > -0.55) return z > h ? noodle : noodleD;
      }
      if (sw > 0.86 && z < 30) return latte;
      return milk;
    });
    const cube = (x, y, z, a) => { S.xf(Rz(a), [x, y, z]); S.box(x, y, z, 3.4, 3.4, 3, ice); S.xf(null); };
    cube(-5, 3, 41 + Math.sin(ph * 2), 0.4);
    cube(1, -7, 41 + Math.sin(ph * 2 + 2), 1.1);
    cube(3, 6, 40.6 + Math.sin(ph * 2 + 4), 0.8);
    for (const [x, y, a] of [[-6, -4, 0.3], [6, -1, 2], [-1, 8, 1]]) S.chain([[x, y, 40.6], [x + Math.cos(a) * 4, y + Math.sin(a) * 4, 40.6]], 1.2, 1.2, noodle, 0.8);
    // 匙（円を描いて混ぜる）
    const sx = Math.cos(ph * 2) * 5, sy = Math.sin(ph * 2) * 5;
    S.ell(sx, sy, 40, 3.6, 3.6, 2, steel);
    S.chain([[sx, sy, 41], [sx * 0.5 + 7, sy * 0.5 - 7, 56]], 1.2, 1.3, steel, 0.7);
    S.ell(sx * 0.5 + 7.6, sy * 0.5 - 7.6, 57.4, 2.4, 2.4, 2.4, steel);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48, a = [2.2, 0.2, 0.9, 1.7][i], z = 38 - u * 0.55;
      if (z > 17) {
        const r = 9.6 + (z - 7) / 38 * 5.8 + 0.4;
        S.pt(Math.cos(a) * r, Math.sin(a) * r, z, hex("#ffffff"), 5);
        S.pt(Math.cos(a) * r, Math.sin(a) * r, z - 1.2, hex("#6cc0f0"), 5);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cendol_iso;
},
function(){
const siphon_coffee_iso = (() => {
  // サイフォンで淹れる珈琲　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61.52, K = 0.755;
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

  const wood = ramp("#cf8440"), woodD = ramp("#763a20"), steel = ramp("#8a95ad"), steelL = ramp("#bcc6d8", 0.5), dark = ramp("#3a3f55");
  const coffee = ramp("#b0561e", 0.5), amber = ramp("#e8842c", 0.45), water = ramp("#6cc0f0", 0.4), glassR = ramp("#d8f2ff", 0.3), foam = ramp("#ffc46a", 0.35);

  function build(t, S) {
    const up = t < 16 ? t / 15 : t < 32 ? 1 : 1 - (t - 32) / 15;
    const isCoffee = t >= 16;
    const amberLow = t >= 32 || t < 3;
    S.box(0, 0, 1.8, 18, 18, 1.8, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor(y * 0.5 + 40) % 5 === 0 ? woodD : wood) : woodD));
    // 支柱と腕（奥）
    S.box(-14, 5, 27, 1.8, 1.8, 24, steel);
    S.chain([[-14, 5, 38], [-4, 1.4, 38]], 1.6, 1.6, dark, 0.7);
    S.ell(-14, 5, 52, 2.8, 2.8, 2.4, dark);
    // アルコールランプと青い火
    S.cyl(0, 0, 3.6, 7.4, 6.4, 4.6, steelL);
    S.cyl(0, 0, 7.4, 9, 2, 2, dark);
    const fh = (t < 32 ? 3.6 : 2) + (t % 4 < 2 ? 0.6 : 0);
    const sway = [0, 0.7, 0, -0.7][Math.floor(t / 2) % 4];
    S.ell(0, 0, 9.6, 3.4, 3.4, 1.6, [hex("#2850a0"), hex("#3a86d8"), hex("#3a86d8"), hex("#6cc0f0"), hex("#bdeaff")]);
    S.ell(sway * 0.5, -sway * 0.5, 9 + fh * 0.6, 1.9, 1.9, fh, [hex("#3a86d8"), hex("#6cc0f0"), hex("#6cc0f0"), hex("#bdeaff"), hex("#ffffff")]);
    // 下の丸底フラスコ
    const low = 29 - up * 14;
    S.ell(0, 0, 23, 11.5, 11.5, 11, glassR, (x, y, z) => {
      if (z > low) return glassR;
      const m = amberLow ? amber : water;
      return z > low - 1.1 ? (amberLow ? foam : glassR) : m;
    });
    S.cyl(0, 0, 33.4, 40.6, 3.8, 3.8, dark);
    // 上の円筒
    const h = up * 12;
    S.cyl(0, 0, 40.6, 58, 8.6, 9.6, glassR, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return steelL;
      const front = x + y;
      if (front > 0 && Math.abs(x - y) < 2.2) { // 吸い上げる管
        if ((t < 16 || t >= 32) && ((z + (t < 16 ? -t : t) * 2 + 96) % 5) < 2.6) return t >= 32 ? amber : water;
        return Math.abs(x - y) > 1.3 ? steelL : glassR;
      }
      if (z < 41.6 + h) {
        const surf = z > 40.4 + h;
        if (t >= 22) return surf ? foam : coffee;
        if (isCoffee) return surf ? foam : (Math.floor(x + y + z + t) % 9 < 3 ? coffee : amber);
        return surf ? glassR : water;
      }
      return glassR;
    });
    S.cyl(0, 0, 58, 59.2, 10.2, 10.2, steelL, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 8.4 ? glassR : steelL));
    // ガラスのつや
    for (const [z0, z1] of [[44, 56]]) S.ln([-2.6, 9.3, z0], [-2.8, 9.8, z1], hex("#ffffff"), 4);
    for (let i = 0; i < 9; i++) { const a = 1.95 + i * 0.03, z = 18 + i * 1.2; S.pt(Math.cos(a) * 11.4, Math.sin(a) * 11.4, z, hex("#ffffff"), 5); }
    if (t >= 12 && t < 32) {
      for (let i = 0; i < 6; i++) {
        const z = 42 + ((t * 2 + i * 5) % 12);
        if (z < 41 + h) { const a = 0.2 + (i * 5) % 12 * 0.1; S.pt(Math.cos(a) * 9.4, Math.sin(a) * 9.4, z, hex("#fff7bd"), 4); }
      }
    }
    if (t >= 16) {
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 8) % 16;
        const s = -10 + i * 16 + Math.sin(u / 2) * 2;
        for (let k = 0; k < 3; k++) S.pt(s + k * 0.6, -s - k * 0.6, 62 + u * 0.7 + k * 1.1, hex(u < 8 ? "#ecdcc4" : "#fbf2e2"), 2);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return siphon_coffee_iso;
},
function(){
const steppe_ger_view_iso = (() => {
  // 草原と白い天幕の朝　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52.66, K = 0.767;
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

  const skyT = flat("#3a86d8"), skyM = flat("#6cc0f0"), skyL = flat("#bdeaff"), hill = flat("#2f8c6c");
  const grass = ramp("#6cc74e", 0.4), grassL = ramp("#a8e462", 0.35), grassD = ramp("#44a043"), soil = ramp("#8a5234");
  const felt = ramp("#f6f0e0", 0.34), roof = ramp("#fdfaf0", 0.34), seam = ramp("#c9bba2", 0.35), band = ramp("#d02432"), gold = flat("#ffc63a"), door = ramp("#c4501a");
  const bay = ramp("#8a4a2a"), chestnut = ramp("#c9763a"), mane = flat("#3a1c14"), cloud = ramp("#f4f8ff", 0.22), sun = flat("#ffe466");

  function build(t, S) {
    const ph = t / 48 * TAU;
    // 奥の空と遠い丘（立方体の角のように二面）
    const sky = (s, z) => (z < 13 + 3.5 * Math.sin(s * 0.19) + 1.5 * Math.sin(s * 0.45) ? hill : z > 30 ? skyT : z > 20 ? skyM : skyL);
    S.box(-21, 0, 20, 1, 20, 20, skyM, (x, y, z, nx) => (nx > 0.5 ? sky(y, z) : skyT));
    S.box(1, -21, 20, 21, 1, 20, skyM, (x, y, z, nx, ny) => (ny > 0.5 ? sky(x + 40, z) : skyT));
    S.box(0, 0, -3, 22, 22, 3, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.2 ? grassD : soil;
      const w = Math.sin((x - y) * 0.32 + (x + y) * 0.5 - ph * 3);
      return w > 0.8 ? grassL : w < -0.88 ? grassD : grass;
    });
    // ゲル
    const gx = -6, gy = -6;
    S.cyl(gx, gy, 0, 10, 11, 11, felt, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y - gy, x - gx);
      if (Math.abs(a - 0.95) < 0.3 && z < 8) return Math.abs(a - 0.95) < 0.04 || Math.abs(a - 0.95) > 0.24 || z > 7 ? gold : door;
      if (z > 7.4 && z < 9.2) return Math.floor(a * 7 + 30) % 2 ? band : gold;
      return Math.abs(z - 3) < 0.55 ? seam : felt;
    });
    S.cyl(gx, gy, 10, 18, 12.2, 2.4, roof, (x, y) => (Math.floor((Math.atan2(y - gy, x - gx) + 4) * 8) % 3 === 0 ? seam : roof));
    S.cyl(gx, gy, 18, 20, 2.6, 2.4, door);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, k = Math.min(1, Math.sin(u * Math.PI) * 2);
      const r = (1 + u * 1.8) * k;
      if (r > 0.6) S.ell(gx + u * 6, gy - u * 4, 22 + u * 14, r, r, r * 0.8, seam);
    }
    // 馬の群れ
    const horse = (x, y, graze, c) => {
      S.ell(x, y, 6.4, 4, 2.5, 2.7, c);
      for (const [dx, dy] of [[-2.6, -1.4], [-2.6, 1.4], [2.6, -1.4], [2.6, 1.4]]) S.box(x + dx, y + dy, 2.4, 0.65, 0.65, 2.4, c);
      const h = graze ? [x + 6.8, y, 3] : [x + 5.6, y, 11.4];
      S.chain([[x + 2.8, y, 7], h], 1.5, 1.2, c, 0.6);
      S.ell(h[0] + 1.2, h[1], h[2] - 0.4, 2, 1.3, 1.4, c);
      S.ln([x + 2.6, y, 9.4], [h[0], h[1], h[2] + 1.6], mane[0], 1.5);
      S.chain([[x - 3.6, y, 7.6], [x - 6, y + Math.sin(ph * 4 + x) * 0.9, 3.4]], 1, 0.8, [mane[0], mane[0], mane[0], mane[0], mane[0]], 0.6);
    };
    horse(10, -5, t % 48 < 24, bay);
    horse(1, 12, t % 48 >= 16 && t % 48 < 40, chestnut);
    for (const [x, y, c] of [[14, 6, "#ffe466"], [-14, 12, "#ffffff"], [9, 17, "#ffa6c0"], [-6, 17, "#ffe466"], [18, -13, "#ffffff"]]) {
      const s = Math.round(Math.sin(ph * 3 + x));
      S.ln([x, y, 0.5], [x + s * 0.6, y - s * 0.6, 3], hex("#1f6b3c"), 1);
      S.pt(x + s * 0.6, y - s * 0.6, 3.4, hex(c), 2);
    }
    // 流れる雲（画面の左から右へ）
    for (const [o, z, d] of [[0, 36, -14], [0.5, 29, -11]]) {
      const u = (t / 48 + o) % 1, k = Math.min(1, Math.sin(u * Math.PI) * 2.6);
      const s = -15 + u * 30, x = d + s * 0.8, y = d - s * 0.8;
      if (k > 0.25) for (const [a, h, r] of [[0, 0, 3.6], [-3.6, -1, 2.6], [3.8, -0.8, 2.8]]) S.ell(x + a * 0.7 * k, y - a * 0.7 * k, z + h, r * k, r * k, r * k * 0.75, cloud);
    }
    S.cyl(9, -19.6, 32, 32.2, 0.1, 0.1, sun);
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) if (dx * dx + dz * dz <= 10) S.pt(9 + dx, -19.8, 32 + dz, sun[0], 1);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return steppe_ger_view_iso;
},
function(){
const sky_whale_night_iso = (() => {
  // 夜空を泳ぐ大鯨　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.22, OY = 56.69, K = 0.71;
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

  const nightA = flat("#17121f"), nightB = flat("#1c2a5e"), nightC = flat("#3a1f5c"), ground = ramp("#2e2a3e");
  const houses = [ramp("#5d6680"), ramp("#6b5a80"), ramp("#46608c")], roofs = [ramp("#8e2a5a"), ramp("#2850a0"), ramp("#763a20")];
  const lit = flat("#ffc63a"), litHi = flat("#ffe466"), unlit = flat("#3a3f55");
  const top = ramp("#6cc0f0", 0.45), mid = ramp("#3a86d8", 0.5), deep = ramp("#2850a0"), belly = ramp("#bdeaff", 0.4), groove = ramp("#6cc0f0"), eye = flat("#17121f"), blush = flat("#ee74a0");

  function build(t, S) {
    const ph = t / 48 * TAU;
    const sky = z => (z > 36 ? nightA : z > 19 ? nightB : nightC);
    S.box(-21, 0, 26, 1, 20, 26, nightB, (x, y, z) => sky(z + Math.sin(y * 0.2) * 3));
    S.box(1, -21, 26, 21, 1, 26, nightB, (x, y, z) => sky(z + Math.sin(x * 0.2 + 2) * 3));
    for (let i = 0; i < 24; i++) {
      const s = -18 + (i * 23) % 37, z = 14 + (i * 17) % 36, tw = (t + i * 7) % 24;
      const c = hex(tw < 6 ? "#ffffff" : tw < 14 ? "#bdeaff" : "#8a95ad");
      const p = i % 2 ? [-19.8, s, z] : [s, -19.8, z];
      S.pt(p[0], p[1], p[2], c, 1);
      if (tw < 3 && i % 3 === 0) S.spark(p[0], p[1], p[2], 1, hex("#6cc0f0"));
    }
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (a * a + b * b <= 18 && (a - 2) * (a - 2) + (b - 1) * (b - 1) > 13) S.pt(9 + a, -19.8, 42 + b, hex("#ffe466"), 2);
    // 町の灯
    S.box(0, 0, -2, 22, 22, 2, ground);
    [[-15, -13, 9, 0], [-5, -15, 6, 1], [6, -14, 8, 2], [16, -13, 5, 0], [-15, -2, 6, 2], [-15, 10, 8, 1], [-4, -2, 4, 0], [-2, 12, 5, 2], [10, 5, 4, 1], [16, 15, 5, 2], [-14, 18, 4, 0]].forEach(([x, y, h, k], i) => {
      S.box(x, y, h / 2, 3.4, 3.4, h / 2, houses[k], (lx, ly, z, nx, ny, nz) => {
        if (nz > 0.5) return houses[k];
        const s = nx > 0.5 ? ly - y : lx - x;
        if (z > 1.2 && Math.abs(Math.abs(s) - 1.5) < 0.9 && z % 3.4 > 1.4) return (t + i * 11 + (s > 0 ? 17 : 0) + (nx > 0.5 ? 5 : 0)) % 48 < 40 ? (z % 3.4 > 2.4 ? litHi : lit) : unlit;
        return houses[k];
      });
      S.pyr(x, y, h, h + 3.6, 4, 4, 0.3, 0.3, roofs[(k + i) % 3]);
    });
    // 鯨：体の前後は画面の左右（左が頭）
    const bob = Math.sin(ph) * 1.6, flap = Math.sin(ph * 2);
    const W = (u, v, z) => [6 - u * 0.707 + v * 0.707, 6 + u * 0.707 + v * 0.707, 26 + z + bob];
    S.xf(Rz(Math.PI * 0.75), W(0, 0, 0));
    const c = W(0, 0, 0);
    S.ell(c[0], c[1], c[2], 16, 9.6, 9.6, mid, (x, y, z) => {
      const lx = x - c[0], ly = y - c[1], lz = z - c[2];
      if (lz < -2.6) return Math.floor((ly + 40) / 2.4) % 2 ? belly : groove;
      if (Math.hypot(lx - 10.4, lz - 0.6) < 1.7) return lx > 10.8 && lz > 1.2 ? belly : eye;
      if (Math.hypot(lx - 7, lz + 1.4) < 1.5) return blush;
      return lz > 4.6 ? top : mid;
    });
    S.xf(null);
    const pts = [W(-11, 0, 0), W(-17, 0, flap * 1.6), W(-22, 0, flap * 4.5)];
    S.chain(pts, 5.6, 2, mid, 0.9);
    const tail = pts[2];
    for (const s of [-1, 1]) S.chain([tail, [tail[0] + s * 3.6 + 2.2, tail[1] + s * 3.6 - 2.2, tail[2] + 4 + flap]], 2.4, 1, s < 0 ? top : mid, 0.6);
    const f = Math.sin(ph * 2 - 1) * 2.6;
    S.chain([W(2, 8, -3), W(-4, 13, -7 + f)], 3, 1.4, deep, 0.7);
    // 潮吹き
    if (t < 12) for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      const p = W(7 + s * (1 + k * 1.3), 0, 10 + (t % 4) * 0.8 + k * 2.4 - (k === 2 ? 1 : 0));
      S.fx(p[0], p[1], p[2], hex(s < 0 ? "#a8f4ee" : "#bdeaff"), 0, 0, 30);
    }
    // 光の粒の尾
    for (let i = 0; i < 9; i++) {
      const u = (t + i * 16 / 3) % 24;
      const p = W(-14 - u * 0.8 - (i % 3), (i % 3) * 3, -5 + Math.sin(u * 0.4 + i) * 3 + (i % 3) * 3);
      const col2 = hex(u < 8 ? "#ffffff" : u < 16 ? "#a8f4ee" : "#6cc0f0");
      S.fx(p[0], p[1], p[2], col2, 0, 0, 20);
      if (u < 8) { S.fx(p[0], p[1], p[2], hex("#a8f4ee"), 1, 0, 20); S.fx(p[0], p[1], p[2], hex("#a8f4ee"), 0, 1, 20); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sky_whale_night_iso;
}
]);
