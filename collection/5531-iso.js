window.pixelBatch("5531-iso",[
function(){
const quoll_iso = (() => {
  // 白斑のフクロネコ　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.813, FX = 14.87, FY = 11.913, prims = [], post = [], curM = null, curT = null;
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
  const fur = ramp("#80502f", 0.55), furLt = ramp("#a8713f", 0.5), belly = ramp("#c9a889", 0.45), dark = ramp("#5c3628", 0.55);
  const white = flat("#fff8ea"), pink = ramp("#ff9aac", 0.4), inner = ramp("#d8637a", 0.45), paw = ramp("#ff9aac", 0.45);
  const bark = ramp("#74503a", 0.55), leaf = ramp("#53a04c", 0.5), eye = flat("#251728");
  const spots = [[-9, 7, 24], [-2, 9.5, 21], [5, 8, 26], [-6, 3, 29], [2, 1, 30], [9, 6, 22], [-12, 3, 23], [-1, 6, 28], [8, -2, 29], [-10, -3, 28], [13, 5, 17], [-14, 6, 18], [4, 10, 18]];
  function coat(x, y, z) {
    for (const p of spots) if (Math.hypot(x - p[0], y - p[1], z - p[2]) < 2.2) return white;
    return z < 16 ? belly : fur;
  }
  function headCoat(x, y, z) {
    for (const p of [[14, 5, 36], [17, -2, 37], [11, 8, 29]]) if (Math.hypot(x - p[0], y - p[1], z - p[2]) < 1.8) return white;
    return z < 26 && x > 17 ? belly : furLt;
  }
  function build(t, S) {
    const ph = t * TAU / N, wag = Math.sin(ph * 2), br = Math.sin(ph) * 0.6;
    // 枝と葉
    S.rod([-27, 1, 3], [27, 1, 3], 4.4, 3.8, bark, (x, y, z) => ((z % 11) < 1.2 ? dark : bark));
    S.rod([-17, 2, 3], [-21, 12, -3], 2, 1.2, bark);
    for (const [x, y, z, a] of [[29, 4, 1, 0.6], [23, 9, -1, 1.4], [-23, 12, -3, 2.2]]) {
      S.xf(mul(Rz(a), Ry(0.35)), [x, y, z]);
      S.ell(x + 2, y, z, 6.5, 3.2, 1.2, leaf);
      S.line([x - 3, y, z + 1.4], [x + 6, y, z + 1.4], C("#8fd06a"), 2);
      S.xf();
    }
    // しっぽ（振る）
    S.chain([[-14, 0, 20], [-22, wag * 2, 25], [-24 + wag, wag * 4, 34], [-20 + wag * 2, wag * 5, 41]], 4.6, 3.2, dark, null, 1.6);
    S.ell(-9, -6, 11, 4, 3, 6, dark);
    S.ell(11, -6, 11, 3, 2.6, 6, dark);
    S.ell(-1, 0, 19, 16, 10, 10.4 + br, coat);
    S.ell(-9, 6.5, 12, 5.4, 4.2, 7, fur);
    S.ell(-6, 9, 7.4, 4.4, 2.2, 1.6, paw);
    S.rod([9, 6, 17], [11, 7.5, 8], 3.2, 2.4, fur);
    S.ell(13, 8, 7.4, 3.6, 2.4, 1.6, paw);
    // 頭
    const tw = t % 12 < 6 ? 0 : 0.8, ear = t % 24 >= 20 ? 1 : 0;
    S.xf(Rz(0.45), [13, 1, 28]);
    S.ell(11, -6, 37 - ear, 2.6, 4, 6, fur);
    S.ell(12, -5.6, 37 - ear, 2.2, 2.4, 4, inner);
    S.ell(13, 1, 29, 9.6, 9.2, 8.6, headCoat);
    S.ell(21, 1, 26 + tw * 0.5, 7, 4.8, 4, furLt);
    S.ell(22, 1, 24.6 + tw * 0.5, 6, 4, 2.6, belly);
    S.ell(28, 1, 26.6 + tw, 2.4, 2.4, 2.2, pink);
    S.ell(9, 8, 37 + ear, 2.8, 3.8, 6, fur);
    S.ell(10.6, 8.2, 37 + ear, 2.4, 2.2, 4, inner);
    const bl = t % 48 === 30 || t % 48 === 31;
    for (const sy of [1, -1]) {
      if (bl) S.line([21.4, 1 + sy * 4.4, 31.5], [20, 1 + sy * 7.4, 31.5], C("#251728"), 3);
      else {
        S.ell(20.4, 1 + sy * 5.6, 31.6, 2.2, 2.2, 2.6, eye);
        const e = S.proj(22.4, 1 + sy * 5.8, 32.8); S.dot(e[0], e[1], C("#ffffff"));
      }
    }
    for (const sy of [1, -1]) {
      S.line([26, 1 + sy * 3, 25], [26, 1 + sy * 7, 26 + tw], C("#3a2220"), 3);
      S.line([26, 1 + sy * 3, 24], [25, 1 + sy * 7, 23 + tw], C("#3a2220"), 3);
    }
    S.xf();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return quoll_iso;
},
function(){
const dialysis_machine_iso = (() => {
  // 人工透析装置　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.87, FX = 9.953, FY = 10.744, prims = [], post = [], curM = null, curT = null;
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
  OX = 37; OY = 58;
  const body = ramp("#d5dce9", 0.45), trim = ramp("#98a2bc", 0.5), dark = ramp("#4a5270", 0.45), screen = flat("#123040");
  const green = flat("#2fd06a"), greenDk = flat("#1d6a40"), red = ramp("#d22a3a", 0.45), redLt = flat("#ff6a62"), redHi = flat("#ffc0b8");
  const blue = flat("#4d9fd0"), ice = flat("#bfe8ff"), yellow = flat("#ffc83c"), glass = ramp("#c3cbdc", 0.35), pump = flat("#6c7492");
  function tube(S, pts, t) {
    let i = 0;
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
      for (let k = 0; k < n; k++, i++) {
        const q = k / n, m = (((i - t) % 8) + 8) % 8;
        S.ell(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, 1.5, 1.5, 1.5, m === 0 ? redHi : m < 3 ? redLt : red);
      }
    }
  }
  function build(t, S) {
    const ph = t * TAU / N;
    for (const [x, y] of [[-15, -8], [-15, 9], [11, -8], [11, 9]]) { S.ell(x, y, -1, 2.6, 2.6, 2.6, dark); }
    S.box(-17, 13, -10, 11, 1, 6, trim);
    S.box(-15, 11, -8, 9, 6, 52, body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return body;
      // 画面
      if (x > -12.5 && x < 8.5 && z > 36 && z < 49.5) {
        const m = (((Math.floor(x) + t) % 12) + 12) % 12;
        const w = 43 + (m === 4 ? 4 : m === 5 ? -3 : m === 6 ? 2 : 0);
        const w2 = 43 + (m === 3 ? 4 : m === 4 ? -3 : m === 5 ? 2 : 0);
        if (z >= Math.min(w, w2) - 0.5 && z <= Math.max(w, w2) + 0.7) return green;
        if (z > 37 && z < 39 && x > -11 && x < -4) return blue;
        if (z > 37 && z < 39 && x > -2 && x < -2 + 4 + (t % 24) / 4) return yellow;
        if (z > 47 && x < -9) return ice;
        return screen;
      }
      if (x > -13.5 && x < 9.5 && z > 35 && z < 50.5) return dark;
      if (Math.abs(z - 33) < 0.6) return trim;
      return body;
    });
    // 回転ポンプ
    S.rod([-4, 9, 20], [-4, 11, 20], 10, 10, trim);
    S.rod([-4, 11, 20], [-4, 11.8, 20], 7.6, 7.6, pump);
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * 0.75 + i / 30 * Math.PI * 1.5, m = (((i - t) % 8) + 8) % 8;
      S.ell(-4 + Math.cos(a) * 6, 12.4, 20 - Math.sin(a) * 6, 1.3, 1.3, 1.3, m < 3 ? redLt : red);
    }
    const a = ph * 3, dx = Math.cos(a) * 4.4, dz = Math.sin(a) * 4.4;
    S.rod([-4 - dx, 13.2, 20 - dz], [-4 + dx, 13.2, 20 + dz], 1.4, 1.4, body);
    for (const s of [1, -1]) S.ell(-4 + s * dx, 13.4, 20 + s * dz, 2.2, 2.2, 2.2, glass);
    S.ell(-4, 14, 20, 1.8, 1.8, 1.8, trim);
    const on = t % 12 < 6;
    S.ell(7, 9.4, 30, 2.4, 1.8, 2.4, on ? flat("#b6ffc8") : greenDk);
    if (on) { const q = S.proj(7, 11, 30); for (const [ex, ey] of [[0, -4], [4, 0], [3, -3], [-4, 0]]) S.dot(q[0] + ex, q[1] + ey, C("#2fd06a")); }
    S.box(5, 8.6, 9, 10, 10, 13, yellow);
    S.box(5, 8.6, 9, 10, 15, 18, t % 24 < 12 ? blue : ice);
    tube(S, [[-9, 12.4, 16], [-12, 12, 9], [-18, 10, 12], [-18, 9, 30], [-15, 9, 34]], t);
    // 右側面の人工腎臓（筒）
    S.box(11, 17, -2, 1, 40, 43, trim);
    S.box(11, 17, -2, 1, 16, 19, trim);
    S.cyl(18, 0, 17, 43, 4.4, 4.4, glass, (x, y, z) => {
      if (z > 39 || z < 21) return red;
      if (Math.abs(x + y - 18 - 1) < 3) return (((Math.floor(z) + t) % 6) + 6) % 6 < 2 ? redHi : redLt;
      return glass;
    });
    tube(S, [[1, 12.4, 16], [6, 13, 8], [16, 8, 8], [18, 1, 17]], t);
    tube(S, [[18, 0, 44], [17, -1, 52], [10, 0, 55], [4, 0, 53]], t);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dialysis_machine_iso;
},
function(){
const siphon_demo_iso = (() => {
  // サイフォンの原理実験　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.831, FX = 9.778, FY = 10.533, prims = [], post = [], curM = null, curT = null;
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
  OX = 39; OY = 55;
  const wood = ramp("#9c5c30", 0.5), water = ramp("#2f86d8", 0.45), surf = flat("#a6e2ff"), glass = flat("#e6f8ff"), glassSh = flat("#c6d6ec");
  const tubeC = ramp("#a6e2ff", 0.3), flow = flat("#57b4f4"), deep = flat("#1f5aa8"), steel = ramp("#8ea4c4", 0.45), white = flat("#ffffff");
  // ガラス水槽：奥の2面、水、手前の縁の線
  function tank(S, x0, x1, y0, y1, z0, z1, lv) {
    S.box(x0 - 1, x1 + 1, y0 - 1, y1 + 1, z0 - 2, z0, steel);
    S.box(x0 - 1, x0, y0, y1, z0, z1, glass, (x, y, z) => (Math.abs(y - (y0 + 3)) < 1 ? white : glass));
    S.box(x0, x1, y0 - 1, y0, z0, z1, glassSh, (x, y, z) => ((z - z0) % 5 < 1 && x > x1 - 5 ? steel : glassSh));
    S.box(x0, x1, y0, y1, z0, lv, water, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return ((x + y * 0.7 + t0 / 2) % 9 + 9) % 9 < 1.6 ? surf : ramp("#57b4f4", 0.4);
      return z > lv - 1.4 ? surf : water;
    });
    const rim = C("#ffffff"), edge = C("#8ea4c4");
    for (const [a, b] of [[[x0, y0], [x1, y0]], [[x0, y0], [x0, y1]]]) S.line([a[0], a[1], z1], [b[0], b[1], z1], edge);
    for (const [a, b] of [[[x1, y0], [x1, y1]], [[x0, y1], [x1, y1]]]) S.line([a[0], a[1], z1], [b[0], b[1], z1], rim);
    S.line([x1, y1, z0], [x1, y1, z1], rim);
    S.line([x0, y1, z0], [x0, y1, z1], edge);
    S.line([x1, y0, z0], [x1, y0, z1], edge);
  }
  let t0 = 0;
  function build(t, S) {
    t0 = t;
    const refill = t >= 36, k = refill ? 1 - (t - 36) / 12 : t / 36;
    const hi = 33 - Math.round(k * 10), lo = 4 + Math.round(k * 7);
    // 台
    for (const [x, y] of [[-25, -10], [-25, 8], [-8, -10], [-8, 8]]) S.box(x, x + 3, y, y + 3, -4, 12, wood);
    S.box(-27, -3, -11, 12, 12, 15, wood);
    tank(S, -22, -6, -8, 9, 17, 36, hi);
    tank(S, 6, 24, -8, 9, -2, 14, lo);
    // 逆U字の管
    const pts = [];
    for (let z = hi - 8; z < 39; z++) pts.push([-13, 0, z]);
    for (let i = 0; i <= 44; i++) { const a = Math.PI - i / 44 * Math.PI; pts.push([1 + Math.cos(a) * 14, 0, 39 + Math.sin(a) * 8]); }
    for (let z = 38; z > 1; z--) pts.push([15, 0, z]);
    pts.forEach((p, i) => {
      const m = (((i - t * 2) % 16) + 16) % 16;
      const under = (i < 12 && p[2] <= hi) || (i > pts.length - 30 && p[2] <= lo);
      S.ell(p[0], under ? p[1] + 9.6 : p[1], p[2] - (under ? 0 : 0), 1.9, 1.9, 1.9, m < 2 ? white : m < 8 ? tubeC : m < 13 ? flow : deep, under ? () => null : null);
    });
    for (const [x, z0, z1] of [[-13, hi - 8, hi], [15, 1, lo]]) {
      S.line([x, 9.3, z0], [x, 9.3, z1], C("#e6f8ff"), 30);
    }
    const q = (t % 8) / 8;
    S.ell(12 - q * 4, 4, lo + q * 4, 1, 1, 1, surf);
    S.ell(19 + q * 4, -2, lo + q * 4, 1, 1, 1, surf);
    S.ell(15 + (t % 3) - 1, 1.5, lo + 0.6, 2.6, 2.6, 0.8, white);
    // 上の蛇口（補充）
    S.box(-27, -23, -8, -5, 15, 44, steel);
    S.box(-26, -17, -8, -5, 41, 44, steel);
    if (refill) {
      for (let z = hi; z < 41; z++) S.ell(-18, -6.5, z, 1.5, 1.5, 1.5, ((z + t * 2) % 4) === 0 ? surf : flow);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return siphon_demo_iso;
},
function(){
const shuka_cloth_iso = (() => {
  // マサイの赤い格子布　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.935, FX = 7.7, FY = 7.7, prims = [], post = [], curM = null, curT = null;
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
  OX = 33; OY = 63;
  const red = ramp("#c41c28", 0.55), redLt = ramp("#e8332f", 0.45), navy = ramp("#26307a", 0.55), navyDk = ramp("#141c4a", 0.4);
  const skin = ramp("#96542e", 0.55), hair = ramp("#4a2418", 0.45), sandal = ramp("#ff8a24", 0.5), wood = ramp("#6e3a22", 0.45);
  const beads = [flat("#ffffff"), flat("#ffd23c"), flat("#2f7ad8"), flat("#2fa860")], orange = flat("#ff8a24"), eye = flat("#251728"), white = flat("#ffffff");
  function plaid(a, b) {
    const gx = ((a % 8) + 8) % 8, gy = ((b % 8) + 8) % 8;
    const v = gx < 1.8, h = gy < 1.8;
    if (v && h) return navyDk;
    if (v || h) return navy;
    if ((gx > 4.4 && gx < 5.4) || (gy > 4.4 && gy < 5.4)) return redLt;
    return red;
  }
  function build(t, S) {
    const ph = t * TAU / N, bob = Math.round(Math.sin(ph * 2) * 0.7), sw = Math.sin(ph * 2);
    // はためく布（背中から後ろへ）
    for (let i = 0; i < 14; i++) {
      const k = i / 13;
      const x = -5 - i * 0.35 + Math.sin(i * 0.6 - ph * 3) * 3 * k, y = -5 - i * 2;
      const z0 = 7 + k * 11 + Math.sin(i * 0.5 - ph * 3 + 1) * 3 * k, z1 = 36 - k * 7 + Math.sin(i * 0.6 - ph * 3) * 3.4 * k;
      S.box(x - 1.2, x + 0.8, y - 1.3, y + 1, z0, z1, (lx, ly, lz) => plaid(ly + 40, lz - Math.sin(i * 0.6 - ph * 3) * 3 * k));
    }
    // 脚と足
    for (const sy of [-5, 5]) {
      S.cyl(0, sy, -1, 9, 2.6, 3, skin);
      S.ell(2.4, sy, -1.6, 5, 3, 1.8, sandal);
    }
    S.cyl(0, 0, 6 + Math.abs(sw) * 0.3, 39 + bob, 13.4 + sw * 0.3, 7.6, (x, y, z) => plaid(Math.atan2(y, x) * 11 + 3, z + 2));
    // 斜め掛けの布
    S.xf(Rx(-0.55), [3, 0, 28]);
    S.cyl(0, 0, 25, 32, 11.6, 11.2, (x, y, z) => (z > 30.8 ? redLt : plaid(Math.atan2(y, x) * 11 + z, z - Math.atan2(y, x) * 8)));
    S.xf();
    // 首飾り（重ねたビーズの輪）
    [[7.4, 38.6], [9.2, 36.4], [10.6, 34.2], [11.6, 32]].forEach(([r, z], n) => {
      const m = Math.round(r * 3);
      for (let i = 0; i < m; i++) {
        const a = -1.2 + i / (m - 1) * 3.9;
        S.ell(Math.cos(a) * r, Math.sin(a) * r, z + bob - Math.max(0, Math.cos(a - 0.78)) * 1.4, 1.25, 1.25, 1.25, i % 5 === 0 ? orange : beads[n]);
      }
    });
    S.cyl(0, 0, 39 + bob, 43 + bob, 3.6, 3.6, skin);
    S.xf(Rz(0.78), [0, 0, 50], [0, 0, bob]);
    S.ell(0, 0, 50, 8.6, 8.6, 9.4, skin);
    S.ell(-1, 0, 55.6, 8.8, 9, 5.4, hair);
    for (const sy of [-1, 1]) {
      S.ell(0, sy * 8.6, 49, 1.8, 1.4, 2.4, skin);
      S.ell(0, sy * 10, 45.6, 1.2, 1.2, 1.2, beads[1]);
      S.ell(0, sy * 10, 43.4, 1.2, 1.2, 1.2, beads[2]);
      if (t % 48 === 25 || t % 48 === 26) S.line([8.4, sy * 3 - 1, 50], [8.4, sy * 3 + 1, 50], C("#251728"), 3);
      else { S.ell(8, sy * 3.2, 50.4, 1.4, 1.5, 2.2, eye); const e = S.proj(9.4, sy * 3.2, 51.2); S.dot(e[0], e[1], C("#ffffff")); }
    }
    S.line([8.4, -2.6, 46], [8.8, 0, 44.8], C("#ffffff"), 3);
    S.line([8.8, 0, 44.8], [8.4, 2.6, 46], C("#ffffff"), 3);
    for (let i = -5; i <= 5; i++) { const a = i * 0.2; S.ell(Math.cos(a) * 8.4, Math.sin(a) * 8.6, 54, 0.9, 0.9, 0.9, i % 2 ? beads[1] : redLt); }
    S.xf();
    // 右手の杖
    S.rod([-6, 13, -3], [-6, 13, 56], 1.4, 1.4, wood);
    S.chain([[0, 7, 36], [-2, 12.6, 30], [-5, 13.4, 24]], 3, 2.2, skin);
    S.ell(-6, 13.6, 24, 2.6, 2.6, 2.6, skin);
    if (t % 16 < 4) { const q = S.proj(12, 4 + Math.floor(t / 16) * 2, 30); S.spark(q[0], q[1], 1, C("#ffd23c")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shuka_cloth_iso;
},
function(){
const tooth_section_iso = (() => {
  // 歯の断面　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.89, FX = 4.381, FY = 7.619, prims = [], post = [], curM = null, curT = null;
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
  OX = 40; OY = 59; K = 0.88;
  const enamel = ramp("#f2f7fc", 0.34), enamelBk = ramp("#d5e2f0", 0.4), dentin = ramp("#f7cd68", 0.4), dentinLt = ramp("#ffe59a", 0.3);
  const pulp = ramp("#d8303e", 0.4), pulpHi = ramp("#ff6a64", 0.35), gum = ramp("#e4788a", 0.5), gumDot = ramp("#ffa6ae", 0.4), bone = ramp("#b84e66", 0.5);
  const nerve = flat("#ffb4a8"), nerveOn = flat("#fff36a"), yellow = flat("#fff36a"), white = flat("#ffffff");
  // 歯の外形（x-z 面）を凸形に分けて奥行き方向へ押し出す
  const parts = [
    [[-18, 40], [-15, 34], [15, 34], [18, 40], [20, 47], [-20, 47]],
    [[-20, 47], [-19, 54], [-14, 59], [-8, 60], [-2, 55], [0, 47]],
    [[0, 47], [2, 55], [8, 60], [14, 59], [19, 54], [20, 47]],
    [[-6, 47], [-2, 55], [2, 55], [6, 47]],
    [[-15, 34], [-3, 34], [-7, 22], [-15, 22]], [[-15, 22], [-7, 22], [-9, 8], [-12, 5], [-14, 9]],
    [[3, 34], [15, 34], [15, 22], [7, 22]], [[7, 22], [15, 22], [14, 9], [12, 5], [9, 8]],
    [[-5, 34], [5, 34], [3, 38], [-3, 38]]
  ];
  const dentinPoly = [[-14, 49], [-10, 53], [-5, 51], [0, 48], [5, 51], [10, 53], [14, 49], [15, 42], [12, 34], [12, 24], [11, 10], [9, 14], [7, 24], [3, 35], [0, 37], [-3, 35], [-7, 24], [-9, 14], [-11, 10], [-12, 24], [-12, 34], [-15, 42]];
  const pulpPoly = [[-8, 45], [-5, 43], [0, 40], [5, 43], [8, 45], [9, 38], [7, 33], [11, 22], [11, 12], [8, 22], [4, 32], [0, 33], [-4, 32], [-8, 22], [-11, 12], [-11, 22], [-7, 33], [-9, 38]];
  function inside(p, x, z) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  const paths = [
    [[-10, 14], [-8, 24], [-5, 33], [-1, 36], [0, 38]], [[10, 14], [8, 24], [5, 33], [1, 36], [0, 38]],
    [[0, 38], [-3, 40], [-6, 43]], [[0, 38], [3, 40], [6, 43]]
  ];
  function build(t, S) {
    const f = t % 24, beat = f < 3 || (f >= 6 && f < 9);
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.5 || y < 6.5) return x < -16 || z > 52 ? enamel : enamelBk;
      if (inside(pulpPoly, x, z)) return beat ? pulpHi : pulp;
      if (inside(dentinPoly, x, z)) return x < -7 ? dentinLt : dentin;
      return enamel;
    };
    for (const p of parts) S.ypr(-7, 7, p, face);
    for (const p of paths) for (let i = 0; i < p.length - 1; i++) S.line([p[i][0], 7.2, p[i][1]], [p[i + 1][0], 7.2, p[i + 1][1]], beat ? C("#fff36a") : C("#ffb4a8"), 2);
    paths.forEach(p => {
      const k = (f / 24) * (p.length - 1), i = Math.floor(k), q = k - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * q, z = p[i][1] + (p[i + 1][1] - p[i][1]) * q;
      S.ell(x, 8, z, 1.3, 1.3, 1.3, yellow);
    });
    // 歯ぐきと骨
    for (const s of [-1, 1]) {
      const a = s < 0 ? -24 : 16, b = a + 8;
      S.box(a, b, -9, 10, 0, 28, gum, (x, y, z) => {
        if (z < 7) return bone;
        for (const [dx, dz] of [[3, 20], [6, 13], [2, 11]]) if (Math.hypot(x - a - dx, z - dz) < 1.4 || Math.hypot(y - dx, z - dz - 2) < 1.4) return gumDot;
        return gum;
      });
      S.ell((a + b) / 2, 0.5, 28, 4, 9.5, 3, gum);
    }
    S.box(-16, 16, -9, 10, 0, 4, bone);
    if (beat) {
      const q = S.proj(0, 8, 38);
      S.spark(q[0], q[1], f % 6 + 1, C("#fff36a"));
      for (const [x, z] of [[-14, 40], [14, 40], [0, 46]]) { const p = S.proj(x, 8, z); S.spark(p[0], p[1], 1, C("#fff36a")); }
    }
    if (f >= 12 && f < 18) { const p = S.proj(14, 8, 58); S.spark(p[0], p[1], f < 15 ? 2 : 1, C("#d5e2f0")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tooth_section_iso;
},
function(){
const senet_board_iso = (() => {
  // 古代エジプトのセネト盤　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.912, FX = 7.659, FY = 5.171, prims = [], post = [], curM = null, curT = null;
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
  OX = 40; OY = 45; K = 0.9;
  const blue = ramp("#1f4c9c", 0.5), tileA = ramp("#58a0e0", 0.35), tileB = ramp("#3370c4", 0.4), rim = ramp("#a8d8f8", 0.35), navy = ramp("#14306a", 0.5);
  const goldC = ramp("#dcae2e", 0.45), goldHi = flat("#fff2a8"), ivory = ramp("#e8dcc0", 0.4), wood = ramp("#9c5c30", 0.45), woodLt = ramp("#e9b56a", 0.4);
  const CX = i => -22.5 + i * 5, RY = r => -5.6 + r * 5.6;
  function cone(S, x, y, z) {
    S.cyl(x, y, z, z + 1.6, 3, 3, ivory);
    S.cyl(x, y, z + 1.6, z + 9, 2.8, 0.8, ivory);
    S.ell(x, y, z + 10, 1.8, 1.8, 1.8, ivory);
  }
  function spool(S, x, y, z) {
    S.cyl(x, y, z, z + 1.4, 3, 3, goldC);
    S.cyl(x, y, z + 1.4, z + 4, 2.8, 1, goldC);
    S.cyl(x, y, z + 4, z + 6.6, 1, 2.8, goldC);
    S.cyl(x, y, z + 6.6, z + 8, 3, 3, goldC);
  }
  function build(t, S) {
    S.box(-27, 27, -10, 10, -2, 9, blue, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const i = Math.floor((x + 25) / 5), r = Math.floor((y + 8.4) / 5.6);
        if (i < 0 || i > 9 || r < 0 || r > 2) return rim;
        const u = x - CX(i), v = y - RY(r);
        if (Math.abs(u) > 2 || Math.abs(v) > 2.3) return navy;
        if (((r === 0 && i === 7) || (r === 2 && i === 4)) && Math.abs(u) + Math.abs(v) < 2) return goldC;
        if (r === 1 && i === 1 && (Math.abs(u) < 0.6 || Math.abs(v) < 0.6)) return navy;
        return (i + r) % 2 ? tileB : tileA;
      }
      if (z > 7.6 || z < -0.8) return rim;
      const along = ny > 0.5 ? x : y;
      if (Math.abs(z - 3.5) < 1.6 && (((along % 7) + 7) % 7) < 2) return goldC;
      return blue;
    });
    for (const x of [-25, 21]) for (const y of [-8, 5]) S.box(x, x + 4, y, y + 3, -6, -2, wood);
    spool(S, CX(8), RY(0), 9);
    cone(S, CX(1), RY(0), 9);
    spool(S, CX(3), RY(2), 9);
    cone(S, CX(9), RY(2), 9);
    const step = Math.floor(t / 8), q = (t % 8) / 8, stops = [2, 3, 4, 5, 6, 7, 2];
    const x = CX(stops[step]) + (CX(stops[step + 1]) - CX(stops[step])) * q;
    const h = Math.sin(q * Math.PI) * (step === 5 ? 16 : 9);
    cone(S, x, RY(1), 9 + h);
    // 投げ棒（前半は転がって跳ねる）
    for (let i = 0; i < 4; i++) {
      const sx = -19 + i * 10, ph = (t + i * 5) * TAU / 16, rolling = t < 24;
      const hop = rolling ? Math.abs(Math.sin(ph)) * 4 : 0;
      const tilt = rolling ? Math.sin(ph + i) * 2.5 : (i % 2 ? 1.5 : -1.5);
      const face = rolling ? Math.floor((t + i * 3) / 3) % 2 : i % 2;
      S.rod([sx + tilt, 14, -4 + hop], [sx - tilt, 24, -4 + hop], 2, 2, face ? woodLt : wood);
      S.line([sx + tilt, 14.5, -1.8 + hop], [sx - tilt, 23.5, -1.8 + hop], C(face ? "#fffaea" : "#ffd956"), 3);
    }
    if (step === 5 && q > 0.5) { const p = S.proj(CX(7), 0, 28); S.spark(p[0], p[1], 2, C("#ffd956")); }
    if (t >= 40) { const p = S.proj(CX(2), 0, 25); S.spark(p[0], p[1], t % 4 < 2 ? 1 : 2, C("#fff2a8")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return senet_board_iso;
},
function(){
const church_pew_iso = (() => {
  // 礼拝堂の木の長椅子　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.831, FX = 7.511, FY = 12.044, prims = [], post = [], curM = null, curT = null;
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
  OX = 40; OY = 52; K = 0.89;
  const wood = ramp("#8c4c2a", 0.55), side = ramp("#6b3620", 0.55), dark = ramp("#4a2418", 0.45), light = ramp("#b06c3a", 0.45);
  const cushion = ramp("#8a2038", 0.45), cross = flat("#ffd75a");
  const bands = [ramp("#e8607a", 0.4), ramp("#ffd75a", 0.4), ramp("#62c4d8", 0.4)];
  let pos = 0;
  function lit(base) {
    return (x, y, z, nx, ny, nz) => {
      const k = x + 24 + (z - 14) * 0.5 - y * 0.4 - pos;
      if (k < 0 || k >= 21) return base;
      if (k % 7 < 1.2 && (Math.floor(x + z + y) & 1)) return base;
      return bands[Math.floor(k / 7)];
    };
  }
  function build(t, S) {
    pos = -22 + ((t + 22) % 48) * 1.7;
    // 背もたれ
    S.box(-22, 22, -10, -6, 15, 36, wood, (x, y, z, nx, ny, nz) => {
      const m = ((z - 15) % 7 + 7) % 7;
      const base = m < 1 ? light : m > 5.6 ? dark : wood;
      return lit(base)(x, y, z);
    });
    S.box(-22, 22, -11, -5, 36, 40, light, lit(light));
    // 座面と前板
    S.box(-22, 22, -6, 10, 11, 16, light, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return lit(y > 8.4 ? ramp("#d89a58", 0.35) : (Math.abs(y - 2) < 0.6 ? wood : light))(x, y, z);
      return side;
    });
    S.box(-22, 22, 5, 8, 0, 6, dark);
    S.box(-6, 6, -1, 6, 16, 19, cushion, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) < 0.8 || Math.abs(y - 2.5) < 0.8) && Math.abs(x) < 4 ? cross : cushion));
    // 彫り飾りの側板
    for (const x0 of [-27, 22]) {
      const carve = (x, y, z, nx) => {
        if (nx < 0.5) return side;
        const v = y - 0.5;
        if (Math.abs(v) < 0.7 && z > 9 && z < 34) return light;
        if (Math.abs(v) < 4.5 && z > 6 && z < 33 + (4 - Math.abs(v))) return Math.abs(v) > 3.4 || z < 7.2 ? dark : wood;
        return side;
      };
      S.xpr(x0, x0 + 5, [[-11, -4], [12, -4], [12, 24], [8, 27], [-4, 38], [-7, 43], [-11, 39]], side, carve);
      S.ell(x0 + 2.5, -7, 45, 3.2, 3.2, 3.2, light);
      S.box(x0 - 0.6, x0 + 5.6, -11.6, 12.6, -5, -2, light);
    }
    for (const [x, y, z, off] of [[-10, 8, 16, 0], [16, 6, 16, 16], [-4, -5, 40, 32], [20, -6, 33, 8], [-16, 10, 8, 24], [-25, -7, 49, 40]]) {
      const k = (t + off) % 48;
      if (k < 9) { const p = S.proj(x, y, z); S.spark(p[0], p[1], k < 3 ? 1 : k < 6 ? 2 : 1, C("#ffd75a")); }
    }
    for (let i = 0; i < 6; i += 2) S.dot(34 + i * 7 + Math.round(Math.sin(t * TAU / N + i) * 2), 6 + Math.floor((i * 7 + t / 4) % 12), C("#ffd75a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return church_pew_iso;
},
function(){
const teh_tarik_iso = (() => {
  // 高く注ぐ泡ミルクティー　12fps・48コマ（アイソメトリック立体）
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
  OX = 40; OY = 51; K = 0.93;
  const metal = ramp("#aeb8cc", 0.55), metalHi = ramp("#e6ecf6", 0.3), band = ramp("#7e88a2", 0.45), tea = ramp("#d0864a", 0.45), teaDk = ramp("#a85c28", 0.45);
  const foamC = ramp("#f8dcb0", 0.3), foamHi = ramp("#fff6e6", 0.25), teaLt = flat("#f8dcb0"), teaMid = flat("#e8b47a");
  // 画面の横方向（1,-1,0）と奥行き（1,1,0）
  const U = 0.7071;
  const P = (s, z, d) => [s * U + (d || 0) * U, -s * U + (d || 0) * U, z];
  function axisRot(a) { // 視線軸まわりの傾き
    return mul(mul(Rz(-Math.PI / 4), Ry(a)), Rz(Math.PI / 4));
  }
  function cup(S, s, z, tilt, foam, t, sgn) {
    S.xf(axisRot(tilt), P(s, z));
    const c = P(s, z), cx = c[0], cy = c[1];
    S.cyl(cx, cy, z - 9, z + 8, 6.6, 8.6, metal, (x, y, lz) => {
      if (lz > z + 6.4) return metalHi;
      if (Math.abs(lz - (z - 6)) < 1 || Math.abs(lz - (z + 2.6)) < 0.7) return band;
      const a = Math.atan2(y - cy, x - cx);
      return a > 1.1 && a < 1.7 ? metalHi : metal;
    });
    S.cyl(cx, cy, z + 8, z + 8.4, 7.2, 7.2, teaDk);
    const h = [[8, 4], [12.4, 3], [12.6, -2], [7.4, -5]].map(p => P(s + sgn * p[0], z + p[1]));
    S.chain(h, 1.5, 1.5, metal, null, 1);
    S.xf();
    if (foam > 0) {
      const b = Math.floor(t / 3) % 2, top = z + 9;
      for (const [ds, dz, r, m] of [[-3.6, 0, 3.6 + b * 0.6, foamC], [3.6, 0, 4.2 - b * 0.6, foamC], [0, 2.4 * foam, 4.4, foamHi], [-1, -0.5, 4, foamC]]) {
        const p = P(s + ds, top + dz, 1);
        S.ell(p[0], p[1], p[2], r, r, r * foam * 0.8 + 0.6, m);
      }
    }
  }
  function build(t, S) {
    const ph = t * TAU / N, c = Math.cos(ph);
    const zr = 18 + 13 * c, zl = 18 - 13 * c;
    const rightHigh = c > 0;
    const amt = Math.max(0, Math.min(1, (Math.abs(c) - 0.25) / 0.4));
    cup(S, -18, zl, rightHigh ? 0 : 0.95 * amt, rightHigh ? amt : 0, t, -1);
    cup(S, 18, zr, rightHigh ? -0.95 * amt : 0, rightHigh ? 0 : amt, t, 1);
    if (amt > 0) {
      const dir = rightHigh ? -1 : 1, hiS = -dir * 18, hiZ = rightHigh ? zr : zl, loS = dir * 18, loZ = rightHigh ? zl : zr;
      const sx = hiS + dir * 10, sz = hiZ + 2, ex = loS - dir * 1, ez = loZ + 10;
      const r = 1.2 + amt * 1.1;
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, mx = sx + dir * 9, mz = sz;
        const s = (1 - u) * (1 - u) * sx + 2 * u * (1 - u) * mx + u * u * ex + Math.sin(u * 9 - ph * 8) * u;
        const z = (1 - u) * (1 - u) * sz + 2 * u * (1 - u) * mz + u * u * ez;
        const p = P(s, z, 1), m = (((i - t * 2) % 10) + 10) % 10;
        S.ell(p[0], p[1], p[2], r, r, r, m < 2 ? teaMid : tea);
        if (m < 3) S.dot(S.proj(p[0], p[1], p[2])[0] - 1, S.proj(p[0], p[1], p[2])[1] - 1, C("#f8dcb0"));
      }
      for (let i = 0; i < 4; i++) {
        const k = ((t + i * 3) % 12) / 12, sd = i % 2 ? 1 : -1;
        const p = P(ex + sd * (4 + k * 8), ez + Math.sin(k * Math.PI) * 6, 2);
        S.ell(p[0], p[1], p[2], 1, 1, 1, i < 2 ? teaMid : teaLt);
      }
    }
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      if (k < 0.7) S.dot(40 + (i - 1) * 5 + Math.round(Math.sin(k * TAU) * 2), Math.round(66 - k * 8), C("#d8e0ec"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return teh_tarik_iso;
},
function(){
const hammer_bench_iso = (() => {
  // とんとん大工さん台　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.813, FX = 8.217, FY = 8.957, prims = [], post = [], curM = null, curT = null;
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
  OX = 39; OY = 55; K = 0.94;
  const wood = ramp("#c98945", 0.5), woodDk = ramp("#9c5c30", 0.5), leg = ramp("#9c5c30", 0.55), head = ramp("#e9b56a", 0.5), bandR = ramp("#e8413a", 0.45), hole = flat("#6b3b22");
  const cols = [ramp("#e8413a", 0.5), ramp("#ffc22c", 0.45), ramp("#3a86e0", 0.5), ramp("#38b45c", 0.5)];
  const xs = [-18, -6, 6, 18];
  function build(t, S) {
    const f = t % 12, cur = Math.floor(t / 12) % 4;
    const depth = i => {
      const since = (((t - i * 12 - 4) % 48) + 48) % 48;
      if (since < 2) return since === 0 ? 0.6 : 1;
      if (since < 30) return 1;
      if (since < 34) return 1 - (since - 29) / 4;
      return 0;
    };
    for (const x of [-27, 22]) for (const y of [-9, 5]) S.box(x, x + 5, y, y + 4, -8, 12, leg);
    S.box(-27, 27, -10, 10, 12, 19, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        for (const px of xs) if (Math.hypot(x - px, y) < 5.4) return hole;
        return Math.abs(y - 7.5) < 0.6 || Math.abs(y + 7.5) < 0.6 ? woodDk : wood;
      }
      return Math.abs(z - 15.5 - Math.sin(x * 0.2) * 0.8) < 0.5 ? woodDk : wood;
    });
    xs.forEach((x, i) => {
      const dp = depth(i), h = 11 - dp * 9;
      S.cyl(x, 0, 19, 19 + h, 4.4, 4.4, cols[i]);
      S.ell(x, 0, 19 + h, 4.4, 4.4, 1.6, cols[i]);
      // 台の下に反対側がぴょこんと出る
      S.cyl(x, 0, 12 - dp * 10, 12, 4.4, 4.4, cols[i]);
      S.ell(x, 0, 12 - dp * 10, 4.4, 4.4, 1.6, cols[i]);
    });
    let mx, lift;
    if (f < 4) { mx = xs[cur]; lift = [0.6, 1, 0.45, 0][f]; }
    else if (f < 6) { mx = xs[cur]; lift = 0; }
    else {
      const k = (f - 5) / 7;
      mx = xs[cur] + (xs[(cur + 1) % 4] - xs[cur]) * k;
      lift = Math.sin(k * Math.PI) * 0.4 + k * 0.6;
    }
    const press = f >= 4 && f < 6;
    const hz = press ? 27 : 36 + lift * 7;
    S.rod([mx, -9, hz], [mx, 9, hz], 6, 6, head, (x, y, z) => (z < 2.4 || z > 15.6 ? woodDk : Math.abs(z - 6) < 1.4 ? bandR : head));
    S.rod([mx + 3, 0, hz + 1], [mx + 14, -3, hz + 11 - lift * 2], 2, 2, wood);
    if (f >= 4 && f < 8) {
      const r = f - 3, p = S.proj(xs[cur], 0, 22);
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7]]) {
        S.dot(p[0] + Math.round(dx * (9 + r)), p[1] + Math.round(dy * (r + 4)), C("#ffc22c"));
        S.dot(p[0] + Math.round(dx * (8 + r)), p[1] + Math.round(dy * (r + 3)), C("#ffe880"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hammer_bench_iso;
},
function(){
const biathlon_target_iso = (() => {
  // バイアスロンの五連的　12fps・48コマ（アイソメトリック立体）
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
  let OX = 40, OY = 52, K = 1, FZ = 0.959, FX = 1.641, FY = 0.769, prims = [], post = [], curM = null, curT = null;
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
  OX = 39; OY = 52; K = 0.89;
  const frame = ramp("#48527a", 0.5), panel = ramp("#a8b4d8", 0.35), leg = ramp("#48527a", 0.55), snow = ramp("#eaf4ff", 0.28), snowDk = ramp("#c4d8f4", 0.35);
  const black = flat("#140c1c"), ringW = flat("#ffffff"), ringK = flat("#2a3050"), shut = ramp("#eaf4ff", 0.3), shutLine = flat("#8fa8d0");
  const red = ramp("#c4222f", 0.45), grn = ramp("#2f9a62", 0.45), pole = ramp("#6f7ca8", 0.45);
  const xs = [-22, -11, 0, 11, 22];
  function build(t, S) {
    // 雪の地面
    S.zpr(-8, -4, [[-30, -8], [-24, -12], [24, -12], [30, -7], [30, 9], [24, 13], [-25, 13], [-30, 8]], snowDk, (x, y, z, nx, ny, nz) => (nz > 0.5 ? snow : snowDk));
    for (const [x, y, r] of [[-23, 8, 5], [23, -6, 6], [14, 9, 4], [-6, 10, 3.4]]) S.ell(x, y, -4, r, r * 0.8, r * 0.45, snow);
    for (const x of [-22, 18]) S.box(x, x + 4, -5, 1, -5, 10, leg);
    const closedOf = i => {
      const since = t - (4 + i * 7);
      if (t >= 44) return 1 - (t - 43) / 4;
      if (since < 0) return 0;
      return since === 0 ? 0.4 : since === 1 ? 0.75 : 1;
    };
    S.box(-28, 28, -7, 3, 10, 30, frame, (x, y, z, nx, ny) => {
      if (ny < 0.5) return frame;
      if (x < -27 || x > 27 || z > 28 || z < 12) return frame;
      for (let i = 0; i < 5; i++) {
        const d = Math.hypot(x - xs[i], z - 20);
        if (d > 5.4) continue;
        const c = closedOf(i);
        if (c > 0 && d < 4.6 && z < 15 + c * 10) {
          if (z > 15 + c * 10 - 1.2 || (c === 1 && Math.abs(z - 20) < 0.6 && Math.abs(x - xs[i]) < 2.4)) return shutLine;
          return shut;
        }
        return d > 4.6 ? ringK : d > 3.6 ? ringW : black;
      }
      return panel;
    });
    // 屋根の雪
    S.box(-28, 28, -8, 4, 30, 32, snow);
    for (let x = -24; x <= 24; x += 8) S.ell(x, -2, 32, 5, 5.5, 2.8, snow);
    for (let i = 0; i < 5; i++) {
      const x = xs[i], since = t - (4 + i * 7);
      S.ell(x, 3.4, 13.4, 1.4, 1.2, 1.4, since >= 0 && t < 44 ? grn : red);
      if (since >= 0 && since < 5) {
        const p = S.proj(x, 4, 20);
        if (since < 2) S.spark(p[0], p[1], since + 2, C("#ffc22c"));
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + i;
          S.dot(p[0] + Math.round(Math.cos(a) * (4 + since * 1.8)), p[1] + Math.round(Math.sin(a) * (4 + since * 1.8)), C(k % 2 ? "#ff6a4a" : "#ffc22c"));
        }
      }
    }
    // 旗
    S.rod([25, -3, 30], [25, -3, 49], 1, 1, pole);
    const w = Math.floor(t / 4) % 2;
    S.ypr(-3.8, -2.2, [[26, 49], [36, 47 - w], [36, 43 - w], [26, 41]], red);
    for (let i = 0; i < 12; i++) {
      const x = 8 + (i * 17) % 64 + Math.round(Math.sin(t * TAU / N + i) * 2);
      const y = 3 + Math.floor((i * 11 + t * (i % 2 ? 1 : 2) / 2) % 24);
      if (y < 20) S.dot(x, y, C(i % 3 ? "#c4d8f4" : "#8fa8d0"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return biathlon_target_iso;
}
]);
