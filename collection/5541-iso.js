window.pixelBatch("5541-iso",[
function(){
const fufu_soup_iso = (() => {
  // もちもちフフと辛味スープ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.935, FX = 2.6, FY = 4.3, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 54; K = 0.96;
  const pot = ramp("#9c4c26", 0.55), potDk = ramp("#74341c", 0.5), potLt = ramp("#e8985a", 0.35), inner = ramp("#4a2014", 0.4);
  const soup = ramp("#c23a18", 0.4), soupHi = ramp("#e8601e", 0.3), soupGlow = flat("#ff9436"), fufu = ramp("#fbf3da", 0.38);
  const skin = ramp("#b06a44", 0.5), skin2 = ramp("#d08c60", 0.45), green = flat("#3f8a3a"), steam = C("#eef2fa"), steamSh = C("#c8d4e8");
  function build(t, S) {
    const ph = t * TAU / N, bob = Math.sin(ph * 2) * 0.8;
    S.cyl(0, 0, -6, -3, 14, 15, potDk);
    S.cyl(0, 0, -3, 6, 16, 25, pot);
    S.cyl(0, 0, 6, 13, 25, 25.5, pot, (x, y, z) => {
      const a = Math.atan2(y, x) * 25.5;
      const k = ((a % 8) + 8) % 8;
      if (Math.abs(z - (8 + Math.abs(k - 4))) < 0.8) return potLt;
      if (Math.abs(z - 7) < 0.7) return potDk;
      return pot;
    });
    S.cyl(0, 0, 13, 14.2, 26.6, 26.6, potLt, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz < 0.5) return potLt;
      if (d > 23.5) return potLt;
      if (d > 22) return inner;
      const w = Math.sin(x * 0.45 + ph * 2) + Math.sin(y * 0.5 - ph);
      return w > 1.2 ? soupGlow : w > 0.3 ? soupHi : soup;
    });
    S.ell(-8, 3, 16 + bob, 11, 11, 8.5, fufu);
    S.ell(8, -8, 15 - bob, 8.5, 8.5, 6.5, fufu);
    for (const [x, y] of [[13, 7], [17, -1], [-4, 18], [5, 14], [-17, -8]]) S.box(x - 1, x + 1, y - 1, y + 1, 14, 15.2, green);
    const k = t % 48;
    const dip = k < 12 ? 0 : k < 22 ? (k - 12) / 10 : k < 30 ? 1 : k < 40 ? 1 - (k - 30) / 10 : 0;
    const hx = 7 - dip, hy = 9, hz = 36 - dip * 20;
    S.ell(hx, hy, hz, 4, 4, 3.4, fufu, (x, y, z) => ((dip > 0.95 || (k >= 30 && k < 40)) && z < hz - 1 ? soupHi : fufu));
    S.chain([[hx + 4, hy - 5, hz + 7], [hx + 1, hy - 3, hz + 2]], 2, 1.7, skin2);
    S.chain([[hx + 6, hy - 2, hz + 6], [hx + 3, hy + 1, hz + 1]], 2, 1.7, skin);
    S.ell(hx + 6.5, hy - 5.5, hz + 8, 3.8, 3.8, 3.4, skin2);
    S.rod([hx + 7, hy - 7, hz + 9], [hx + 14, hy - 18, hz + 15], 3.2, 3.8, skin);
    if (dip > 0.9) {
      for (const s of [-1, 1]) {
        const q = t % 6;
        S.line([hx + s * (5 + q * 0.7), hy - s * (5 + q * 0.7), 15], [hx + s * (7 + q * 0.7), hy - s * (7 + q * 0.7), 16], C("#ff9436"), 30);
      }
    }
    for (const [x, off] of [[15, 0], [28, 16], [41, 32]]) {
      const q = ((t + off) % 48) / 48, L = 4 + Math.sin(q * Math.PI) * 9;
      for (let i = 0; i < L; i++) {
        const y = Math.round(28 - q * 14 - i), sx = Math.round(x + Math.sin(y * 0.4 + ph * 2) * 2.4);
        if (y > 3) { S.dot(sx, y, i < L * 0.6 ? steam : steamSh); if (i > 1 && i < L * 0.6) S.dot(sx + 1, y, steamSh); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fufu_soup_iso;
},
function(){
const knife_sharpener_electric_iso = (() => {
  // 電動の包丁研ぎ器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.984, FX = 2.421, FY = 1.526, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 39; OY = 52;
  const body = ramp("#586488", 0.5), lid = ramp("#8894b4", 0.4), dark = ramp("#22283c", 0.3), foot = flat("#22283c");
  const steel = ramp("#dce4f0", 0.45), spine = ramp("#b4bed0", 0.45), edgeW = flat("#ffffff"), grip = ramp("#3a4462", 0.4), rivet = flat("#dce4f0");
  const stone = ramp("#b8a894", 0.4), stoneDk = flat("#8a7a6a"), ring = ramp("#b4bed0", 0.4), hub = ramp("#dce4f0", 0.3), blue = flat("#3a86e0"), white = flat("#ffffff");
  const green = flat("#3fe070"), dim = flat("#3a4462"), red = ramp("#c4222f", 0.4);
  function build(t, S) {
    const ph = t * TAU / N, slide = Math.sin(ph * 2), bx = slide * 8;
    for (const x of [-21, 15]) for (const y of [-9, 6]) S.box(x, x + 6, y, y + 3, -3, 0, foot);
    S.box(-23, 23, -11, 11, 0, 20, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.abs(y - 3) < 1.4 || Math.abs(y + 5) < 1.4) && x > -18 && x < 18 ? dark : lid;
      if (ny > 0.5) {
        // 正面の窓で回る砥石
        const u = x + 9, v = z - 10, d = Math.hypot(u, v);
        if (d < 8.6) {
          if (d > 6.8) return ring;
          if (d > 5.6) return dark;
          if (d < 1.8) return hub;
          const a = Math.atan2(v, u) + ph * 6 * (slide > -0.25 ? 1 : -1);
          return d > 2 && Math.cos(a * 4) > 0.72 ? stoneDk : stone;
        }
        if (x > 4 && x < 18 && z > 11 && z < 17) return x > 5 && x < 17 && z > 12 && z < 16 ? (x < 6 + (t % 24) / 2.4 && z > 13 && z < 15 ? white : blue) : dark;
        if (Math.hypot(x - 7, z - 6) < 2.2) return t % 16 < 10 ? green : dim;
        if (Math.hypot(x - 15, z - 6) < 2.2) return red;
        if (z < 3) return dark;
      }
      return body;
    });
    // 包丁（溝を前後にすべる）
    const y0 = 1.8, y1 = 4.2;
    S.ypr(y0, y1, [[bx - 24, 21], [bx - 17, 32], [bx + 10, 32], [bx + 10, 19], [bx - 16, 19]], steel, (x, y, z) => (z > 28.6 ? spine : z < 21 ? edgeW : steel));
    S.box(bx + 10, bx + 12, y0 - 0.4, y1 + 0.4, 23, 33, spine);
    S.box(bx + 12, bx + 26, y0 - 0.8, y1 + 0.8, 25, 32, grip, (x, y, z) => ((Math.hypot(x - bx - 16, z - 28.5) < 1.3 || Math.hypot(x - bx - 22, z - 28.5) < 1.3) ? rivet : grip));
    const gx = bx - 16 + (t % 12) * 2.2;
    if (gx < bx + 8) { const p = S.proj(gx, y1 + 0.5, 30); S.spark(p[0], p[1], 1, C("#fff08a")); }
    for (let i = 0; i < 10; i++) {
      const q = ((t * 2 + i * 5) % 12) / 12, dir = i % 2 ? 1 : -1;
      const p = S.proj(-9 + dir * (2 + q * (9 + (i % 3) * 4)), 4 + q * 5, 21 + Math.sin(q * 2.4) * (6 + (i % 4) * 4) - q * 4);
      const c = C(q < 0.35 ? "#fff08a" : q < 0.7 ? "#ffc22c" : "#ff5a48");
      S.dot(p[0], p[1], c);
      if (q < 0.5) S.dot(p[0] - dir, p[1] + 1, C("#ffc22c"));
    }
    if (t % 6 < 3) { const p = S.proj(-9, 5, 21); S.spark(p[0], p[1], 2, C("#ffc22c")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return knife_sharpener_electric_iso;
},
function(){
const tape_glue_roller_iso = (() => {
  // ころがすテープのり　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.831, FX = 12.044, FY = 6, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 37; OY = 49;
  const paper = ramp("#f2ede2", 0.22), line = flat("#c4c9d8"), shell = ramp("#d4f4ff", 0.34), shellDk = ramp("#98e2fa", 0.42);
  const gearA = flat("#2e6cc4"), gearB = flat("#56a0ee"), gearC = flat("#3f7fb0"), gearD = flat("#98e2fa"), hub = flat("#ffffff"), rim = flat("#1d4a8c");
  const tape = ramp("#5cc4ec", 0.4), tapeHi = flat("#d4f4ff"), pink = ramp("#e0567a", 0.45), pinkHi = ramp("#ff90a8", 0.4), tip = ramp("#8890a8", 0.45), white = flat("#ffffff");
  function build(t, S) {
    const pull = t < 32 ? (1 - Math.cos(t / 31 * Math.PI)) / 2 : t < 38 ? 1 : (1 - Math.cos((48 - t) / 10 * Math.PI)) / 2;
    const lift = t < 34 ? 0 : Math.sin((t - 34) / 14 * Math.PI) * 7;
    const dx = pull * 14;
    S.box(-30, 27, -11, 14, -3, 0, paper, (x, y, z, nx, ny, nz) => (nz > 0.5 && (((y + 30) % 6) < 1) && x > -26 && x < 23 ? line : paper));
    // 紙に残る粘着の帯
    const start = -24, end = t < 34 ? -15 + dx : -1;
    S.box(start, end, -3, 4, 0, 1, tape, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x) + Math.floor(y)) % 4 + 4) % 4 === 0 ? tapeHi : tape));
    S.xf(Rz(0), [0, 0, 0], [dx, 0, lift]);
    const spin = pull * TAU * 2.5;
    S.ypr(-4, 5, [[-14, 7], [-15, 18], [-10, 29], [0, 36], [10, 36], [16, 29], [17, 18], [12, 10], [-2, 4], [-9, 2]], shell, (x, y, z, nx, ny) => {
      if (ny < 0.5) return shellDk;
      for (const [cx, cz, r, a, c1, c2] of [[3, 24, 10, spin, gearA, gearB], [-5, 12, 6.6, spin * 1.6, gearC, gearD]]) {
        const u = x - cx, v = z - cz, d = Math.hypot(u, v);
        if (d > r) continue;
        if (d < 2.2) return hub;
        if (d > r - 1.2) return rim;
        return Math.cos((Math.atan2(v, u) - a) * 3) > 0.82 ? c2 : c1;
      }
      if (x > -13 && x < -10.6 && z > 17 && z < 27) return white;
      return shell;
    });
    S.chain([[10, 0.5, 36], [16.6, 0.5, 29.5], [17.6, 0.5, 18]], 2.6, 2.6, pink, null, 1.2);
    S.chain([[11, 3, 37.6], [15.6, 3, 32.6]], 1.2, 1.2, pinkHi);
    // 先端のローラー
    S.ypr(-3, 4, [[-19, 2], [-13, 10], [-7, 5], [-13, 0]], tip);
    S.rod([-14, -3.6, 3], [-14, 4.6, 3], 3, 3, tip);
    S.xf();
    if (t < 32 && t % 8 < 4) { const p = S.proj(-23, 4, 4); S.spark(p[0], p[1], 1, C("#5cc4ec")); }
    if (t >= 30 && t < 40) { const p = S.proj(-14 + dx, 6, 10); S.spark(p[0], p[1], t % 4 < 2 ? 2 : 1, C("#56a0ee")); }
    if (t < 32 && pull > 0.1) {
      S.line([-30 + dx, 0, 24], [-22 + dx, 0, 24], C("#56a0ee"), 3);
      S.line([-27 + dx, 0, 16], [-21 + dx, 0, 16], C("#98e2fa"), 3);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tape_glue_roller_iso;
},
function(){
const speed_bump_iso = (() => {
  // 道路の減速帯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 4.381, FY = 4.381, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 50; K = 0.95;
  const road = ramp("#6e788e", 0.45), roadDk = ramp("#545c72", 0.5), speck = flat("#8e98ac"), speck2 = flat("#545c72"), line = flat("#dce4f0");
  const yellow = ramp("#ffd42c", 0.45), black = ramp("#34303e", 0.45), tire = ramp("#34303e", 0.45), rimC = ramp("#b8c2d2", 0.4), tread = flat("#565264");
  const red = ramp("#c4222f", 0.45), redLt = ramp("#ff6a4a", 0.4), pipe = ramp("#b8c2d2", 0.45), knob = ramp("#eaa818", 0.45);
  const H = 6.5, W = 9;
  const bumpH = x => (Math.abs(x) < W ? Math.sqrt(1 - x * x / (W * W)) * H : 0);
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(-28, 28, -13, 13, -6, 0, roadDk, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.4 ? speck : roadDk;
      if (Math.abs(y + 8) < 0.9 && (((x + 40) % 12) < 6)) return line;
      const h = (Math.floor(x + 40) * 37 + Math.floor(y + 30) * 91) % 29;
      return h < 2 ? speck : h < 4 ? speck2 : road;
    });
    const prof = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI - i / 10 * Math.PI; prof.push([Math.cos(a) * W, Math.sin(a) * H]); }
    S.ypr(-13, 13, prof, yellow, (x, y) => ((((y + 13) % 10) + 10) % 10 < 5 ? yellow : black));
    const wx = -19 * Math.cos(ph), dir = Math.sin(ph) >= 0 ? 1 : -1, past = wx * dir;
    const hop = past > 6 && past < 19 ? Math.sin((past - 6) / 13 * Math.PI) * 7 : 0;
    let ground = 0;
    for (let d = -8; d <= 8; d++) ground = Math.max(ground, bumpH(wx + d) + Math.sqrt(81 - d * d) - 9);
    const squash = past >= 19 ? Math.max(0, 1 - (past - 19) / 3) : 0;
    const cz = 9 + ground + hop - squash, cy = 2, rot = wx / 9;
    S.rod([wx, cy - 3.4, cz], [wx, cy + 3.4, cz], 9, 9, tire, (x, y, z) => {
      const d = Math.hypot(x, y), a = Math.atan2(y, x) + rot;
      if (z < 6) return d > 8 && Math.cos(a * 10) > 0.6 ? tread : tire;
      if (d > 5.6) return d > 7 && d < 8.2 && Math.cos(a * 8) > 0.5 ? tread : tire;
      if (d < 1.8) return redLt;
      if (d < 4.6 && Math.cos(a * 4) < -0.3) return speck2;
      return rimC;
    });
    // 泥よけ・支柱・持ち手
    const sz = cz - squash * 2;
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.12 + i / 14 * Math.PI * 0.76;
      S.ell(wx + Math.cos(a) * 11.6, cy, sz + Math.sin(a) * 11.6, 2, 3.8, 1.8, i % 7 === 3 ? redLt : red);
    }
    for (const s of [-4.6, 4.6]) S.rod([wx, cy + s, cz], [wx, cy + s * 0.5, sz + 17], 1.1, 1.1, pipe);
    S.ell(wx, cy, cz, 2, 2, 2, red);
    S.ell(wx, cy, sz + 19, 3, 3, 3, knob);
    if (Math.abs(Math.sin(ph)) > 0.4) {
      for (let i = 0; i < 3; i++) {
        const z = cz + 5 - i * 5, l = 3 + (i === 1 ? 3 : 0);
        S.line([Math.max(-27, Math.min(27, wx - dir * 12)), cy, z], [Math.max(-27, Math.min(27, wx - dir * (12 + l))), cy, z], C("#8e98ac"), 6);
      }
    }
    if (hop > 3) { const p = S.proj(wx - dir * 6, 8, 3); S.spark(p[0], p[1], 1, C("#fff08a")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return speed_bump_iso;
},
function(){
const roc_bird_iso = (() => {
  // 象をつかむ巨鳥ロック　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.719, FX = 11.231, FY = 14.5, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 47; K = 0.94;
  const brown = ramp("#854422", 0.55), brownDk = ramp("#5e2e1a", 0.5), tan = ramp("#ac622e", 0.5), light = ramp("#d28c46", 0.45), pale = ramp("#f0bc70", 0.4);
  const gold = ramp("#f2a51c", 0.5), beakHi = ramp("#ffd956", 0.4), rock = ramp("#80869a", 0.5), rockDk = ramp("#565a68", 0.45), claw = ramp("#fff2d8", 0.4);
  const eyeY = flat("#ffd956"), pupil = flat("#251728"), brow = ramp("#3a1c14", 0.3);
  function wing(S, s, flap) {
    // 胴の脇を軸に羽ばたく平らな翼（体の向きは手前向き）
    S.xf(mul(Rz(Math.PI / 4), Rx(s * flap * 0.5)), [0, s * 6, 25]);
    const P = (x, y) => [x, s * y];
    S.zpr(24, 26.4, [P(6, 5), P(5, 18), P(-9, 18), P(-10, 5)], brown, (x, y) => (x > 1.5 ? light : x > -3 ? tan : brown));
    S.zpr(24.2, 26.2, [P(5, 18), P(2, 28), P(-8, 24), P(-9, 18)], brown, (x, y) => (x > 1 ? light : x > -3 ? tan : brown));
    for (let i = 0; i < 4; i++) {
      const y = 17 + i * 3.6, x = -5 - (3 - i) * 1.4;
      S.zpr(24, 25.4, [P(x + 4, y), P(x - 6 + i, y + 6 + i), P(x - 8 + i, y + 3 + i), P(x - 2, y - 2)], i % 2 ? brownDk : brown);
    }
    for (let i = 0; i < 3; i++) {
      const y = 6 + i * 4.4;
      S.zpr(23.6, 24.8, [P(-6, y), P(-16 + i, y + 2), P(-15 + i, y + 4.4), P(-6, y + 4.6)], i % 2 ? brown : brownDk);
    }
    S.xf();
  }
  function build(t, S) {
    const ph = t * TAU / N, flap = Math.sin(ph * 2), bob = -Math.cos(ph * 2) * 1.5;
    S.xf(Rz(0), [0, 0, 0], [0, 0, bob]);
    const R = Rz(Math.PI / 4);
    const at = (x, y, z) => { const q = app(R, [x, y, 0]); return [q[0], q[1], z + bob]; };
    S.xf();
    wing(S, -1, flap);
    wing(S, 1, flap);
    S.xf(R, [0, 0, 0], [0, 0, bob]);
    // 尾羽
    S.zpr(13, 16, [[-6, -4], [-6, 4], [-17, 9], [-19, 0], [-17, -9]], brownDk);
    S.ell(0, 0, 22, 9, 9.6, 11.5, (x, y, z) => {
      if (x > 4 && z < 27) return ((Math.floor(z / 3) + Math.floor((y + 20) / 3)) & 1) && z % 3 < 1.2 ? pale : light;
      return brown;
    });
    // 頭と冠羽
    S.ell(3, 0, 36, 7.6, 8, 7.4, tan);
    for (const [y, z] of [[-5, 43], [0, 45], [5, 43]]) S.rod([0, y * 0.7, 40], [-4, y * 1.3, z + 3], 2.2, 0.4, brownDk);
    for (const s of [-1, 1]) {
      S.ell(9.2, s * 4.4, 37, 1.8, 2.2, 2.4, eyeY);
      S.ell(10.6, s * 4, 36.8, 1, 1.2, 1.4, pupil);
      S.rod([9.6, s * 1.6, 39], [8, s * 8, 42], 1.2, 1, brow);
    }
    S.rod([8, 0, 34.5], [15.5, 0, 32.5], 3.4, 1.8, gold);
    S.rod([15, 0, 32.8], [16, 0, 28.5], 1.8, 0.5, gold);
    S.rod([8, 0, 35.8], [14.5, 0, 34], 1.6, 1, beakHi);
    // 爪がつかむ大岩
    S.ell(3, 0, -1, 9, 10, 7, rock, (x, y, z) => ((Math.abs(x - y * 0.4 - 4) < 0.7 && z > -3) || Math.abs(z + y * 0.3 + 2) < 0.6 ? rockDk : rock));
    S.ell(-1, 7, -3, 5, 5, 4.4, rockDk);
    for (const s of [-1, 1]) {
      S.rod([0, s * 5, 15], [3, s * 6, 8], 2.8, 1.8, gold);
      for (const [dx, dy] of [[9, 2], [7, -3], [-3, 2]]) {
        S.chain([[3, s * 6, 8], [3 + dx * 0.7, s * (6 + dy * 0.7), 6], [3 + dx, s * (6 + dy), 2.5]], 1.6, 0.9, gold);
        S.ell(3 + dx, s * (6 + dy), 1.4, 0.9, 0.9, 1.4, claw);
      }
    }
    S.xf();
    // 風の渦
    for (const [cx, cy, sg] of [[13, 66, 1], [67, 66, -1]]) {
      for (let i = 0; i < 26; i++) {
        const a = sg * (i * 0.24 + ph * 4), r = 2 + i * 0.3;
        if (i % 13 < 9) S.dot(cx + Math.round(Math.cos(a) * r * 1.2), cy + Math.round(Math.sin(a) * r * 0.65), C(i < 12 ? "#9cc4e8" : "#6f9cd0"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return roc_bird_iso;
},
function(){
const yodeler_iso = (() => {
  // 山に響くヨーデル歌手　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 3.571, FY = 9.238, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 33; OY = 66; K = 0.92;
  const shirt = ramp("#f2ede0", 0.35), vest = ramp("#2f7a40", 0.5), trim = flat("#ffcc3c"), flower = flat("#d02432"), white = flat("#ffffff");
  const pants = ramp("#73452a", 0.5), belt = ramp("#4a2a1c", 0.4), sock = ramp("#f2ede0", 0.35), shoe = ramp("#4a2a1c", 0.45);
  const skin = ramp("#f4b080", 0.45), hair = ramp("#e09a40", 0.5), hat = ramp("#2f7a40", 0.5), brim = ramp("#1f4f2c", 0.4), feather = ramp("#f2ede0", 0.35), red = ramp("#d02432", 0.4);
  const mouth = flat("#8e1424"), tongue = flat("#ff6a58"), eye = flat("#251728"), cheek = flat("#ff8aa0"), blue = flat("#3a86e0"), note = ramp("#d02432", 0.4);
  function build(t, S) {
    const ph = t * TAU / N, sing = Math.floor(t / 6) % 4, open = [3, 5, 2, 4][sing], bob = sing % 2 ? 1 : 0;
    S.xf(Rz(0.62), [0, 0, 0]);
    for (const s of [-1, 1]) {
      S.rod([0, s * 5, 1], [0, s * 4.4, 12], 2.8, 3.2, skin);
      S.rod([0, s * 5, 1], [0, s * 4.8, 5], 3.1, 3.1, sock);
      S.ell(2, s * 5.6, -0.6, 5, 3.2, 2.2, shoe);
    }
    S.cyl(0, 0, 11, 19, 9, 8, pants);
    S.cyl(0, 0, 19, 22, 8.3, 8.3, belt, (x, y) => (x > 6.6 && Math.abs(y) < 2.4 ? trim : belt));
    S.cyl(0, 0, 22, 36 + bob, 8, 9, shirt, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(a) < 0.82) {
        // 刺繍の胸当て
        const v = a * 8.5;
        if (z > 32.4 + bob || z < 23.4) return Math.abs(v) < 6 ? trim : vest;
        if (Math.abs(v) + Math.abs(z - 28) < 2.6) return Math.abs(v) + Math.abs(z - 28) < 1 ? trim : white;
        if (Math.abs(Math.abs(v) - 4.6) < 1 && Math.abs(z - 28) < 1) return flower;
        return Math.abs(v) > 6 ? trim : vest;
      }
      return Math.abs(a) > 2.5 ? vest : shirt;
    });
    S.ell(0, 0, 36 + bob, 8.6, 9.2, 3.6, shirt);
    // 左手は腰、右手は口元に添える
    S.chain([[0, -9, 34 + bob], [1, -15, 27], [4, -10, 21]], 2.8, 2.2, shirt);
    S.ell(5, -9, 21, 2.6, 2.6, 2.6, skin);
    S.chain([[1, 9, 34 + bob], [6, 15, 30 + bob]], 3, 2.6, shirt);
    S.chain([[6, 15, 30 + bob], [10, 11.5, 38 + bob]], 2.4, 1.9, skin);
    S.ell(10.6, 9.6, 42.4 + bob, 1.8, 2, 3.6, skin);
    // 頭
    const hz = 47 + bob;
    S.ell(0, 0, hz, 10, 10.4, 10, skin);
    S.ell(-3.4, 0, hz + 1, 9.6, 11, 9.4, hair);
    S.ell(0, -10, hz - 1, 2, 1.6, 2.8, skin);
    const closed = t % 48 > 20 && t % 48 < 34;
    for (const s of [-1, 1]) {
      if (closed) {
        S.line([9.6, s * 3.4 - 1.8, hz + 0.6], [9.8, s * 3.4, hz + 2], C("#251728"), 4);
        S.line([9.8, s * 3.4, hz + 2], [9.6, s * 3.4 + 1.8, hz + 0.6], C("#251728"), 4);
      } else {
        S.ell(9.2, s * 3.8, hz + 1.4, 1.2, 1.4, 2, eye);
        const e = S.proj(10.6, s * 3.8, hz + 2.2); S.dot(e[0], e[1], C("#ffffff"));
      }
      S.ell(8.2, s * 6.4, hz - 2.6, 1.4, 1.8, 1.1, cheek);
    }
    S.ell(9.4, 0, hz - 4.6, 1.6, 2.6, open * 0.55 + 0.8, mouth);
    if (open > 2) S.ell(10.6, 0, hz - 5.2 - (open > 3 ? 1 : 0), 0.7, 1.7, 0.8, tongue);
    // 羽根帽子
    S.cyl(-1, 0, hz + 6, hz + 8, 12.6, 12.2, brim);
    S.cyl(-1.4, 0, hz + 8, hz + 15, 8.6, 5, hat, (x, y, z) => (z < hz + 9.4 ? trim : z < hz + 10.6 ? flower : hat));
    const sw = Math.sin(ph * 4);
    S.chain([[-1, -8, hz + 9], [-4, -11, hz + 14], [-8 + sw, -13, hz + 18]], 2, 0.8, feather);
    S.ell(-8 + sw, -13, hz + 18, 1.2, 1.2, 1.2, red);
    S.xf();
    // 行きの声の波と、こだまで戻る波
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24, r = 5 + k * 18;
      for (let a = -0.75; a <= 0.75; a += 0.05) {
        const x = Math.round(44 + Math.cos(a) * r), y = Math.round(29 + Math.sin(a) * r);
        if (x > 49 && x < 72) { S.dot(x, y, C(k < 0.5 ? "#ffcc3c" : "#e09a40")); if (k < 0.6) S.dot(x + 1, y, C("#e09a40")); }
      }
      const r2 = 20 - k * 15;
      for (let a = -0.6; a <= 0.6; a += 0.06) {
        const x = Math.round(72 - Math.cos(a) * r2), y = Math.round(52 + Math.sin(a) * r2 * 0.8);
        if (x > 50 && x < 72 && (Math.round(a * 16) & 1)) S.dot(x, y, C(k > 0.5 ? "#8cd0ff" : "#3a86e0"));
      }
    }
    // 音符
    const ny = 46 - (t % 24) / 2, nx = 62 + Math.round(Math.sin(ph * 2) * 2);
    const q = (px, py, c) => S.dot(px, Math.round(py), c);
    for (let i = 0; i < 9; i++) { q(nx + 3, ny + i, C("#3a86e0")); q(nx + 4, ny + i, C("#3a86e0")); }
    for (let i = -1; i <= 3; i++) for (let j = 0; j < 3; j++) q(nx + i, ny + 8 + j, C(j ? "#3a86e0" : "#8cd0ff"));
    for (let i = 5; i < 8; i++) { q(nx + i, ny + i - 3, C("#3a86e0")); q(nx + i, ny + i - 2, C("#3a86e0")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yodeler_iso;
},
function(){
const payment_terminal_iso = (() => {
  // 店頭の決済端末　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.912, FX = 1.854, FY = 4.341, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 35; OY = 59; K = 0.9;
  const body = ramp("#545f84", 0.5), edge = ramp("#7c88ac", 0.4), bezel = flat("#22283c"), scr = flat("#10303c"), okScr = flat("#b6ffc8");
  const key = ramp("#b4c0dc", 0.4), keys = [ramp("#e8413a", 0.45), ramp("#ffc22c", 0.45), ramp("#3fe070", 0.45)];
  const green = flat("#149a50"), greenLt = flat("#3fe070"), white = flat("#ffffff"), blue = flat("#8cc8ff"), tl = flat("#1d5060");
  const card = ramp("#3a86e0", 0.45), stripe = flat("#22283c"), chip = flat("#ffd956"), chipLn = flat("#b47a10"), dock = ramp("#3a4462", 0.45);
  function build(t, S) {
    const near = t < 14 ? t / 14 : t < 34 ? 1 : t < 44 ? 1 - (t - 34) / 10 : 0;
    const e = near * near * (3 - 2 * near), ok = t >= 20 && t < 40;
    S.box(-17, 17, -10, 10, -5, 0, dock);
    // 少し後ろに傾けた本体
    S.xf(Rx(0.34), [0, 0, 0]);
    const inR = (x, z, a, b, c, d) => x >= a && x < b && z >= c && z < d;
    S.ypr(-5, 4, [[-11, 0], [11, 0], [14, 3], [14, 49], [11, 52], [-11, 52], [-14, 49], [-14, 3]], body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return edge;
      if (inR(x, z, -11, 11, 28, 48)) {
        if (ok) {
          const r = t < 22 ? 4 : t < 24 ? 8.4 : 7.4, d = Math.hypot(x, z - 38);
          const u = x, v = z - 38;
          const tick = (u > -5 && u < -1 && Math.abs(v - (-u - 4)) < 1.3) || (u >= -2 && u < 6 && Math.abs(v - (u - 2)) < 1.3);
          if (d < r) return tick ? white : d > r - 1.6 ? greenLt : green;
          return okScr;
        }
        if (inR(x, z, -9, 2, 43, 46)) return blue;
        if (inR(x, z, -9, 9, 39, 41) || inR(x, z, -9, 4, 35, 37)) return tl;
        for (let i = 0; i < 3; i++) if (inR(x, z, -6 + i * 5, -3 + i * 5, 30, 33)) return Math.floor(t / 4) % 3 === i ? greenLt : tl;
        return scr;
      }
      if (inR(x, z, -12.4, 12.4, 26.6, 49.4)) return bezel;
      if (Math.hypot(x, z - 50.6) < 1.1) return ok ? greenLt : tl;
      return body;
    });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = -10 + c * 7.4, z = 20 - r * 5.6;
      const press = !ok && near === 0 && r === 1 && c === (t % 4 > 1 ? 1 : 0);
      S.box(x, x + 5.2, 3, press ? 4.4 : 6, z, z + 3.6, r === 3 ? keys[c] : key);
    }
    S.xf();
    // 近づくカード
    const cx = 30 - e * 12, cy = 6 - e * 1, cz = 20 + e * 12;
    S.xf(Ry(-0.42), [cx, cy, cz]);
    S.box(cx - 7, cx + 7, cy, cy + 1.6, cz - 11, cz + 11, card, (x, y, z, nx, ny) => {
      if (ny < 0.5) return card;
      const u = x - cx, v = z - cz;
      if (u > 1 && u < 4.6) return stripe;
      if (u > -5.4 && u < -0.4 && v > 2 && v < 8) return Math.abs(u + 2.9) < 0.5 || Math.abs(v - 5) < 0.5 ? chipLn : chip;
      if (u > -5 && u < -1 && v > -7 && v < -5) return white;
      return card;
    });
    S.xf();
    if (t >= 12 && t < 36) {
      const o = S.proj(12, -9, 40);
      for (let k = 0; k < 3; k++) {
        const q = ((t - 12 + k * 4) % 12) / 12, r = 4 + q * 16;
        for (let a = -1.5; a <= 0.1; a += 0.04) {
          const x = Math.round(o[0] + Math.cos(a) * r), y = Math.round(o[1] + Math.sin(a) * r);
          if (y > 3 && x < 74) {
            S.dot(x, y, C(q < 0.5 ? (ok ? "#3fe070" : "#3a86e0") : (ok ? "#149a50" : "#8cc8ff")));
            if (q < 0.4) S.dot(x, y + 1, C(ok ? "#b6ffc8" : "#8cc8ff"));
          }
        }
      }
    }
    if (ok && t < 30) {
      for (const [x, y, o] of [[13, 14, 0], [66, 56, 3], [12, 46, 5]]) {
        if ((t + o) % 8 < 5) S.spark(x, y, (t + o) % 8 < 2 ? 1 : 2, C("#3fe070"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return payment_terminal_iso;
},
function(){
const subway_platform_iso = (() => {
  // 地下鉄のホーム　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.813, FX = 7.478, FY = 9.696, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 48; K = 0.94;
  const base = ramp("#737e96", 0.5), floor = ramp("#9ea8bc", 0.35), line = ramp("#ffd83c", 0.35), dot = flat("#e8a812"), seam = flat("#8c96ac");
  const tile = ramp("#dce6f2", 0.3), grout = ramp("#b8c4d8", 0.4), capC = ramp("#4e586e", 0.4), sign = flat("#1f8a62"), signHi = flat("#38b888"), white = flat("#ffffff");
  const hole0 = flat("#0e0a18"), hole1 = flat("#221c34"), hole2 = flat("#3c3454"), bed = ramp("#4e586e", 0.5), rail = ramp("#d4dcea", 0.4), tie = ramp("#6e5848", 0.5);
  const car = ramp("#d4dcea", 0.45), roof = ramp("#9ea8bc", 0.4), redS = flat("#c4222f"), winA = flat("#4a86c8"), winB = flat("#a8dcff"), door = flat("#737e96"), glow = flat("#fff6b0");
  const pillar = ramp("#b8c4d8", 0.45), lamp = flat("#fff6b0");
  function build(t, S) {
    // 線路と乗り場
    S.box(-28, 28, -13, 3, -9, -5, bed);
    for (let x = -25; x < 27; x += 6) S.box(x, x + 2.6, -11, 1, -5, -4, tie);
    for (const y of [-9, -2]) S.box(-28, 28, y, y + 1.6, -5, -3, rail);
    S.box(-28, 28, 3, 17, -9, 2, base, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (y < 4.4) return white;
        if (y > 6 && y < 11) return (((Math.floor(x) % 3) + 3) % 3 === 0 && (Math.floor(y) & 1)) ? dot : line;
        return (((x + 28) % 12) < 0.9) ? seam : floor;
      }
      return z > 0 ? floor : base;
    });
    // 奥の白タイル壁と暗い穴
    S.box(-28, 28, -17, -13, -9, 29, tile, (x, y, z, nx, ny) => {
      if (ny < 0.5) return grout;
      const d = Math.hypot((x + 15) / 11.5, Math.max(0, z - 7) / 14);
      if (d < 1.22) return d < 0.62 && z < 12 ? hole0 : d < 0.92 ? hole1 : d < 1.04 ? hole2 : capC;
      if (x > 2 && x < 25 && z > 13 && z < 22) {
        if (Math.hypot(x - 7, z - 17.5) < 2.8) return white;
        if (x > 12 && x < 23 && (Math.abs(z - 19) < 0.8 || Math.abs(z - 16) < 0.8)) return white;
        return z > 20.5 ? signHi : sign;
      }
      const row = Math.floor(z / 5), gx = ((x + (row & 1) * 4) % 8 + 8) % 8;
      return ((z % 5) + 5) % 5 < 0.9 || gx < 0.9 ? grout : tile;
    });
    S.box(-28, 28, -17, -12.4, 29, 32, capC);
    const f = (t + 32) % 48;
    let tx = null;
    if (f >= 12 && f < 28) { const k = (f - 12) / 16; tx = -34 + (1 - (1 - k) * (1 - k)) * 44; }
    else if (f >= 28 && f < 38) tx = 10;
    else if (f >= 38) { const k = (f - 38) / 10; tx = 10 + k * k * 46; }
    if (f < 16) {
      const r = 0.8 + f / 15 * 2.2;
      for (const s of [-1, 1]) S.ell(-15 + s * (r + 1.2), -12, 8, r, r, r, lamp);
      if (f > 7) { const p = S.proj(-15, -11, 8); S.spark(p[0] + Math.round(r), p[1] + 1, Math.floor((f - 6) / 3) + 1, C("#ffd83c")); }
    }
    if (tx !== null) {
      // 車両（手前向きの前面が +X 側）
      const x1 = Math.min(28, tx), x0 = Math.max(-25, tx - 46);
      if (x1 - x0 > 2) {
        const open = f >= 28 && f < 38 ? Math.min(3, Math.min(f - 27, 38 - f)) : 0;
        S.box(x0, x1, -11, 0, -2, 19, car, (x, y, z, nx, ny, nz) => {
          if (nz > 0.5) return roof;
          if (nx > 0.5) {
            if (tx <= 28 && z > 8 && z < 16 && y > -9.5 && y < -1.5) return z > 12.5 + (y + 5) * 0.4 ? winB : winA;
            if (tx <= 28 && z > 2 && z < 5 && (y < -8 || y > -3)) return glow;
            return z > 4.6 && z < 7.4 ? redS : car;
          }
          const u = (((tx - x) % 15) + 15) % 15;
          if (u > 4 && u < 11 && z < 15 && z > -1) {
            if (open && Math.abs(u - 7.5) < open) return glow;
            if (u < 5 || u > 10 || Math.abs(u - 7.5) < 0.5) return door;
            if (z > 7) return winA;
          }
          if ((u < 2.6 || u > 12.4) && z > 8 && z < 15) return z > 12 ? winB : winA;
          if (z > 2 && z < 5) return redS;
          if (z > 17) return roof;
          return car;
        });
        S.box(x0 + 1, x1 - 1, -10, -1, -3.4, -2, capC);
      }
    }
    // 柱と合図灯
    S.box(20, 24, 12, 16, 2, 27, pillar);
    S.box(19, 25, 11, 17, 2, 5, capC);
    S.box(19, 25, 11, 17, 27, 30, capC);
    const p = S.proj(22, 16.5, 22);
    if (f >= 28 && f < 38 && f % 4 < 2) S.spark(p[0], p[1], 2, C("#c4222f"));
    else for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.dot(p[0] - 1 + i, p[1] - 1 + j, C("#c4222f"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return subway_platform_iso;
},
function(){
const braided_river_iso = (() => {
  // 網目の礫の川　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.748, FX = 10.08, FY = 6.68, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 40; K = 0.93;
  const soil = ramp("#8c7460", 0.55), soilDk = ramp("#6e5848", 0.5), stoneA = ramp("#a8acb8", 0.35), stoneB = ramp("#8c909e", 0.4), stoneC = ramp("#c8ccd4", 0.3), bank = ramp("#8c909e", 0.45);
  const water = flat("#46a8dc"), waterLt = flat("#78d0f4"), foam = flat("#baf0ff"), deep = flat("#2a78b4");
  const moss = ramp("#649a44", 0.5), moss2 = ramp("#9cc85c", 0.45);
  const H = 24;
  // u: 画面の左右、v: 流れ（奥→手前）
  const chans = [
    v => Math.sin(v * 0.13 + 0.3) * 17, v => -1 - Math.sin(v * 0.13 + 0.6) * 15,
    v => Math.sin(v * 0.23 + 2.6) * 8, v => 2 + Math.sin(v * 0.085 + 3.6) * 23
  ];
  const wid = [2.5, 2.2, 1.7, 1.3];
  function wetness(x, y) {
    const u = x - y, v = x + y;
    let best = 9;
    for (let i = 0; i < 4; i++) {
      const slope = (chans[i](v + 1) - chans[i](v - 1)) / 2;
      const d = Math.abs(u - chans[i](v)) - wid[i] * Math.sqrt(1 + slope * slope);
      if (d < best) best = d;
    }
    return best;
  }
  function build(t, S) {
    const flow = x => (((x % 12) + 12) % 12);
    S.box(-H, H, -H, H, -10, 0, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = wetness(x, y);
        if (d <= 0) {
          if (d > -0.9) return deep;
          const k = flow(x + y - t * 2 + Math.floor((x - y) / 3) * 5);
          return k < 1.8 ? foam : k < 4.6 ? waterLt : water;
        }
        if (d < 1.2) return bank;
        const h = (((Math.floor((x + H) / 2) * 37 + Math.floor((y + H) / 2) * 91 + Math.floor((x + H) / 2) * Math.floor((y + H) / 2) * 7) % 17) + 17) % 17;
        return h < 3 ? stoneB : h > 14 ? stoneC : stoneA;
      }
      // 手前の断面と、流れ落ちる水
      const ex = nx > 0.5 ? H - 0.1 : x, ey = ny > 0.5 ? H - 0.1 : y, a = nx > 0.5 ? y : x;
      if (wetness(ex, ey) <= 0.3 && z > -8) return flow(z + t * 2 + a) < 4 ? foam : waterLt;
      if (z > -2.4) return stoneB;
      return ((Math.floor(a * 3 + z * 5) % 11) + 11) % 11 < 2 ? soilDk : soil;
    });
    for (const [u, v, r] of [[-27, -6, 2.6], [10, -34, 2.2], [27, 4, 2.8], [-21, 16, 2.4], [8, 28, 2.6], [-9, -16, 2], [15, -10, 1.8], [-6, 36, 1.8]]) {
      const x = (u + v) / 2, y = (v - u) / 2;
      if (wetness(x, y) > r) S.ell(x, y, 0.6, r, r, r * 0.65, stoneC);
    }
    for (const [x, y] of [[-19, -4], [-6, -20], [17, -17], [-17, 17], [19, 8]]) {
      S.ell(x, y, 1.6, 3.4, 3.4, 2.8, moss);
      S.ell(x + 2.4, y + 1.6, 1.4, 2.2, 2.2, 2, moss2);
    }
    chans.forEach((fn, i) => {
      const v = -36 + ((t + i * 13) % 48) * 1.5, u = fn(v), x = (u + v) / 2, y = (v - u) / 2;
      if (Math.abs(x) < H - 1 && Math.abs(y) < H - 1) { const p = S.proj(x, y, 0.5); S.spark(p[0], p[1], (t + i * 13) % 6 < 3 ? 1 : 0, C("#baf0ff")); }
    });
    for (let i = 0; i < 6; i++) {
      const k = ((t * 2 + i * 8) % 24) / 24, a = -18 + i * 7;
      const left = i < 3;
      const p = S.proj(left ? a * 0.9 : H + 1, left ? H + 1 : (i - 4) * 9, -9);
      S.dot(p[0] + Math.round(Math.sin(t * TAU / N + i)), p[1] + Math.round(k * 7), C(i % 2 ? "#78d0f4" : "#baf0ff"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return braided_river_iso;
},
function(){
const honeycomb_pom_iso = (() => {
  // 蜂の巣紙のぽんぽん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, len = size * size, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), top = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lvl = new Int8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // FZ,FX,FY: 全コマが画面に収まるように掛ける拡大率と平行移動
  let OX = 40, OY = 52, K = 1, FZ = 0.935, FX = 1.75, FY = 0.9, prims = [], post = [], curM = null, curT = null;
  function world(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function add(k, o) { if (typeof o.mat === "function") { o.pat = o.mat; o.mat = null; } o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function prism(pts, ax, a0, a1, mat, pat) { // ax: 押し出す軸 0=x 1=y 2=z。pts は残り2軸の凸多角形
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const e0 = [0, 0, 0], e1 = [0, 0, 0]; e0[ax] = 1; e1[ax] = -1;
    pl.push(e0[0], e0[1], e0[2], a1, e1[0], e1[1], e1[2], -a0);
    const c = [0, 0, 0]; c[ax] = (a0 + a1) / 2; c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2;
    add(0, { pl, c, r: Math.hypot(a1 - a0, hi0 - lo0, hi1 - lo1) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, T) { // world = M*(local-pivot)+pivot+T。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(a0, a1, pts, mat, pat) { prism(pts, 0, a0, a1, mat, pat); },
    ypr(a0, a1, pts, mat, pat) { prism(pts, 1, a0, a1, mat, pat); },
    zpr(a0, a1, pts, mat, pat) { prism(pts, 2, a0, a1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      let ux = -dy, uy = dx, uz = 0;
      const ul = Math.hypot(ux, uy);
      if (ul < 1e-4) { ux = 1; uy = 0; } else { ux /= ul; uy /= ul; }
      const R = [ux, dy * uz - dz * uy, dx, uy, dz * ux - dx * uz, dy, uz, dx * uy - dy * ux, dz];
      const m0 = curM, t0 = curT, w = world(a);
      curM = m0 ? mul(m0, R) : R; curT = w;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・しっぽ・管）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world([x, y, z]); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    line(a, b, color, bias) { // 立体上の細い線（奥行き判定あり）
      const p = world(a), q = world(b);
      const n = Math.max(1, Math.ceil(2 * Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]))));
      post.push([0, p, q, n, color, bias === undefined ? 1.5 : bias]);
    },
    dot(x, y, color) { post.push([1, Math.round(x * FZ + FX), Math.round(y * FZ + FY), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x * FZ + FX); y = Math.round(y * FZ + FY);
      const put = (a, b, c) => post.push([1, a, b, c]);
      for (let k = 1; k <= r; k++) { const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE); put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c); }
      put(x, y, WHITE);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cq = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cq;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cq > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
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
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    const SC = K * FZ, CX = OX * FZ + FX, CY = OY * FZ + FY;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lvl.fill(0); top.fill(0);
    for (const p of prims) {
      const bx = CX + SC * (p.bc[0] - p.bc[1]), by = CY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.4143 + 1, ry = SC * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - CX) / SC, sy = (y + 0.5 - CY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null; if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
          const s = l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0;
          dep[i] = dv; oid[i] = p.id; col[i] = r[s]; lin[i] = r[0]; lvl[i] = s; top[i] = p.k === 0 ? r[4] : 0;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d)) px[i] = lin[i];
        else if (top[i] && lvl[i] === 3 && oid[i + size] === o && lvl[i + size] < 3) px[i] = top[i]; // 上面の手前の稜線を光らせる
        else px[i] = col[i];
      }
    }
    for (const q of post) {
      if (q[0] !== 0) continue;
      const p = q[1], e = q[2], n = q[3];
      for (let k = 0; k <= n; k++) {
        const X = p[0] + (e[0] - p[0]) * k / n, Y = p[1] + (e[1] - p[1]) * k / n, Z = p[2] + (e[2] - p[2]) * k / n;
        const x = Math.floor(CX + SC * (X - Y)), y = Math.floor(CY + SC * ((X + Y) * 0.5 - Z));
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = X + Y + Z + q[5];
        if (dv < dep[i]) continue;
        px[i] = q[4]; col[i] = q[4];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      if (q[0] === 1 && q[1] >= 1 && q[2] >= 1 && q[1] < size - 1 && q[2] < size - 1) px[q[2] * size + q[1]] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  OX = 40; OY = 43; K = 0.91;
  const tones = [ramp("#8c1c5c", 0.4), ramp("#c02c78", 0.45), ramp("#ec4c94", 0.45), ramp("#ff7cb0", 0.45), ramp("#ffaccc", 0.4)];
  const board = ramp("#eaa818", 0.45), boardHi = ramp("#ffd956", 0.4), capC = ramp("#eaa818", 0.5), stringC = C("#eaa818"), stringHi = C("#ffd956");
  function build(t, S) {
    let o = 1;
    if (t >= 24 && t < 30) o = 1 - (t - 23) / 6;
    else if (t >= 30 && t < 34) o = 0;
    else if (t >= 34 && t < 44) { const k = (t - 33) / 10; o = 1 - Math.pow(1 - k, 2) + Math.sin(k * Math.PI) * 0.1; }
    const sway = Math.sin(t * TAU / 24) * 2.2;
    const R = 24, w = Math.max(3, R * Math.min(1.05, o)), rz = R - (1 - Math.min(1, o)) * 2;
    const cx = sway, cy = -sway;
    S.line([0, 0, 40], [cx, cy, rz - 1], stringC, 2);
    const top = S.proj(0, 0, 40);
    for (const [dx, dy] of [[-1, -1], [0, -2], [1, -1], [0, 0]]) S.dot(top[0] + dx, top[1] + dy, stringHi);
    // 正面向き（手前やや右）の軸で左右に開く
    S.xf(Rz(Math.PI / 4 - 0.25), [cx, cy, 0]);
    if (o > 0.08) {
      S.ell(cx, cy, 0, R * 0.96, w, rz, (x, y, z) => {
        const nx = (x - cx) / (R * 0.96), ny = (y - cy) / w, nz = z / rz;
        const lat = Math.asin(Math.max(-1, Math.min(1, nz))), lon = Math.atan2(ny, nx);
        const rowf = lat / 0.25 + 10, row = Math.floor(rowf), colf = lon / 0.36 + 20 + (row % 2) * 0.5;
        const qx = colf - Math.floor(colf) - 0.5, qy = rowf - row - 0.5;
        const hole = Math.abs(qx) * 1.35 + Math.abs(qy) * 1.15;
        if (hole < 0.34) return tones[0];
        if (hole < 0.5) return tones[1];
        if (hole > 0.86) return tones[4];
        return qy > 0 ? tones[3] : tones[2];
      });
    }
    if (o < 0.95) {
      // 両側の厚紙の板
      for (const s of [-1, 1]) {
        const y = cy + s * (o < 0.1 ? 2.4 : w);
        if (o < 0.55) S.rod([cx, y - 1.2, 0], [cx, y + 1.2, 0], rz, rz, s > 0 ? boardHi : board, (x, y2) => (Math.hypot(x, y2) > rz - 2 ? board : boardHi));
      }
      if (o < 0.1) S.rod([cx, cy - 1.2, 0], [cx, cy + 1.2, 0], rz - 1.5, rz - 1.5, tones[2], (x, y, z) => tones[1 + ((Math.floor((x + y) / 3) % 3) + 3) % 3]);
    }
    S.ell(cx, cy, rz, 4.4, 4.4, 2.2, capC);
    S.ell(cx, cy, -rz, 3.4, 3.4, 2, capC);
    S.xf();
    const tl = Math.sin(t * TAU / 24 - 1) * 1.6;
    S.chain([[cx, cy, -rz - 1], [cx + tl, cy - tl, -rz - 8]], 0.9, 0.9, board);
    S.ell(cx + tl, cy - tl, -rz - 10, 2.4, 2.4, 2.8, boardHi);
    if (t >= 40 || t < 3) {
      const r = t >= 40 ? t - 39 : t + 9;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.4;
        const x = 40 + Math.cos(a) * (33 + r * 0.3), y = 45 + Math.sin(a) * (30 + r * 0.3);
        if (x > 3 && x < 76 && y > 4 && y < 76) S.spark(x, y, r < 4 || r > 9 ? 1 : 0, C(["#ffd956", "#3a86e0", "#38b888", "#ff7cb0"][i % 4]));
      }
    } else {
      for (const [x, y, off] of [[11, 18, 0], [68, 24, 8], [13, 66, 14], [66, 64, 4]]) {
        if ((t + off) % 20 < 6) S.spark(x, y, (t + off) % 20 < 3 ? 1 : 2, C("#ffd956"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return honeycomb_pom_iso;
}
]);
