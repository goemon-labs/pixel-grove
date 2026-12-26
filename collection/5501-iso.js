window.pixelBatch("5501-iso",[
function(){
const numbat_iso = (() => {
  // しま模様のフクロアリクイ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 61.5, K = 0.986; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#c9612a"), furD = ramp("#93391c"), crm = ramp("#f4dcb8"), bark = ramp("#8a5234"), wood = ramp("#dcb590");
  const ink = flat("#251728"), pink = flat("#ff6f8f"), ANT = C("#140a10"), ANT2 = C("#e8a070");
  function build(t, S) {
    const sway = 2.5 * Math.sin(t * TAU / 48), u = (t % 16) / 16, lick = u < 0.7 ? Math.sin(u / 0.7 * Math.PI) : 0;
    // 丸太（手前の切り口に年輪）
    S.rod([-22, 0, 6], [22, 0, 6], 6.5, 6.5, bark, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) { const r = Math.hypot(lx, ly); return r > 5.2 ? bark : (r % 2.4 < 1 ? bark : wood); }
      return (Math.floor(lz / 3) + Math.floor(Math.atan2(ly, lx) * 3)) % 4 === 0 ? ramp2 : bark;
    });
    // 尾（ふさふさ）
    const tail = [[-12, 0, 21], [-19, 0, 25], [-22 , sway * 0.5, 34], [-18, sway, 41], [-11, sway * 1.4, 43]];
    const tm = (lx, ly, lz) => ((Math.floor(lx * 0.7) + Math.floor(ly * 0.9) + Math.floor(lz * 0.6)) % 4 === 0 ? crm : (lz % 5 + 5) % 5 < 1 ? furD : fur);
    S.chain(tail, 3.4, 4.6, fur, tm, 2.6);
    // 奥と手前の脚
    for (const sg of [-1, 1]) {
      S.chain([[-8, sg * 4.5, 19], [-9, sg * 5, 13]], 3.2, 2.2, furD);
      S.chain([[7, sg * 4, 19], [10, sg * 4.5, 13]], 3, 2.2, fur);
      S.ell(11.5, sg * 4.5, 12.6, 2.6, 2, 1.3, crm);
      S.ell(-7.5, sg * 5, 12.6, 2.8, 2, 1.3, crm);
    }
    // 胴（後ろ半分に白い横縞）
    S.ell(-2, 0, 21, 13.5, 7.4, 7.6, fur, (lx, ly, lz) => {
      if (lz < 17.5) return crm;
      return lx < 4 && ((lx + 40) % 5) < 1.8 ? crm : lz > 26.5 ? furD : fur;
    });
    // 頭と細長い鼻先
    const hx = 13, hz = 27;
    const face = (lx, ly, lz) => {
      const d = lz - (hz - (lx - hx) * 0.25);
      if (Math.abs(d) < 1.3) return ink;
      return d > 1.2 && d < 2.6 ? crm : d < -2.4 ? crm : fur;
    };
    for (const sg of [-1, 1]) S.rod([hx - 3, sg * 3.6, hz + 4], [hx - 5, sg * 5.4, hz + 12], 2.6, 0.5, sg < 0 ? furD : fur);
    S.ell(hx, 0, hz, 7, 6, 6, fur, face);
    S.rod([hx + 4, 0, hz - 1], [hx + 14, 0, hz - 6], 3.8, 1.2, fur, (lx) => (lx < -0.6 ? crm : lx > 1.6 ? furD : fur));
    S.ell(hx + 14.3, 0, hz - 6, 1.5, 1.5, 1.4, ink);
    S.ell(hx + 3.8, 5, hz + 0.6, 1.8, 1.4, 1.8, ink);
    S.dot([hx + 4.2, 6.6, hz + 1.6], WHITE);
    if (lick > 0.05) S.chain([[hx + 14, 0, hz - 7], [hx + 12 + 5 * lick, 2 * lick, hz - 7 - 9 * lick]], 0.9, 1, pink);
    // 丸太の上のアリ
    [[-17, 3, 0], [-2, 5, 1], [10, 4, 2], [17, 2, 3], [20, -2, 4]].forEach(([x, y, i]) => {
      const p = [x + (((t >> 2) + i) % 4 < 2 ? 0 : 1), y, 6 + Math.sqrt(Math.max(0, 42 - y * y)) + 0.5];
      S.dot(p, ANT, 3); S.dot(p, ANT, 3, 1, 0); S.dot(p, ANT2, 3, 2, -1); S.dot(p, ANT, 3, ((t >> 1) + i) % 2, 1);
    });
  }
  const ramp2 = ramp("#65382a");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return numbat_iso;
},
function(){
const hyperbaric_chamber_iso = (() => {
  // 高気圧酸素カプセル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 57.5, K = 0.986; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const met = ramp("#c4d0e4", 0.5), metD = ramp("#8a96b4"), drk = ramp("#4c5674"), blu = ramp("#3b91d8"), bluH = ramp("#6cc4f4"),
    skin = flat("#ffc79c"), hair = flat("#5a3020"), suit = flat("#4fb8a4"), white = flat("#ffffff"), rim = ramp("#5d6684"), face = flat("#fff8e8"),
    lampA = ramp("#54d070"), lampB = ramp("#2f8a4a");
  function build(t, S) {
    const p = (1 - Math.cos(t * TAU / 48)) / 2, zc = 22, R = 13;
    for (const x of [-15, 15]) S.box(x, 0, 6, 3.5, 9, 5, drk);
    for (const x of [-15, 15]) S.box(x, 0, 1.5, 5, 12, 1.5, metD);
    const win = (x, z) => {
      const d = Math.pow(x / 15, 2) + Math.pow((z - zc - 1) / 9, 2);
      if (d > 1.32) return null;
      if (d > 1) return rim;
      // 横たわる人
      if (Math.hypot(x + 6, z - zc - 1.5) < 4.4) return z > zc + 3.5 || x < -8.5 ? hair : skin;
      if (x > -12 && x < -1 && z < zc - 2 && z > zc - 5) return white;
      if (x > -2.5 && x < 12 && z < zc + 2.5 && z > zc - 4) return x > 9 ? skin : suit;
      if (Math.abs(x + z - zc + 2) < 1.2) return white;
      return p > 0.5 || z > zc + 5 ? bluH : blu;
    };
    const shell = (lx, ly, lz, nx, ny, nz) => {
      const x = lz - 20, z = zc + lx, y = -ly;
      if (y > 0) { const w = win(x, z); if (w) return w; }
      return Math.abs(Math.abs(x) - 18) < 1 ? metD : met;
    };
    S.rod([-20, 0, zc], [20, 0, zc], R, R, met, shell);
    S.ell(-20, 0, zc, 6, R, R, met);
    S.ell(20, 0, zc, 6, R, R, met, (lx, ly, lz) => (Math.abs(Math.hypot(ly, lz - zc) - 7) < 0.9 ? metD : met));
    // 圧力計
    S.cyl(9, -2, zc + R - 1, zc + R + 4, 2, 2, metD);
    const gz = zc + R + 10;
    S.rod([9, -4, gz], [9, 0, gz], 7.5, 7.5, metD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(lx, ly) < 5.8 ? face : met) : metD));
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.8 + k * 0.233);
      S.dot([9 + Math.cos(a) * 4.8, 0.3, gz - Math.sin(a) * 4.8], C(k > 4 ? "#e0343c" : "#4c5674"), 4);
    }
    const a = Math.PI * (0.85 + 1.2 * p);
    S.line([9, 0.3, gz], [9 + Math.cos(a) * 5, 0.3, gz - Math.sin(a) * 5], C("#c8202c"), 4);
    S.dot([9, 0.3, gz], OUT, 4);
    // 給気管と点滅ランプ
    S.chain([[-16, 0, zc + 12], [-16, 0, zc + 17], [-7, 0, zc + 17], [-7, 0, zc + 12]], 1.6, 1.6, drk);
    S.ell(-11.5, 0, zc + 19.5, 3, 3, 3, t % 12 < 6 ? lampA : lampB);
    if (t % 12 < 6) S.spark(S && [-11.5, 3, zc + 21], 1, C("#b8ffb0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hyperbaric_chamber_iso;
},
function(){
const foucault_pendulum_iso = (() => {
  // フーコーの大振り子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56.5, K = 0.812; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const stn = ramp("#9692ac"), stnH = ramp("#c2bfd2"), stnD = ramp("#6c6886"), gld = ramp("#eaac2c"), wood = ramp("#96542c"),
    peg = ramp("#f4e2b8"), red = ramp("#e0343c"), WIRE = C("#e6e4ee");
  function build(t, S) {
    const a = t / 48 * Math.PI, u = Math.cos(t * TAU / 12);
    const bx = Math.cos(a) * 16 * u, by = Math.sin(a) * 16 * u, bz = 16 + u * u * 4;
    S.cyl(0, 0, 0, 5, 29, 29, stnD, (x, y) => (Math.floor((Math.atan2(y, x) + 3.2) * 5) % 2 ? stn : stnD));
    S.cyl(0, 0, 5, 8, 28, 28, stnH, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 7.9) return stn;
      if (r > 25) return stnH;
      if (r > 23) return gld;
      if (r < 4) return gld;
      const q = ((Math.atan2(y, x) / TAU * 8) % 1 + 1) % 1;
      return q < 0.05 ? stnD : r < 17 ? stnH : stn;
    });
    for (let k = 0; k < 14; k++) {
      const q = k * TAU / 14 + 0.11, x = Math.cos(q) * 21, y = Math.sin(q) * 21;
      const since = ((a - q) % Math.PI + TAU) % Math.PI;
      if (since < 1.5) {
        const d = x - y < 0 ? -1 : 1;
        S.rod([x, y, 9], [x + d * 3.5, y - d * 3.5, 9], 1.1, 1.1, peg);
        S.ell(x + d * 3.8, y - d * 3.8, 9.2, 1.4, 1.4, 1.4, red);
      } else {
        S.cyl(x, y, 8, 13, 1.2, 1.2, peg);
        S.ell(x, y, 13.5, 1.7, 1.7, 1.7, red);
      }
    }
    // 支柱と梁
    for (const s of [-1, 1]) {
      S.cyl(18.5 * s, -18.5 * s, 8, 57, 2.2, 1.8, wood);
      S.ell(18.5 * s, -18.5 * s, 58, 3, 3, 3, gld);
    }
    S.rod([-18.5, 18.5, 56], [18.5, -18.5, 56], 2.2, 2.2, wood);
    S.ell(0, 0, 53.5, 3, 3, 2.4, gld);
    for (let k = 3; k >= 1; k--) {
      const v = Math.cos((t - k) * TAU / 12);
      S.dot([Math.cos(a) * 16 * v, Math.sin(a) * 16 * v, 10], C(["#fff5b0", "#ffd85a", "#b8761a"][k - 1]), 4);
    }
    S.line([0, 0, 52], [bx, by, bz + 5], WIRE, 3);
    S.ell(bx, by, bz, 5.5, 5.5, 5.5, gld);
    S.cyl(bx, by, bz + 4, bz + 7, 1.6, 1.6, gld);
    S.cyl(bx, by, bz - 8, bz - 4, 0.3, 2.4, gld);
    S.dot([bx, by, bz], WHITE, undefined, -1, -3); S.dot([bx, by, bz], WHITE, undefined, -2, -2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return foucault_pendulum_iso;
},
function(){
const flamenco_dress_iso = (() => {
  // フラメンコの水玉ドレス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39.5, OY = 57.5, K = 0.758; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d0202e"), redD = ramp("#98122c"), white = ramp("#fff4f8", 0.3), blk = ramp("#3a2440"), gld = ramp("#ffd85a"), leaf = ramp("#3a9a4a"), flw = ramp("#ff5a5a");
  function build(t, S) {
    const w = t * TAU / 24, sw = Math.sin(t * TAU / 48);
    const polka = (arc, z, base) => {
      const row = Math.floor(z / 7.5), a = ((arc + (row & 1) * 5) % 10 + 10) % 10, b = ((z % 7.5) + 7.5) % 7.5;
      return Math.hypot(a - 5, b - 3.7) < 1.7 ? white : base;
    };
    const tier = (z0, z1, r0, r1, ph, k) => {
      const cx = sw * k, cy = -sw * k;
      S.cyl(cx, cy, z0 - 3, z1, r0 + 1.2, r1, red, (x, y, z) => {
        const q = Math.atan2(y - cy, x - cx), hem = z0 + 2.4 * Math.sin(q * 7 - w + ph);
        if (z < hem) return null;
        if (z < hem + 1.7) return white;
        const fold = Math.sin(q * 11 + ph - w);
        return polka(q * r0 * 0.9, z, fold < -0.55 ? redD : red);
      });
    };
    tier(4, 17, 26, 18, 0, 3.4);
    tier(14, 27, 20, 12, 2.1, 2.2);
    tier(24, 34, 14.5, 7.5, 4.2, 1.1);
    // 身頃
    const bod = (x, y, z) => polka(Math.atan2(y, x) * 8, z, red);
    S.cyl(0, 0, 31, 40, 8.6, 5.4, red, bod);
    S.cyl(0, 0, 39, 41.5, 5.8, 5.8, blk);
    S.cyl(0, 0, 41.5, 52, 5.4, 8.4, red, bod);
    S.cyl(0, 0, 52, 55, 8.8, 8.8, red, (x, y, z) => (z > 54 ? white : Math.floor(Math.atan2(y, x) * 5 + 40) % 2 ? red : redD));
    // ひだ袖
    for (const s of [-1, 1]) {
      const b = Math.sin(w + s);
      S.ell(9 * s, -9 * s, 50 + b * 0.8, 5.5, 5.5, 4, red, (x, y, z) => (z < 48.6 + b * 0.8 ? white : bod(x - 9 * s, y + 9 * s, z)));
      S.chain([[3.4 * s, -3.4 * s, 55], [5.5 * s, -5.5 * s, 62]], 0.9, 0.9, red);
    }
    // 胸元の花
    S.ell(8.5, -2.5, 54, 2.8, 2.8, 2.8, flw);
    S.dot([10, -1, 55], C("#ffd85a"));
    S.ell(9.5, -6, 52, 2.4, 2.4, 1.4, leaf);
    if (t % 24 < 12) S.spark([-24, 16, 30], 2, C("#ffd85a"));
    else S.spark([10, -20, 56], 2, C("#ffd85a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return flamenco_dress_iso;
},
function(){
const diaphragm_muscle_iso = (() => {
  // 呼吸を支える横隔膜　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39.5, OY = 64, K = 0.802; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const lng = ramp("#ee8c9c"), lngD = ramp("#c8607c"), mus = ramp("#c4302e"), musD = ramp("#8c1824"), bone = ramp("#e8dcbc"),
    tra = ramp("#dcc4cc"), ten = ramp("#f8e0d8"), BL = C("#9ad4ff"), ORG = C("#ffb42c");
  function build(t, S) {
    const br = (1 - Math.cos(t * TAU / 48)) / 2, drop = br * 6;
    // 肋骨（左右の弧）
    for (let i = 0; i < 4; i++) {
      const z = 20 + i * 7.5, R = 24 + br * 2;
      for (const s of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 5; k++) {
          const q = -Math.PI / 4 + (s > 0 ? 0 : Math.PI) + (k - 2.5) * 0.24 - s * 0.25;
          pts.push([Math.cos(q) * R, Math.sin(q) * R, z - Math.abs(k - 2.5) * 1.4 + 2]);
        }
        S.chain(pts, 1.4, 1.4, bone);
      }
    }
    // 気管
    S.cyl(-1, -1, 35, 55, 3, 3, tra, (x, y, z) => (z % 3.5 < 1 ? lngD : tra));
    for (const s of [-1, 1]) S.rod([-1, -1, 37], [6 * s - 1, -6 * s - 1, 32], 1.8, 1.4, tra);
    // 肺
    for (const s of [-1, 1]) {
      const cx = 8.5 * s, cy = -8.5 * s, rz = 13 + drop * 0.5, cz = 31 - drop * 0.5;
      S.ell(cx, cy, cz + 2, 7.5 + br * 1.6, 7.5 + br * 1.6, rz, lng, (x, y, z) => {
        const a = (x - cx) - (y - cy), h = (z - cz) / rz;
        if (Math.abs(a * 0.11 * s - h + 0.1) < 0.06) return lngD;
        if (a * s < 2 && a * s > -6 && Math.abs(h + 0.3 + a * s * 0.05) < 0.055) return lngD;
        return lng;
      });
    }
    // 横隔膜（ドーム）
    const apex = 20 - drop;
    S.ell(0, 0, 6, 25 + br, 25 + br, apex - 6, mus, (x, y, z) => {
      if (z < 6) return null;
      if (z > apex - 0.45) return ten;
      if (z < 8.2) return ten;
      return Math.sin(Math.atan2(y, x) * 22) > 0.45 ? musD : mus;
    });
    // 息の輪
    if (t >= 24) {
      const q = (t - 24) / 24;
      for (let i = 0; i < 2; i++) {
        const k = q * 1.6 - i * 0.5;
        if (k < 0 || k > 1) continue;
        const r = 2.5 + k * 7;
        for (let j = 0; j < 32; j++) {
          const a = j * TAU / 32;
          S.dot([-1 + Math.cos(a) * r, -1 + Math.sin(a) * r, 58 + k * 7], Math.sin(a) < 0 ? WHITE : C("#b8e4ff"));
        }
      }
    } else {
      const k = t / 24;
      for (const s of [-1, 1]) S.spark([-1 + s * (12 - k * 10), -1 - s * (12 - k * 10), 64 - k * 8], 1, BL);
    }
    // 上下の矢印
    const dir = t < 24 ? -1 : 1;
    for (const s of [-1, 1]) {
      const p = [20 * s, -20 * s, 6 + (t % 8 < 4 ? 0 : dir)];
      for (let k = 0; k < 4; k++) S.dot(p, ORG, undefined, 0, -dir * k);
      for (let k = 0; k < 3; k++) { S.dot(p, ORG, undefined, -k, -dir * (3 - k)); S.dot(p, ORG, undefined, k, -dir * (3 - k)); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return diaphragm_muscle_iso;
},
function(){
const yut_sticks_iso = (() => {
  // 棒投げ遊びのユンノリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49.5, K = 0.627; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bd = ramp("#ecd09c"), bdD = ramp("#b08858"), dotR = ramp("#b0302c"), dotB = ramp("#7a4a2c"), wd = ramp("#ac6a34"), wdD = ramp("#844624"),
    fl = ramp("#f6e2ae", 0.4), mark = flat("#8a2820"), cy = ramp("#34bcd4"), cyD = ramp("#1c86a8"), YE = C("#ffe070");
  const spots = [];
  for (let i = 0; i <= 5; i++) {
    const k = -20 + i * 8, big = i % 5 === 0;
    spots.push([k, -20, big], [k, 20, big]);
    if (i > 0 && i < 5) spots.push([-20, k, false], [20, k, false]);
  }
  for (const k of [-12, -6, 6, 12]) spots.push([k, k, false], [k, -k, false]);
  spots.push([0, 0, true]);
  function build(t, S) {
    S.box(0, 0, 2.5, 27, 27, 2.5, bdD);
    S.box(0, 0, 6, 25, 25, 1, bd, (x, y, z) => {
      if (z < 6.9) return bd;
      for (const [a, b, big] of spots) if (Math.hypot(x - a, y - b) < (big ? 3.2 : 2)) return big ? dotR : dotB;
      return bd;
    });
    // 駒
    const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 42 ? 1 : 0;
    const k = t < 6 ? 1 - t / 6 : hop;
    const x = -12 + 30 * k, y = 20, z = 7 + Math.sin(k * Math.PI) * 14;
    S.cyl(x, y, z, z + 3, 4.6, 3.8, cyD);
    S.cyl(x, y, z + 3, z + 8, 3.2, 1.6, cy);
    S.ell(x, y, z + 10, 3.2, 3.2, 3.2, cy);
    // 宙を舞う四本の棒
    const u = t < 30 ? t / 30 : 1;
    const land = [[-14, 2, 0.15, 1], [-6, -8, 1.3, 0], [6, 2, 0.5, 1], [6, -14, -0.5, 1]];
    land.forEach(([lx, ly, la, face], i) => {
      const h = 4 * u * (1 - u);
      const px = lx + Math.sin(u * Math.PI) * (i - 1.5) * 3, py = ly - Math.sin(u * Math.PI) * (i - 1.5) * 2;
      const pz = 10 + h * (32 - (i % 2) * 7);
      const a = la + (u < 1 ? u * TAU * (i % 2 ? -1 : 1) * (1 + (i > 1)) : 0);
      const up = u < 1 && u > 0 ? Math.floor(u * 10 + i) % 2 === 0 : face === 1;
      const dx = Math.cos(a) * 9, dy = Math.sin(a) * 9;
      S.rod([px - dx, py - dy, pz], [px + dx, py + dy, pz], 3, 3, up ? fl : wd, (hx, hy, hz) => {
        if (!up) return hx > 1.6 ? wd : wdD;
        if (hx < -0.4) return wd;
        const m = ((hz - 4.5) % 4.5 + 4.5) % 4.5 - 2.25;
        return hz > 2 && hz < 16 && Math.abs(Math.abs(m) - Math.abs(hy)) < 0.75 && Math.abs(m) < 1.8 ? mark : fl;
      });
    });
    if (t >= 30 && t < 36) {
      S.spark([-24, 16, 26], t < 33 ? 2 : 1, YE);
      S.spark([18, -22, 28], t < 33 ? 2 : 1, YE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yut_sticks_iso;
},
function(){
const booth_seat_iso = (() => {
  // 喫茶店のボックス席　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 52.5, K = 0.719; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const lea = ramp("#c02c30"), leaH = ramp("#e04a40"), leaD = ramp("#781228"), wd = ramp("#8a4828"), wdH = ramp("#b46c38"), gld = ramp("#ffcb3d"),
    shade1 = ramp("#ffc040", 0.3), shade2 = ramp("#ffe478", 0.2), cup = ramp("#f4f0ff"), cof = flat("#8a4828"), STEAM = C("#e8e4f8"), YE = C("#ffe478");
  function build(t, S) {
    const sink = 2 * (1 - Math.cos(t * TAU / 24)) / 2, lit = t % 48 >= 4;
    const bench = (s, dip) => {
      const bx = 22 * s;
      S.box(bx - 1 * s, 0, 4.5, 8, 15, 4.5, wd, (x, y, z) => (z < 1.6 ? leaD : Math.abs(z - 5) < 2.4 && Math.abs(y) < 12 ? wdH : wd));
      const low = s > 0 ? 8 : 0;
      S.box(bx + 7.5 * s, 0, 17 - low / 2, 2.5, 15, 17 - low / 2, wd);
      // 座面と背の革
      S.box(bx - 1.5 * s, 0, 11.2 - dip * 0.5, 7.5, 14, 2.6 - dip * 0.5, lea, (x, y, z) => (z > 13 - dip * 1.5 && Math.abs(y) < 9 && dip > 0.8 ? lea : leaH));
      S.box(bx + 4 * s, 0, 23.5 - low / 2, 2.2, 14, 10 - low / 2, lea, (x, y, z) => {
        const a = ((y + 21) % 7) - 3.5;
        if (Math.abs(a) < 0.6) return leaD;
        if (Math.abs(z - 27 + low * 0.7) < 0.9 && Math.abs(Math.abs(a) - 3.4) < 0.9) return gld;
        return lea;
      });
      S.rod([bx + 5 * s, -14.5, 34 - low], [bx + 5 * s, 14.5, 34 - low], 3.2, 3.2, leaH);
    };
    bench(-1, sink);
    // 卓
    S.cyl(0, 0, 0, 1.5, 7, 7, wd);
    S.cyl(0, 0, 1.5, 17, 2.2, 2.2, wd);
    S.box(0, 0, 18.5, 9.5, 13, 1.6, wdH);
    // ランプ
    S.cyl(-1, -4, 20, 22, 4.2, 3.4, gld);
    S.cyl(-1, -4, 22, 32, 1.1, 1.1, gld);
    S.cyl(-1, -4, 31, 40, 7.5, 3.8, lit ? shade2 : shade1);
    S.cyl(-1, -4, 40, 42, 1.4, 1.4, gld);
    // コーヒーと湯気
    S.cyl(2, 6, 20, 24.5, 2.8, 3.2, cup, (x, y, z) => (z > 24.4 && Math.hypot(x - 2, y - 6) < 2.3 ? cof : cup));
    S.chain([[2, 9, 23.5], [2, 10.5, 22.5], [2, 9, 21.5]], 0.7, 0.7, cup);
    for (let k = 0; k < 5; k++) S.dot([2 + Math.sin((k + t / 4) * 1.5708), 6 - Math.sin((k + t / 4) * 1.5708), 26 + k * 1.4], STEAM);
    bench(1, 2 - sink > 1.5 ? 1 : 0);
    if (lit) S.spark([-1, -4, 51], t % 16 < 8 ? 2 : 1, C("#ffd040"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return booth_seat_iso;
},
function(){
const egg_cream_soda_iso = (() => {
  // 泡立つエッグクリーム　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 38, OY = 66.5, K = 0.793; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const gls = ramp("#c8e4f8", 0.4), glsH = ramp("#eefaff", 0.3), coc = ramp("#86462a"), cocL = ramp("#ac6838"), tan = ramp("#e4bc90"),
    tanD = ramp("#c89468"), foam = ramp("#f4eef2", 0.3), foamD = ramp("#d8ccd8", 0.3), sil = ramp("#b4c0d8"), BUB = C("#fff0d8"), BL = C("#9cd4ff");
  function build(t, S) {
    const a = t * TAU / 24, rise = (1 - Math.cos(t * TAU / 48)) / 2, sx = Math.cos(a) * 4, sy = Math.sin(a) * 4;
    S.cyl(0, 0, 0, 4, 12.5, 11.5, gls);
    S.cyl(0, 0, 4, 46, 11.5, 16, coc, (x, y, z) => {
      if (z > 45.9) return foam;
      const q = Math.atan2(y, x), rib = Math.floor(q * 5.1 + 40) % 3 === 0;
      if (Math.abs(q - 1.85) < 0.1 && z < 42) return glsH;
      if (Math.abs(q - 0.05) < 0.07 && z < 38) return gls;
      if (z > 39) return rib ? glsH : gls;
      if (z > 27 + 2 * Math.sin(q * 4 - a)) return rib ? tan : tanD;
      return rib || z < 8 ? cocL : coc;
    });
    for (let i = 0; i < 7; i++) {
      const z = 9 + ((t * 0.5 + i * 7) % 24), q = -0.1 + (i * 11 % 17) / 9;
      const r = 11.5 + (z - 4) * 4.5 / 42;
      S.dot([Math.cos(q) * r, Math.sin(q) * r, z], i % 2 ? C("#e4bc90") : BUB, 2);
    }
    // 泡
    const h = rise * 5;
    S.ell(0, 0, 46, 15.8, 15.8, 6, foam);
    [[-8, 4, 0.4], [6, -8, 0.5], [8, 6, 0.3], [-6, -7, 0.3]].forEach(([x, y, k], i) => S.ell(x, y, 49 + h * k, 7.5, 7.5, 6, i % 2 ? foam : foamD));
    S.ell(0, 0, 52 + h, 9.5, 9.5, 8, foam);
    for (const [x, y] of [[9, 9], [13, 1], [2, 13]]) S.ell(x, y, 44.5, 2.6, 2.6, 2.4, foamD);
    // 長いさじ
    const top = [14 + sx, -10 + sy, 71];
    S.rod([-sx * 0.5, -sy * 0.5, 40], top, 1.4, 1.4, sil);
    S.ell(top[0], top[1], top[2] + 1.5, 2.6, 2.6, 2.6, sil);
    for (const [x, y, z] of [[4, 6, 59], [11, -2, 55], [-6, 10, 54], [7, 11, 52]]) S.dot([x, y, z + h * 0.5], WHITE, 7);
    if (t % 24 < 12) S.spark([-16, 12, 60], t % 24 < 6 ? 2 : 1, BL);
    else S.spark([16, -16, 36], t % 24 < 18 ? 2 : 1, BL);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return egg_cream_soda_iso;
},
function(){
const jumping_jack_puppet_iso = (() => {
  // 紐引き手足人形　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 68.5, K = 0.841; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 4;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d8303a"), blu = ramp("#3470d8"), yel = ramp("#ffc43a"), skin = ramp("#ffc79c", 0.4), sh = ramp("#86462a"),
    ink = flat("#251728"), cheek = flat("#ff8a80"), mouth = flat("#a31a30"), cream = ramp("#fff4dc", 0.35), STR = C("#c89058");
  function build(t, S) {
    const u = (t % 24) / 24;
    const o = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : u < 0.85 ? 1 - (u - 0.55) / 0.3 : 0;
    const e = o * o * (3 - 2 * o);
    // 板（正面は+y側の面）。xz平面で手足を動かす
    const plank = (a, b, w, y, mat) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * w, nz = dx / l * w;
      S.fpr(y - 2, y + 2, [[a[0] + nx, a[1] + nz], [a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz]], mat);
    };
    const disc = (x, z, r, y0, y1, mat, pat) => S.rod([x, y0, z], [x, y1, z], r, r, mat, pat);
    const limb = (sx, sz, ang, l1, l2, y, c1, c2, tip) => {
      const m = [sx + Math.sin(ang) * l1, sz - Math.cos(ang) * l1], q = [m[0] + Math.sin(ang) * l2, m[1] - Math.cos(ang) * l2];
      plank([sx, sz], m, 3, y, c1);
      plank(m, q, 2.6, y, c2);
      disc(q[0], q[1], 3.4, y - 2.4, y + 2.4, tip);
      disc(m[0], m[1], 1.5, y, y + 3, yel);
      disc(sx, sz, 1.8, y, y + 3.4, yel);
    };
    S.line([0, 0, 66], [0, 0, 73], STR);
    S.line([0, 3, 26], [0, 3, 6 - e * 6], STR);
    S.ell(0, 3, 4 - e * 6, 2, 2, 2.6, red);
    for (const s of [-1, 1]) {
      const c1 = s < 0 ? red : blu, c2 = s < 0 ? blu : red;
      limb(s * 4.5, 27, s * (0.08 + 0.82 * e), 9, 9, -1.5, c1, c2, sh);
      limb(s * 8.5, 43, s * (0.3 + 1.85 * e), 9, 8, -2.6, c2, c1, skin);
    }
    // 胴
    S.fpr(-3, 3, [[-10, 24], [10, 24], [8, 45], [-8, 45]], red, (x, y, z) => {
      if (z < 27) return yel;
      if (y > 2.9 && Math.hypot(x, ((z - 29) % 5) - 2) < 1.6 && z > 29 && z < 42) return yel;
      return x < 0 ? red : blu;
    });
    // 襟
    for (let i = -2; i <= 2; i++) S.fpr(2, 5, [[i * 4.4 - 2.6, 46], [i * 4.4 + 2.6, 46], [i * 4.4, 40]], i % 2 ? yel : cream);
    // 顔
    disc(0, 53, 9.5, -3, 4, skin, (lx, ly, lz) => {
      if (lz < 6.9) return skin;
      const x = -ly, z = lx;
      if (Math.abs(Math.abs(x) - 3.4) < 1 && Math.abs(z - 1.6) < 1.7) return ink;
      if (Math.hypot(x, z + 1.4) < 1.8) return red;
      if (Math.abs(Math.abs(x) - 6) < 1.7 && Math.abs(z + 2.4) < 1.2) return cheek;
      if (Math.abs(z + 5.4 - x * x * 0.14) < 0.75 && Math.abs(x) < 4) return mouth;
      return skin;
    });
    // 帽子と鈴
    const bob = e * 2.4 * Math.sin(t * TAU / 8);
    for (const s of [-1, 1]) {
      const c = s < 0 ? red : blu;
      S.fpr(-3, 2.5, [[0, 58], [s * 8, 58], [s * 15, 63], [s * 11, 67], [0, 65]], c);
      plank([s * 13, 65], [s * 16, 57 + bob], 1.6, -0.3, c);
      S.ell(s * 16, 0, 54.5 + bob, 3, 3, 3, yel);
      S.dot([s * 16, 3, 53.5 + bob], OUT, 4);
    }
    S.fpr(-3.5, 4.8, [[-9, 58.5], [9, 58.5], [8, 61.5], [-8, 61.5]], yel);
    if (e > 0.9) { S.spark([-23, 8, 12], 2, C("#ffd040")); S.spark([23, -8, 12], 2, C("#ffd040")); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return jumping_jack_puppet_iso;
},
function(){
const kabaddi_raid_iso = (() => {
  // カバディの攻め込み　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 53.5, K = 0.704; // 原点の画面位置と拡大率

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]);
      b = Math.min(b, p[1]); e = Math.max(e, p[1]);
      c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function tr(m, t, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? tr(curM, curT, o.c) : o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順は自動でそろえる）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    xf(M, pivot) { // pivot を中心に M で回す。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], q = tr(M, [0, 0, 0], p);
      curM = M; curT = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // y方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { // x方向に厚みを持つ板（pts は yz）
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 任意の向きの円柱。模様の座標は lx=上向き側, lz=軸方向
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 0.01;
      w = [w[0] / l, w[1] / l, w[2] / l];
      const h = Math.abs(w[2]) < 0.95 ? [0, 0, 1] : [1, 0, 0], d = h[0] * w[0] + h[1] * w[1] + h[2] * w[2];
      let u = [h[0] - d * w[0], h[1] - d * w[1], h[2] - d * w[2]];
      const m = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const oM = curM, oT = curT;
      curM = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]; curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（脚・尾・ひも）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { return [Math.round(OX + K * (x - y) - 0.5), Math.round(OY + K * ((x + y) * 0.5 - z) - 0.5)]; },
    // 以下は立体の上に1ドットで重ねる描き込み。bias を省くと常に手前、指定すると奥行きを判定
    dot(p, c, bias, dx, dy) { const q = S.proj(p[0], p[1], p[2]); over.push([q[0] + (dx || 0), q[1] + (dy || 0), c, bias === undefined ? 1e9 : p[0] + p[1] + p[2] + bias]); },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        over.push([Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), c, bias === undefined ? 1e9 : da + (db - da) * k + bias]);
      }
    },
    spark(p, r, c) {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c : WHITE;
        S.dot(p, v, undefined, k, 0); S.dot(p, v, undefined, 0, k);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]), wk = kk * dz;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const ex = ux + zb * dx, ey = uy + zb * dy, er = w0 + wk * zb;
      if (zb < 1e8 && er >= 0 && ex * ex + ey * ey <= er * er) { // 端のふた
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else { // 側面：ふたの範囲にある交点のうち手前のもの
        const A = dx * dx + dy * dy - wk * wk, B = ux * dx + uy * dy - wk * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A;
        const ok = (v) => v >= za && v <= zb && w0 + wk * v >= 0;
        s = Math.max(s1, s2);
        if (!ok(s)) s = Math.min(s1, s2);
        if (!ok(s)) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + wk * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C2 = x * x + y * y + z * z - 1, D = B * B - A * C2;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 5;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const sk1 = ramp("#d4834c"), sk2 = ramp("#e49a64"), org = ramp("#ee6c20"), blu = ramp("#2c5cc4"), mat = ramp("#d89c60"), matH = ramp("#ecbc80"),
    matD = ramp("#8a5434"), trunk = ramp("#342844"), hair1 = ramp("#2c1c24"), hair2 = ramp("#442014"), white = flat("#ffffff"), ink = flat("#251728"), YE = C("#ffd040");
  function build(t, S) {
    const step = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const reach = step(0, 16) * (1 - step(24, 30));
    const jump = t >= 24 && t < 38 ? Math.sin((t - 24) / 14 * Math.PI) : 0;
    const back = step(24, 33) * (1 - step(38, 48));
    const grab = step(10, 26) * (1 - step(32, 46));
    S.box(0, 0, 1.5, 30, 18, 1.5, matD);
    S.box(0, 0, 4, 29, 17, 1, mat, (x, y, z) => (Math.abs(x) < 1.7 ? white : Math.abs(Math.abs(y) - 13) < 0.8 ? white : matH));
    const fighter = (X, Y, z0, f, shirt, skin, hand, lean, hair) => {
      const P = (fx, side, z) => [X + f * fx, Y + side, z0 + z];
      // 脚（奥は後ろに伸ばし、手前は踏み込む）
      S.chain([P(0, -3, 13), P(-6, -4, 9), P(-10, -4, 2)], 2.9, 2.2, skin);
      S.ell(X - f * 9, Y - 4, z0 + 1.3, 3, 2.2, 1.5, skin);
      S.chain([P(1, 3, 13), P(8, 4, 11), P(8, 4, 2)], 3.2, 2.2, skin);
      S.ell(X + f * 9.5, Y + 4, z0 + 1.3, 3, 2.2, 1.5, skin);
      S.ell(X, Y, z0 + 13.5, 5, 5.4, 3.8, trunk);
      const top = P(2 + lean * 3, 0, 24 - lean * 3);
      S.chain([P(0, 0, 15), top], 5.4, 6.6, shirt, (x, y, z) => (Math.abs(z - (z0 + 18)) < 0.9 ? white : shirt), 1.6);
      const hx = X + f * (6 + lean * 4), hy = Y + 0.5, hz = z0 + 34 - lean * 4;
      S.ell(hx, hy, hz, 5.8, 5.8, 5.8, skin, (x, y, z) => {
        const dx = (x - hx) * f, dy = y - hy, dz = z - hz;
        if (dz > 2.6 || (dx < -1.5 && dz > -2.5)) return hair;
        if (dz > 1.2 && dz <= 2.6) return shirt;
        const fx = f > 0 ? 1 : 0.35, fy = f > 0 ? 0.6 : 1, l = Math.hypot(fx, fy), fwd = (dx * fx + dy * fy) / l, side = (dy * fx - dx * fy) / l;
        if (fwd > 3 && Math.abs(Math.abs(side) - 2.3) < 0.9 && dz > -1.6 && dz < 1) return ink;
        return skin;
      });
      // 腕（手前側は相手へ伸ばす）
      S.chain([P(3, -5, 22), P(-3, -8, 17), P(2, -9, 14)], 2.1, 1.7, skin);
      const elbow = P(8 + hand * 3, 8, 17 + hand * 2), tip = P(13 + hand * 8, 6, 19 + hand * 4);
      S.chain([P(2, 6.5, 23), elbow], 2.1, 1.9, skin);
      S.ell(X + f * 2, Y + 5.5, z0 + 23, 3, 3, 3, shirt);
      S.chain([elbow, tip], 1.9, 1.7, skin);
      S.ell(tip[0] + f, tip[1], tip[2], 2.5, 2.3, 2.5, skin);
    };
    const jz = 5 + jump * 11;
    fighter(-17 - back * 4 + reach * 3, 3, jz, 1, org, sk1, reach, reach, hair1);
    fighter(19 - grab * 3, -3, 5, -1, blu, sk2, grab, grab * 0.6, hair2);
    if (jump > 0.2) {
      for (let i = 0; i < 3; i++) S.line([-19 + i * 5, 3, jz - 3], [-19 + i * 5, 3, jz - 3 - jump * 6], WHITE);
    }
    if (t >= 16 && t < 28) S.spark([1, 1, 34], t % 4 < 2 ? 3 : 2, YE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kabaddi_raid_iso;
}
]);
