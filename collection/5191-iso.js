window.pixelBatch("5191-iso",[
function(){
const gerenuk_iso = (() => {
  // 首長ガゼルのジェレヌク　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 38.5, OY = 56.2, K = 0.773;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#c4662e", 0.5), furD = ramp("#93461f"), white = ramp("#fff2dc", 0.3), hoof = ramp("#4a3430"), horn = ramp("#76564a");
  const bark = ramp("#85573a"), leafA = ramp("#35883a"), leafB = ramp("#63b444"), grass = ramp("#b4a050"), soil = ramp("#9a6a40");
  const ink = hex("#251728");
  function build(t, S) {
    const ph = t * TAU / N, chew = Math.floor(t / 4) % 2, reach = Math.sin(ph) * 1.2;
    S.box(2, 0, -2, 23, 14, 2, soil, (x, y, z, nx, ny, nz) => (nz > 0.9 || z > -1.2 ? grass : soil));
    // 木
    S.chain([[19, -6, 0], [20, -6, 32], [19, -6, 52]], 3.8, 2.6, bark, (x, y, z) => ((Math.floor(z * 0.45 + x * 0.6) % 5) ? bark : hoof), 1.2);
    S.chain([[19, -6, 42], [13, -3, 50], [9, -1, 54]], 1.7, 1.1, bark);
    const leaf = (x, y, z, r, k) => {
      const d = Math.sin(ph * 2 + k) * 0.7;
      S.ell(x + d, y - d, z, r, r, r * 0.75, k % 2 ? leafB : leafA, (lx, ly, lz) => ((Math.abs(Math.floor(lx) * 3 + Math.floor(lz) * 5 + Math.floor(ly) * 7) % 9) ? (k % 2 ? leafB : leafA) : leafB));
    };
    leaf(18, -6, 58, 7.4, 0); leaf(14, -12, 52, 6, 1); leaf(23, -2, 49, 5.4, 2); leaf(12, -5, 61, 5, 3); leaf(10, 0, 55, 3.6, 4);
    // 後ろ脚で立つ
    for (const sg of [-1, 1]) {
      const y = sg * 4.4;
      S.chain([[-8, y, 24], [-2, y * 1.1, 16], [-10, y * 1.2, 8], [-7, y * 1.2, 2]], 3.4, 1.4, sg < 0 ? furD : fur, null, 0.9);
      S.ell(-6, y * 1.2, 1.6, 2.6, 2, 1.8, hoof);
    }
    // しっぽ
    const tail = Math.sin(ph * 3) * 2;
    S.chain([[-12, 0, 27], [-16, tail * 0.5, 24], [-16.5, tail, 18]], 2.2, 1, furD);
    S.ball([-16.5, tail, 17], 1.3, hoof);
    // 胴（斜めに起こす）
    const belly = (x, y, z) => (x - z * 0.55 > -14.5 && z < 34 ? white : fur);
    S.chain([[-8, 0, 25], [-4, 0, 30], [1, 0, 35]], 7.6, 6.2, fur, belly, 1.4);
    // 前脚（幹にかける）
    S.chain([[1, -5, 33], [11, -7, 33], [16, -7, 39]], 2.2, 1.3, furD, null, 0.9);
    S.ell(16.4, -7, 39.6, 1.8, 1.8, 2, hoof);
    S.chain([[1, 5, 32], [9, 4, 27], [13, -1, 24]], 2.4, 1.3, fur, null, 0.9);
    S.ell(14, -2, 24, 2, 2, 1.8, hoof);
    // 長い首
    const H = [10 + reach, 1, 55 + reach * 0.5];
    S.chain([[0, 0, 36], [4, 0.6, 44], [H[0] - 2, H[1], H[2] - 3]], 4.4, 2.6, fur, (x, y, z, nx) => (nx > 0.72 ? white : fur), 0.9);
    // 耳と角
    const ear = [0, 0, 1.4, 3, 1.4, 0, 0, 0][Math.floor(t / 3) % 8];
    for (const sg of [-1, 1]) {
      S.chain([[H[0] - 1, sg * 2, H[2] + 3], [H[0] - 4, sg * 2.6, H[2] + 8], [H[0] - 2.4, sg * 3, H[2] + 11]], 1.3, 0.7, horn, null, 0.7);
      S.chain([[H[0] - 2, sg * 3.4, H[2] + 1], [H[0] - 5, sg * 10, H[2] + 4 - ear]], 2.4, 0.9, fur, null, 0.7);
    }
    S.line([H[0] - 1.6, 6, H[2] + 3.2], [H[0] - 3.4, 8.6, H[2] + 4.6 - ear], hex("#f0a090"), 4);
    // 頭と鼻先
    S.ball(H, 5, fur);
    S.chain([[H[0] + 2, H[1], H[2] - 0.6], [H[0] + 9, H[1] + 0.6, H[2] - 2.6 - chew * 0.5]], 3.4, 2, fur, (x, y, z) => (z < H[2] - 3 ? white : fur), 0.8);
    for (const sg of [-1, 1]) {
      S.ell(H[0] + 2.6, H[1] + sg * 3.8, H[2] + 1, 2.2, 1.6, 2.2, white);
      S.dot([H[0] + 3.4, H[1] + sg * 5.2, H[2] + 1.8], ink, 2, 2, 2);
    }
    S.ball([H[0] + 10.6, H[1] + 0.6, H[2] - 2.2], 1.1, hoof);
    S.ell(H[0] + 10, H[1] + 2, H[2] - 5 - chew, 2.6, 2.2, 1.4, leafB);
    // 落ち葉
    const p = t / N;
    S.dot([16 + Math.sin(p * 10) * 3, 5, 44 - p * 40], hex("#63b444"), 2, 2, 20);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gerenuk_iso;
},
function(){
const red_eyed_frog_iso = (() => {
  // アカメアマガエル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40.5, OY = 41.9, K = 0.932;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const green = ramp("#3cb834", 0.55), greenL = ramp("#72dc40", 0.45), lf = ramp("#267a42", 0.5), vein = ramp("#4aa850"), belly = ramp("#f4f0c8", 0.3);
  const eyeR = ramp("#e01c1c", 0.45), orange = ramp("#f88a18", 0.42), blue = ramp("#2c62d4"), black = flat("#1a0c14"), yel = flat("#ffe86a");
  const mouth = hex("#0f4a30");
  function build(t, S) {
    const ph = t * TAU / N, breathe = (Math.sin(ph * 3) + 1) / 2;
    const d = t % 24, lid = d === 18 || d === 22 ? 0.5 : d >= 19 && d <= 21 ? 1 : 0;
    // 葉
    S.vpr(-3, 0, [[-23, -8], [-12, -21], [8, -22], [24, -12], [28, 8], [22, 22], [4, 25], [-14, 18]], lf, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return lf;
      if (Math.abs(x - y) < 1) return vein;
      const s = (x + y) * 0.5;
      return Math.abs(((s + Math.abs(x - y) * 0.45) % 10 + 10) % 10 - 5) < 0.6 && Math.abs(x - y) < 24 ? vein : lf;
    });
    S.chain([[24, 22, -1], [31, 27, -1]], 1.8, 1.4, vein);
    // 前向き（少し左手前向き）
    S.rot(Rz(-0.32), [0, 0, 0]);
    // 後ろ脚
    for (const sg of [-1, 1]) {
      S.chain([[sg * 8, -6, 7], [sg * 18, -2, 11], [sg * 17, 6, 3]], 4.6, 2.8, green, null, 1.2);
      S.chain([[sg * 16, -1, 7], [sg * 17, 4, 4]], 3, 2.4, blue, (x, y, z) => ((Math.floor(y * 0.7) % 3) ? blue : yel), 1);
      for (const [x, y] of [[23, 9], [21, 13], [16, 13]]) {
        S.chain([[sg * 17, 6, 2.6], [sg * x, y, 1.4]], 1.3, 1, orange);
        S.ball([sg * x, y, 1.6], 1.9, orange);
      }
    }
    // 胴と頭
    S.ell(0, -3, 10, 12, 12, 9.4, green, (x, y, z) => (Math.abs(x) > 8 && z < 11 ? ((Math.floor(z * 0.7 + 20) % 3) ? blue : yel) : green));
    S.ell(0, 3, 17, 14, 11, 9, green, (x, y, z) => (z < 14.4 && y > 8 ? belly : z > 22 ? greenL : green));
    // のど
    S.ell(0, 9, 9 - breathe * 0.6, 7 + breathe * 2.4, 5 + breathe * 2, 4.6 + breathe * 2, belly);
    // 口
    S.path([[-12, 9, 17], [-8, 12, 15], [0, 14, 14.4], [8, 12, 15], [12, 9, 17]], mouth, 4);
    for (const sg of [-1, 1]) S.dot([sg * 2.2, 14, 18], mouth, 1, 1, 6);
    // 大きな赤い目
    for (const sg of [-1, 1]) {
      const E = [sg * 9.4, 5, 24];
      S.ball([E[0], E[1] - 2.4, E[2] + 0.4], 7, green);
      S.ball([E[0] * 1.04, E[1] + 1.6, E[2] + 1], 6, eyeR, (x, y, z) => {
        const lx = x - E[0] * 1.04, lz = z - E[2] - 1;
        if (lid && lz > 6 - lid * 12.4) return lz < 7 - lid * 12.4 ? lf : greenL;
        if (Math.abs(lx - Math.sin(ph) * 0.6) < 1.15 && Math.abs(lz) < 4.8) return black;
        return eyeR;
      });
      if (lid < 1) S.dot([E[0] - 2.6, E[1] + 8, E[2] + 3.6], WHITE, 2, 2, 6);
    }
    // 前脚と橙の指
    for (const sg of [-1, 1]) {
      S.chain([[sg * 11, 4, 11], [sg * 13, 11, 6], [sg * 9, 14, 2.6]], 3, 2, green, null, 1);
      for (const [x, y] of [[14, 19], [9, 20.5], [4.6, 18]]) {
        S.chain([[sg * 9, 14, 2], [sg * x, y, 1.4]], 1.3, 1, orange);
        S.ball([sg * x, y, 1.7], 1.9, orange);
      }
    }
    S.off();
    // 露
    S.ball([22, -6, 2.4 + Math.sin(ph) * 0.6], 2.8, ramp("#8fd0f8", 0.3));
    S.dot([23, -5, 5], WHITE, 1, 1, 8);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return red_eyed_frog_iso;
},
function(){
const pistol_shrimp_iso = (() => {
  // テッポウエビ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 37.7, OY = 47.6, K = 0.756;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const shell = ramp("#e0562c", 0.55), shellD = ramp("#a82c1c"), band = ramp("#f8ead4", 0.34), sand = ramp("#dcb878", 0.4), sandD = ramp("#c09c60");
  const eye = flat("#251728"), bub = ramp("#a8e0ff", 0.3), bubW = flat("#ffffff");
  function build(t, S) {
    const ph = t * TAU / N, phase = t % 24;
    const open = phase < 12 ? Math.min(1, phase / 8) : 0;
    const snap = phase >= 12 ? (phase - 12) / 12 : -1;
    const bob = Math.sin(ph * 2) * 0.8;
    // 砂地
    S.box(4, 3, -2.6, 25, 18, 2.6, sand, (x, y, z, nx, ny, nz) => ((Math.abs(Math.floor(x * 1.3) * 7 + Math.floor(y * 1.1) * 11) % 17) ? sand : sandD));
    const stripes = m => (x, y, z) => ((((x + z * 0.45) % 7) + 7) % 7 < 1.6 ? band : m);
    // 脚
    for (let k = 0; k < 4; k++) {
      const x = -10 + k * 5, w = Math.sin(ph * 4 + k * 1.3);
      for (const sg of [-1, 1]) S.chain([[x, sg * 4, 9 + bob], [x - 1 + w, sg * 10, 8], [x + 1 + w, sg * 11.5, 1]], 1.4, 0.9, shellD, null, 0.8);
    }
    // 尾扇
    for (const sg of [-1, 0, 1]) S.chain([[-19, 0, 8 + bob], [-25 + Math.abs(sg) * 2, sg * 7, 3]], 1.8, 3, sg ? shellD : shell, stripes(shell), 0.9);
    // 腹の節と頭胸部
    for (const [x, z, r] of [[-18, 9, 4.6], [-13, 13, 5.6], [-7, 15.6, 6.6], [0, 15, 7.6]]) S.ball([x, 0, z + bob], r, shell, stripes(shell));
    S.ell(7, 0, 14 + bob, 9, 7.4, 7.4, shell, stripes(shell));
    S.chain([[12, 0, 19 + bob], [19, 0, 19.6 + bob]], 2, 0.6, shellD);
    // 目と触角
    for (const sg of [-1, 1]) {
      S.ball([13.6, sg * 4.4, 19.8 + bob], 2.2, eye);
      S.dot([14, sg * 5, 22 + bob], WHITE, 1, 1, 5);
      const w = Math.sin(ph) * 3 * sg;
      S.path([[13, sg * 2, 20 + bob], [12, sg * 7, 34], [0, sg * 12 + w, 40], [-12, sg * 14 + w, 36]], hex("#c8401c"), 3);
    }
    // 小さいはさみ
    S.chain([[6, -6, 12 + bob], [11, -12, 8], [17, -12, 8]], 2, 1.6, shellD, null, 0.9);
    S.chain([[17, -12, 9], [23, -11, 9.6]], 2, 0.6, shell);
    S.chain([[17, -12, 6.6], [22, -11, 5]], 1.6, 0.6, shellD);
    // 大きいはさみ（体の手前へ大きく突き出す）
    S.chain([[6, 6, 11 + bob], [9, 13, 9], [15, 15, 11]], 2.8, 3, shellD, stripes(shellD), 1.1);
    const gap = open * 10;
    S.chain([[17, 15, 8], [26, 14, 5.4], [36, 11, 6.4]], 4.4, 1.4, shellD, null, 0.9);
    S.chain([[16, 15, 14], [25, 14, 15 + gap * 0.6]], 6, 7, shell, stripes(shell), 0.9);
    S.chain([[25, 14, 15 + gap * 0.6], [32, 12.4, 13 + gap], [37, 11, 9 + gap]], 6, 1.6, shell, (x, y, z) => (z < 10 + gap * 0.8 ? band : shell), 0.9);
    // 衝撃の泡
    if (snap >= 0) {
      if (snap < 0.25) S.spark([39, 10, 8], 4, WHITE, hex("#62bcf0"));
      if (snap < 0.75) {
        const r = 5 + snap * 16;
        for (let k = -8; k <= 8; k++) {
          const a = k * 0.13;
          const p = [32 + Math.cos(a) * r * 0.62, 9 - Math.cos(a) * r * 0.45 + Math.sin(a) * r * 0.35, 10 + Math.sin(a) * r];
          S.dot(p, hex("#2a7ac8"), snap < 0.45 ? 2 : 1, 1, 60);
        }
      }
      for (const [x, y, z, r] of [[9, -12, 4, 3], [12, -8, 10, 2.6], [6, -16, 16, 2.2], [5, -12, 24, 1.8]]) {
        const rr = r * (1 - snap * 0.5);
        S.ball([34 + x * snap, 8 + y * snap, 9 + z * snap], rr, bub);
        S.dot([34 + x * snap - 0.5, 8 + y * snap + rr, 9 + z * snap + rr * 0.6], WHITE, 1, 1, 6);
      }
    } else {
      for (const [x, y, k] of [[20, -10, 0], [8, -12, 0.5]]) {
        const p = (t / 24 + k) % 1;
        S.ball([x + Math.sin(p * 7), y, 24 + p * 14], 1.8, bub);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pistol_shrimp_iso;
},
function(){
const lantern_bug_iso = (() => {
  // 長鼻のビワハゴロモ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 52.5, OY = 69.2, K = 0.959;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bark = ramp("#86593a"), barkD = ramp("#5e3c28"), moss = ramp("#76a840"), red = ramp("#d02428", 0.5), yel = ramp("#ffb41c", 0.4);
  const green = ramp("#1e8a64", 0.5), greenL = ramp("#3cba74", 0.4), cream = flat("#f4e8c8"), spot = flat("#ffe650"), black = flat("#251728");
  const blue = flat("#2c56b8"), brown = ramp("#5e3c28"), white = flat("#ffffff");
  function build(t, S) {
    const ph = t * TAU / N, open = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    // 幹
    S.cyl(0, -3, 0, 58, 11, 10, bark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.floor(Math.hypot(x, y + 3) / 2.4) % 2 ? yel : bark;
      const a = Math.floor((Math.atan2(y + 3, x) + 4) * 5.5);
      return (a % 3 === 0 && (Math.floor(z / 9) + a) % 3) ? barkD : bark;
    });
    S.ell(8, 4, 8, 3.4, 3.4, 5, moss);
    S.ell(-7, 5, 50, 3, 3, 4, moss);
    // 脚
    for (const sg of [-1, 1]) {
      S.chain([[sg * 4, 9, 36], [sg * 12, 8, 43], [sg * 13, 5, 40]], 1.2, 1, brown, null, 0.7);
      S.chain([[sg * 4, 9, 30], [sg * 13, 8, 31], [sg * 14, 4, 26]], 1.2, 1, brown, null, 0.7);
      S.chain([[sg * 4, 9, 26], [sg * 11, 9, 17], [sg * 12, 5, 12]], 1.2, 1, brown, null, 0.7);
    }
    // 腹
    S.ell(0, 10, 23, 4.6, 4, 12, yel, (x, y, z) => (Math.floor(z / 3.4) % 2 ? yel : black));
    // 翅（根元を中心に開閉）
    const wing = (sg, ang, len, wid, y, fn) => {
      const rx = sg * 3, rz = 35;
      const ux = sg * Math.sin(ang), uz = -Math.cos(ang), vx = sg * Math.cos(ang), vz = Math.sin(ang);
      const pt = (a, b) => [rx + ux * a * len + vx * b * wid, rz + uz * a * len + vz * b * wid];
      const pts = [pt(0, -0.15), pt(0.3, 0.75), pt(0.75, 1), pt(1, 0.45), pt(0.95, -0.35), pt(0.55, -0.65), pt(0.2, -0.45)];
      S.fpr(y - 0.6, y + 0.6, pts, green, (x, yy, z) => fn(((x - rx) * ux + (z - rz) * uz) / len, ((x - rx) * vx + (z - rz) * vz) / wid, x, z));
    };
    for (const sg of [-1, 1]) {
      if (open > 0.08) {
        wing(sg, 0.2 + open * 1.5, 24, 10 * (0.4 + open * 0.6), 11.6, (a, b) => {
          const e = Math.hypot((a - 0.56) * 24, (b - 0.1) * 9 * open);
          if (open > 0.35) {
            if (e < 1.5) return black;
            if (e < 2.8) return blue;
            if (e < 4.4) return spot;
            if (e < 5.8) return black;
          }
          return a > 0.82 ? black : a > 0.68 ? blue : yel;
        });
      }
      wing(sg, 0.06 + open * 0.55 + open * open * 1.7, 24 + open * 2, 7.6, 14, (a, b, x, z) => {
        const s = [[0.3, 0.2], [0.55, -0.1], [0.62, 0.55], [0.82, 0.15]].some(([sa, sb]) => (a - sa) * (a - sa) * 40 + (b - sb) * (b - sb) * 6 < 0.45);
        if (s) return b > 0.3 ? spot : cream;
        if (a > 0.86) return yel;
        return (Math.abs(Math.floor(x) * 2 + Math.floor(z) * 3) % 11 === 0) ? greenL : b > 0.45 ? greenL : green;
      });
    }
    // 胸と頭
    S.ell(0, 12, 35, 5.6, 4.6, 6, greenL);
    S.ell(0, 12, 43, 5, 4.4, 4.2, yel);
    for (const sg of [-1, 1]) {
      S.ball([sg * 5, 12.6, 43], 2.6, brown);
      S.dot([sg * 5.6, 15, 44.4], WHITE, 1, 1, 5);
      S.chain([[sg * 4, 13, 39.6], [sg * 8.4, 13, 38]], 1.2, 1, red);
    }
    // 反り上がる長い鼻
    const nod = Math.sin(ph * 2) * 1.6;
    S.chain([[0, 13, 46], [-1, 15, 54], [2, 16, 61], [8 + nod, 15, 65]], 2.8, 1.4, red, (x, y, z) => ((Math.floor(z / 3) % 4) ? red : cream), 0.8);
    S.ball([8.6 + nod, 15, 65.4], 1.8, spot);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lantern_bug_iso;
},
function(){
const bun_cha_iso = (() => {
  // 炭火焼き肉のブンチャー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 48.7, K = 0.723;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const china = ramp("#e8ecf8", 0.34), blue = ramp("#3a68a4"), sauce = ramp("#d68a28", 0.4), sauceL = flat("#f2b84c");
  const meat = ramp("#9a4018", 0.5), meatL = ramp("#c8601e"), char = flat("#4a1e14"), noodle = ramp("#fbf8ee", 0.24), noodleD = ramp("#d8d0c0", 0.3);
  const herb = ramp("#38983c"), herbL = ramp("#76cc4c"), stick = ramp("#c4853c"), mat = ramp("#b88450"), matD = ramp("#946436");
  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, -2, 27, 20, 2, mat, (x, y, z, nx, ny, nz) => (nz > 0.9 && ((Math.floor(y) % 4) + 4) % 4 === 0 ? matD : mat));
    // 麺と香草の皿
    const P = [-12, 0];
    S.cyl(P[0], P[1], 0, 3, 11, 14, china, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.hypot(x - P[0], y - P[1]) > 11.6 ? blue : china));
    // 香草の山
    for (const [x, y, z, r, m] of [[-18, -5, 7, 4.6, herb], [-13, -9, 8, 4, herbL], [-21, 2, 6, 3.6, herbL], [-12, -4, 11, 3.4, herb], [-17, -8, 10, 3, herbL]]) {
      S.ell(x, y, z, r, r, r * 0.8, m, (lx, ly, lz) => (Math.abs(lx - x + (ly - y)) < 0.8 ? herbL : m));
    }
    // 米麺の山
    S.ell(-9, 3, 4, 8.4, 8.4, 5, noodle, (x, y, z) => ((Math.floor(z * 1.1 + Math.sin(x * 0.8 + y * 0.5) * 2.4) % 3 + 3) % 3 ? noodle : noodleD));
    // 甘酢だれの鉢
    const B = [12, 4];
    S.cyl(B[0], B[1], 0, 2, 7.4, 7.4, blue);
    S.cyl(B[0], B[1], 1.6, 13, 8.6, 14, china, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - B[0], y - B[1]);
      if (nz > 0.9) return d > 12 ? china : d < 5 && x < B[0] && y > B[1] ? sauceL : sauce;
      if (z > 6 && z < 9.4) return (z > 7 && z < 8.6 && Math.floor(Math.atan2(y - B[1], x - B[0]) * 7 + 30) % 2) ? china : blue;
      return china;
    });
    // 焼き肉
    for (const [x, y, rx] of [[18, 2, 4.6], [10, 11, 4], [19, 9, 3.6], [13, -2, 4]]) {
      S.ell(x, y, 13.4, rx, rx * 0.8, 2.4, meat, (lx, ly, lz) => ((Math.floor((lx - ly) * 0.55 + 40) % 3) ? (lz > 14.6 ? meatL : meat) : char));
    }
    S.ball([8, 3, 13.6], 1.4, ramp("#ff8a30"));
    S.ball([16, 6, 13.8], 1.2, herbL);
    // 箸で麺を持ち上げて浸ける
    const c = (1 - Math.cos(ph)) / 2;
    const dip = Math.max(0, (c - 0.6) / 0.4);
    const tip = [-9 + c * 20, 3 + c * 1, 22 + Math.sin(c * Math.PI) * 14 - dip * 4];
    const bottom = c < 0.3 ? 8 : Math.max(13.4, tip[2] - 17);
    for (let k = -2; k <= 2; k++) {
      const sw = Math.sin(ph * 3 + k) * 1.6;
      S.chain([[tip[0] + k * 0.6, tip[1] - k * 0.6, tip[2]], [tip[0] + k * 2 + sw, tip[1] - k * 1.2, (tip[2] + bottom) / 2], [tip[0] + k * 1.5, tip[1] - k, bottom + Math.abs(k) * 0.6]], 1, 0.9, noodle, null, 0.8);
    }
    S.ell(tip[0], tip[1], tip[2], 3.6, 3.6, 2.6, noodle);
    for (const [dx, dy] of [[-1.6, -0.6], [1.6, 1.2]]) S.chain([[tip[0] + dx, tip[1] + dy, tip[2] - 0.5], [tip[0] + dx + 9, tip[1] + dy - 9, tip[2] + 14]], 0.9, 1.3, stick, null, 0.8);
    // 湯気
    for (let k = 0; k < 2; k++) {
      const p = (t / 24 + k * 0.5) % 1;
      if (p > 0.85) continue;
      for (let j = 0; j < 8; j++) {
        const w = Math.sin((j + p * 12) * 0.9) * 1.4;
        S.dot([20 + k * 2 + w * 0.5, -4 - k * 4 - w * 0.5, 19 + p * 16 + j], hex("#8fb0d8"), 2, 1, 6);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bun_cha_iso;
},
function(){
const feijoada_iso = (() => {
  // 黒豆煮込みフェイジョアーダ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 47.5, K = 0.68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#b05a34", 0.56), clayD = ramp("#7a3420"), broth = ramp("#3a1c24", 0.4), bean = ramp("#44242c", 0.42);
  const saus = ramp("#c23a26", 0.5), fat = flat("#ffc0a0"), peel = ramp("#ff9418", 0.4), pith = flat("#ffea98"), pulp = flat("#ffb52e");
  const china = ramp("#e8ecf8", 0.34), rice = ramp("#fbf8ee", 0.24), leafM = ramp("#58b040"), mat = ramp("#c8a060"), matD = ramp("#a07c44");
  function build(t, S) {
    S.box(2, 2, -2, 27, 23, 2, mat, (x, y, z, nx, ny, nz) => (nz > 0.9 && ((Math.floor(x) % 5) + 5) % 5 === 0 ? matD : mat));
    const P = [-5, -4];
    // 取っ手
    for (const sg of [-1, 1]) S.chain([[P[0] + sg * 14, P[1] - sg * 14, 14], [P[0] + sg * 17.5, P[1] - sg * 17.5, 13], [P[0] + sg * 15, P[1] - sg * 15, 8]], 2.6, 2.4, clayD);
    // 素焼き鍋
    S.cyl(P[0], P[1], 0, 6, 14, 19, clay);
    S.cyl(P[0], P[1], 5.8, 16, 19, 20, clay, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - P[0], y - P[1]);
      if (nz > 0.9) return d > 16.6 ? clay : broth;
      const a = Math.atan2(y - P[1], x - P[0]);
      return z > 9 && z < 11.4 + Math.sin(a * 14) ? clayD : clay;
    });
    // 黒豆
    for (let i = 0; i < 34; i++) {
      const r = Math.sqrt((i + 0.5) / 34) * 14.4, a = i * 2.39996;
      S.ell(P[0] + Math.cos(a) * r, P[1] + Math.sin(a) * r, 16.2, 2.5, 2.5, 1.6, bean);
    }
    // 腸詰め
    for (const [x, y] of [[-12, 0], [1, 3], [3, -10], [-8, -11]]) {
      S.cyl(x, y, 15.6, 19, 3.8, 3.8, saus, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx - x + 1, ly - y + 1) < 1.3 ? fat : saus));
    }
    // 橙の輪切り
    const orange = (x, y, z, r) => {
      S.cyl(x, y, z, z + 2.4, r, r, peel, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.9) return peel;
        const d = Math.hypot(lx - x, ly - y), a = (Math.atan2(ly - y, lx - x) + 7) % (TAU / 6);
        return d > r - 1.2 ? peel : d > r - 2.4 || a < 0.2 || d < 1 ? pith : pulp;
      });
    };
    orange(8, -17, 14.6, 8);
    orange(12, -9, 17, 6.6);
    // ぐつぐつの泡
    for (const [x, y, k] of [[-5, -4, 0], [-10, -7, 9], [-2, 8, 17], [-15, -6, 5]]) {
      const p = (t + k) % 24;
      if (p < 12) {
        const r = 1.2 + p * 0.22;
        S.ball([x, y, 16.6 + p * 0.15], r, bean);
        S.dot([x, y + r * 0.6, 17 + p * 0.15 + r], hex("#f0d8e8"), 1, 1, 4);
      } else if (p < 15) {
        const r = 2.6 + (p - 12) * 1.6;
        for (let a = 0; a < 6; a++) S.dot([x + Math.cos(a * TAU / 6) * r, y + Math.sin(a * TAU / 6) * r, 19], hex("#eea066"), 1, 1, 8);
      }
    }
    // 白飯の小皿
    const R = [14, 14];
    S.cyl(R[0], R[1], 0, 4, 8, 11, china);
    S.ell(R[0], R[1], 4, 9, 9, 6, rice, (x, y, z) => (z < 4 ? null : (Math.abs(Math.floor(x * 1.2) * 5 + Math.floor(y * 1.2) * 7 + Math.floor(z)) % 13 ? rice : china)));
    S.ell(R[0] + 1, R[1], 10.4, 3, 2, 1.2, leafM);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const p = (t / 24 + k / 3) % 1;
      if (p > 0.85) continue;
      for (let j = 0; j < 8; j++) {
        const w = Math.sin((j + p * 14) * 0.8 + k) * 1.8;
        S.dot([P[0] - 10 + k * 8 + w * 0.5, P[1] + 4 - k * 8 - w * 0.5, 23 + p * 16 + j], hex("#9aa8cc"), 2, 1, 4);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return feijoada_iso;
},
function(){
const alfajor_iso = (() => {
  // アルファホール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 39.2, OY = 46.1, K = 0.81;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const cookie = ramp("#eab45a", 0.5), cookieD = ramp("#c2863a"), crumb = ramp("#fbdc9a", 0.4), car = ramp("#c26a1a", 0.52), carL = flat("#ffc870");
  const sugar = flat("#ffffff"), sugarD = flat("#e8e0f0"), plate = ramp("#8cb4e0", 0.4), plateL = ramp("#d8ecfa", 0.3);
  function build(t, S) {
    const ph = t * TAU / N, pull = (1 - Math.cos(ph)) / 2;
    // 皿
    S.cyl(0, 0, -4, 0, 24, 29, plate, (x, y, z, nx, ny, nz) => (nz > 0.9 ? (Math.hypot(x, y) < 23 ? plateL : plate) : plate));
    const dust = (cx, cy, r, m) => (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return (Math.abs(Math.floor(x * 1.7) + Math.floor(y * 1.3) * 3 + Math.floor(z * 2) * 5) % 9) ? m : crumb;
      const h = Math.abs(Math.floor(x * 1.1 + 40) * 13 + Math.floor(y * 1.1 + 40) * 7 + Math.floor(x + 40) * Math.floor(y + 40)) % 9;
      return Math.hypot(x - cx, y - cy) < r - 2 && h < 4 ? (h < 3 ? sugar : sugarD) : crumb;
    };
    const ring = (x, y, z, a) => (lx, ly, lz) => (lz > z + 1.6 ? carL : car);
    // 割れた方（奥）。左の片割れは断面が手前を向く
    const gap = 1.6 + pull * 5.5, BX = 8, BY = -11;
    const half = (sg) => {
      const cx = BX + sg * gap, cy = BY;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const a = (sg > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI * i / 8;
        pts.push([cx + Math.cos(a) * 12, cy + Math.sin(a) * 12]);
      }
      const face = (m, c) => (x, y, z, nx) => (nx > 0.9 ? c : m);
      S.vpr(0, 4.6, pts, cookie, (x, y, z, nx, ny, nz) => (nz > 0.9 ? crumb : nx > 0.9 ? crumb : z < 1.4 ? cookieD : cookie));
      S.vpr(4.6, 8.4, pts, car, face(car, ramp("#8a420e")));
      S.vpr(8.4, 13, pts, cookie, (x, y, z, nx, ny, nz) => (nx > 0.9 ? crumb : dust(cx, cy, 12, cookie)(x, y, z, nx, ny, nz)));
    };
    half(-1);
    half(1);
    // 伸びるキャラメル
    for (const [dy, z, sag] of [[3, 6.6, 3], [8, 6.2, 5]]) {
      const a = [BX - gap, BY + dy, z], b = [BX + gap, BY + dy, z];
      S.chain([a, [BX, BY + dy, z - sag * (1.2 - pull)], b], 1.4, 1.4, car, null, 0.7);
    }
    // かけら
    for (let k = 0; k < 4; k++) {
      const p = (t / 24 + k / 4) % 1;
      S.dot([6 + k * 1.6 + Math.sin(k * 2 + p * 3) * 1.4, 3 - k * 0.6, 10 - p * 9], hex("#c2863a"), 2, k % 2 ? 2 : 1, 4);
    }
    // 丸ごとの一個（手前）
    const C = [-8, 10];
    S.cyl(C[0], C[1], 0, 6, 13.4, 13.8, cookie, (x, y, z, nx, ny, nz) => (nz > 0.9 ? crumb : z < 1.6 ? cookieD : cookie));
    S.cyl(C[0], C[1], 6, 11, 14.4, 14.4, car, ring(0, 0, 6));
    S.chain([[C[0] + 3, C[1] + 14, 8], [C[0] + 3.2, C[1] + 14.6, 5 - pull * 2.6]], 2.4, 2, car, null, 0.7);
    S.cyl(C[0], C[1], 11, 17.4, 13.8, 13, cookie, dust(C[0], C[1], 13, cookie));
    S.line([C[0] - 6, C[1] + 13.4, 9.6], [C[0] + 2, C[1] + 14.2, 9], hex("#ffc870"), 3);
    if (t % 16 < 6) S.spark([-14, 12, 22], t % 16 < 3 ? 2 : 1, WHITE, sugarD[2]);
    if ((t + 8) % 16 < 6) S.spark([16, -12, 20], (t + 8) % 16 < 3 ? 2 : 1, WHITE, sugarD[2]);
    for (let k = 0; k < 7; k++) {
      const p = (t / 48 + k / 7) % 1;
      S.dot([C[0] - 9 + (k * 5) % 17, C[1] - 6 + (k * 7) % 13, 30 - p * 12], hex("#f4f0ff"), 1, 1, 8);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return alfajor_iso;
},
function(){
const shingen_mochi_iso = (() => {
  // きな粉の信玄風もち　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 37.4, OY = 55.9, K = 0.875;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const lac = ramp("#b02c30", 0.52), lacD = ramp("#7a1a20"), kina = ramp("#e8bc58", 0.4), kinaD = ramp("#cc9838"), kinaL = flat("#fff0bc");
  const glass = ramp("#c4dcf4", 0.34), syrup = ramp("#4a2430", 0.5), syrupL = ramp("#8a4a40"), label = ramp("#f0cc90", 0.4), seal = flat("#b02c30");
  const pick = ramp("#e0b470"), tip = ramp("#3a8a44"), petal = flat("#fada88");
  function build(t, S) {
    const ph = t * TAU / N, grow = (1 - Math.cos(ph)) / 2;
    // 四角い器（内側の底と四方の壁）
    S.box(0, 0, 1, 17, 17, 1, lacD);
    const side = (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return lac;
      const u = Math.abs(x) > 16 ? y : x;
      for (const c of [-6, 6]) {
        const d = Math.hypot(u - c, z - 5.6);
        if (d < 1) return kinaD;
        if (d < 3.4 && Math.cos(Math.atan2(z - 5.6, u - c) * 5) > -0.3) return petal;
      }
      return lac;
    };
    S.box(-16, 0, 5, 1.4, 17.4, 5, lac, side);
    S.box(0, -16, 5, 17.4, 1.4, 5, lac, side);
    S.box(16, 0, 5, 1.4, 17.4, 5, lac, side);
    S.box(0, 16, 5, 17.4, 1.4, 5, lac, side);
    // きな粉の敷き詰め
    const grain = (x, y, z) => {
      const h = Math.abs(Math.floor(x * 1.3 + 50) * 7 + Math.floor(y * 1.3 + 50) * 11 + Math.floor(z * 1.6)) % 11;
      return h === 0 ? kinaD : h === 5 ? ramp("#fada88", 0.34) : kina;
    };
    S.box(0, 0, 4, 14.8, 14.8, 2.4, kina, grain);
    // きな粉餅
    for (const [x, y, z, a] of [[-7, -7, 10.6, 0.2], [7, -6, 10.6, -0.3], [-6, 7, 10.6, -0.15], [7, 8, 10.6, 0.35], [0, 0, 13, 0.1]]) {
      S.rot(Rz(a), [x, y, z]);
      S.box(x, y, z, 5.4, 5.4, 4.6, kina, grain);
      S.off();
    }
    // 黒蜜の渦
    const n = 22 + Math.floor(grow * 16);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const a = i * 0.34 + 0.2, r = 0.6 + i * 0.19;
      const p = [Math.cos(a) * r, Math.sin(a) * r, 17.8 - Math.max(0, r - 5) * 0.2];
      if (prev) {
        S.line(prev, p, hex(i % 6 < 2 ? "#a0604c" : "#4a2430"), 14);
        S.line([prev[0] + 0.7, prev[1] + 0.7, prev[2]], [p[0] + 0.7, p[1] + 0.7, p[2]], hex("#2e1420"), 14);
      }
      prev = p;
    }
    // 垂れる蜜
    for (const [x, y, k] of [[-2, 12.6, 0], [12.6, 2, 2.2]]) {
      const l = 3 + Math.sin(ph + k) * 1.4;
      S.chain([[x, y, 15.4], [x * 1.02, y * 1.02, 15.4 - l]], 1, 1.4, syrup, null, 0.6);
    }
    // 爪楊枝
    S.chain([[-7, 7, 14], [-15, 9, 30]], 1, 1, pick);
    S.ball([-15.4, 9.1, 31], 2, tip);
    // 黒蜜の瓶（傾けて注ぐ）
    const tilt = Math.sin(ph) * 0.08;
    const mouth = [4, -6, 31];
    const M = mul(Rz(-Math.PI / 4), mul(Ry(1.02 + tilt), Rz(Math.PI / 4)));
    S.rot(M, [0, 0, 0], mouth);
    S.cyl(0, 0, -0.5, 1.6, 3.6, 3.6, glass);
    S.cyl(0, 0, 1.4, 5, 2.8, 2.8, glass);
    S.cyl(0, 0, 4.6, 9, 3, 7.6, glass, (x, y, z) => (x + y > 1 ? syrup : glass));
    S.cyl(0, 0, 8.6, 22, 7.6, 7.6, syrup, (x, y, z) => {
      if (z > 11.5 && z < 18.5) return Math.hypot((x - y) * 0.71, z - 15) < 2.6 && x + y > 0 ? seal : label;
      return Math.abs(x - y - 0) < 1.2 && x > 0 ? syrupL : z > 20 ? glass : syrup;
    });
    S.off();
    // とろりと流れる黒蜜
    const wob = Math.sin(ph * 4) * 0.8;
    S.chain([[mouth[0] - 0.6, mouth[1] + 0.6, mouth[2] - 1.6], [1 + wob, -2 - wob, 27], [0, 0, 18.4]], 1.5, 1.1, syrup, null, 0.6);
    S.ell(0, 0, 18, 2.6, 2.6, 1, syrup);
    S.dot([0.6, 0.6, 19.4], WHITE, 1, 1, 6);
    const g = (t % 12) / 12;
    S.dot([mouth[0] * (1 - g), mouth[1] * (1 - g), mouth[2] - 2 - g * 11], hex("#a0604c"), 1, 2, 6);
    // こぼれたきな粉
    for (let k = 0; k < 14; k++) S.ball([-16 + (k * 13) % 34, 19 + (k * 5) % 4, 0.6], k % 3 ? 0.8 : 1.3, k % 2 ? kina : kinaD);
    if (t % 24 < 6) S.spark([-7, -4, 18], t % 24 < 3 ? 2 : 1, WHITE, kinaL[2]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shingen_mochi_iso;
},
function(){
const couscous_plate_iso = (() => {
  // 野菜のクスクス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 39.2, OY = 54.4, K = 0.81;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rim = ramp("#2e72ae", 0.5), china = ramp("#d6ecfa", 0.3), grain = ramp("#fcd848", 0.38), grainD = ramp("#eab428"), grainL = ramp("#fff09a", 0.3);
  const squash = ramp("#ff8c24", 0.45), skinG = ramp("#3a9038"), carrot = ramp("#e86414", 0.5), pea = ramp("#e0b068", 0.46);
  const zuc = ramp("#3a9038"), zucIn = flat("#fff09a"), herb = ramp("#80c850"), wood = ramp("#c48a44"), sauce = ramp("#e06010", 0.4), dot = flat("#ffb860");
  function build(t, S) {
    const ph = t * TAU / N;
    // 皿
    S.cyl(0, 0, -5, 0, 20, 29, rim, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz < 0.9) return rim;
      return d > 27 ? china : d > 23 ? (((Math.floor(Math.atan2(y, x) * 18 / Math.PI) % 2) + 2) % 2 && d > 24 && d < 26 ? china : rim) : china;
    });
    // 粒の山
    S.ell(0, 0, 0, 21, 21, 17, grain, (x, y, z) => {
      if (z < 0) return null;
      const h = Math.abs(Math.floor(x * 1.15 + 50) * 7 + Math.floor(y * 1.15 + 50) * 11 + Math.floor(z * 1.15) * 5 + Math.floor(x + 50) * Math.floor(y + 50)) % 7;
      return h === 0 ? grainL : h === 3 ? grainD : grain;
    });
    // かぼちゃ
    S.rot(Rz(0.4), [-7, 12, 11]);
    S.box(-7, 12, 11.6, 6.4, 4.6, 4.6, squash, (x, y, z) => (y > 15.2 || z < 8.2 ? skinG : squash));
    S.off();
    S.rot(Rz(-0.5), [-12, -4, 15]);
    S.box(-12, -4, 15, 4.6, 4.6, 4, squash, (x, y, z) => (x < -15 ? skinG : squash));
    S.off();
    // 人参
    S.chain([[-2, 4, 19], [18, 12, 9]], 4.8, 2, carrot, (x, y, z) => ((((x + y * 0.4) % 6) + 6) % 6 < 0.9 ? ramp("#c04808") : carrot), 0.9);
    S.ball([-3, 3.6, 19.6], 3, skinG);
    // ズッキーニ
    for (const [x, y, z] of [[15, -2, 11], [6, 17, 8]]) {
      S.cyl(x, y, z, z + 3.6, 5, 5, zuc, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.9) return zuc;
        const d = Math.hypot(lx - x, ly - y);
        return d > 3.8 ? zuc : d < 2 && Math.cos(Math.atan2(ly - y, lx - x) * 3) > 0.3 ? herb : zucIn;
      });
    }
    // ひよこ豆
    for (const [x, y, z] of [[2, 12, 15], [13, 6, 14], [-14, 9, 8], [-3, 21, 3], [17, 13, 3], [21, -2, 3], [8, -9, 15], [-1, 1, 18], [13, 17, 3], [-20, 6, 3]]) {
      S.ball([x, y, z], 2.9, pea);
      S.dot([x, y + 1.6, z + 2.4], hex("#fff0c0"), 1, 1, 3);
    }
    // 香草
    for (const [x, y, z] of [[3, -3, 18], [10, 12, 14], [-9, 4, 17]]) {
      S.ell(x, y, z, 2.8, 2, 1.6, herb);
      S.ell(x + 2, y - 2, z + 1.4, 1.8, 2.4, 1.4, skinG);
    }
    // お玉と汁
    const sw = Math.sin(ph) * 2.4;
    const L = [-2 + sw, -14 - sw, 36 + Math.cos(ph)];
    S.chain([[L[0] + 4, L[1] - 4, L[2] + 1], [L[0] + 13, L[1] - 11, L[2] + 8]], 1.5, 1.8, wood);
    S.ell(L[0], L[1], L[2], 6.6, 6.6, 4.6, wood, (x, y, z, nx, ny, nz) => (z > L[2] + 2.6 ? (Math.hypot(x - L[0], y - L[1]) < 4.6 ? sauce : wood) : wood));
    const flow = Math.sin(ph * 4) * 0.8;
    const end = [-4, 0, 17];
    S.chain([[L[0] - 2, L[1] + 5, L[2] + 1], [L[0] - 3 + flow, L[1] + 11 - flow, L[2] - 3], end], 1.8, 1.3, sauce, null, 0.7);
    // しぶきと粒のつや
    for (let k = 0; k < 6; k++) {
      const p = (t / 12 + k / 6) % 1, sg = k % 2 ? 1 : -1, r = p * (4 + (k % 3) * 2);
      S.dot([end[0] + sg * r, end[1] - sg * r * 0.6, end[2] + 2 + Math.sin(p * Math.PI) * 4 - p * 2], hex(p < 0.5 ? "#ff8c24" : "#e06010"), 1, 1, 8);
    }
    [[-14, 2, 13], [8, 2, 17], [-2, 15, 12], [17, -8, 9], [-6, -10, 16]].forEach((q, k) => {
      const p = (t + k * 8) % 24;
      if (p < 6) S.spark(q, p === 2 || p === 3 ? 2 : 1, WHITE, hex("#fff09a"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return couscous_plate_iso;
},
function(){
const holter_monitor_iso = (() => {
  // ホルター心電計　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 66.4, K = 0.959;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#d4daea", 0.46), side = ramp("#98a2c0", 0.5), bez = ramp("#2a2c44"), lcd = flat("#0c2a24"), grid = flat("#165040");
  const green = flat("#20c060"), greenL = flat("#8cffb0"), belt = ramp("#484c70"), hole = flat("#737c9c"), btn = ramp("#737c9c");
  const cols = ["#d8303a", "#f0b414", "#20b860", "#2c6ad8", "#5a5e80"].map(c => ramp(c, 0.46));
  const pad = ramp("#f4f6fc", 0.36), rimC = ramp("#c6cce0", 0.42);
  const wave = [0, 0, 0, 1, 2, 1, 0, 0, -2, 7, -4, 0, 0, 2, 2, 1];
  function build(t, S) {
    const beat = t % 16, on = beat < 4;
    // 腰のベルト
    S.box(0, -3, 8, 27, 1.6, 4.6, belt, (x, y, z) => ((((x % 4) + 4) % 4 < 1 && z > 6.6 && z < 9.4) ? hole : belt));
    // 記録器（厚みのある小箱）
    S.fpr(-6, 6, [[-12, 0], [12, 0], [14, 2], [14, 29], [12, 31], [-12, 31], [-14, 29], [-14, 2]], body, (x, y, z, nx, ny, nz) => {
      if (ny < 0.9) return nz > 0.6 ? body : side;
      if (x >= -11 && x <= 11 && z >= 12 && z <= 28) {
        if (x < -9.8 || x > 9.8 || z < 13.4 || z > 26.6) return bez;
        const col = Math.floor(x + 10);
        const w = 19 + wave[(col + t) % 16] * 0.9, w2 = 19 + wave[(col + t + 15) % 16] * 0.9;
        if (z >= Math.min(w, w2) - 0.6 && z <= Math.max(w, w2) + 0.6) return x > 7 ? greenL : green;
        return ((col % 5) === 0 || Math.abs(z - 19) < 0.5) ? grid : lcd;
      }
      return body;
    });
    // ボタンと緑の灯
    S.ell(-8, 6.4, 6.4, 3, 1.4, 3, btn);
    S.box(0, 6.4, 6.4, 3.4, 1, 2, side);
    S.ell(8.4, 6.6, 6.4, 3, 1.8, 3, on ? green : grid);
    if (on) {
      S.dot([7.6, 8.6, 7.6], WHITE, 1, 1, 6);
      const r = beat < 2 ? 4.6 : 5.8;
      for (let a = 0; a < 8; a++) S.dot([8.4 + Math.cos(a * TAU / 8) * r, 7.6, 6.4 + Math.sin(a * TAU / 8) * r], beat < 2 ? greenL[2] : green[2], 1, 1, 8);
    }
    // 導線と電極
    const leads = [
      { e: [-25, 34], c: [-25, 16], o: [-10, 31] },
      { e: [-17, 50], c: [-7, 40], o: [-5, 31] },
      { e: [1, 56], c: [-4, 44], o: [0, 31] },
      { e: [18, 50], c: [8, 40], o: [5, 31] },
      { e: [27, 34], c: [27, 16], o: [10, 31] }
    ];
    leads.forEach((l, i) => {
      const sw = Math.sin(t * TAU / 24 + i * 1.3) * 1.4;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10, v = 1 - u;
        pts.push([v * v * l.o[0] + 2 * u * v * (l.c[0] + sw) + u * u * l.e[0], 1, v * v * l.o[1] + 2 * u * v * l.c[1] + u * u * (l.e[1] - 3)]);
      }
      S.box(l.o[0], 0, 32, 1.6, 2, 1.6, btn);
      S.chain(pts, 1.2, 1.2, cols[i], null, 0.8);
      if (beat < 11) S.dot([pts[beat][0], 2.6, pts[beat][2] + 0.6], WHITE, 1, 1, 4);
      S.ell(l.e[0], 1, l.e[1], 5.4, 1.8, 5.4, rimC);
      S.ell(l.e[0], 2, l.e[1], 4, 1.8, 4, pad);
      S.ell(l.e[0], 3.6, l.e[1], 2.2, 1.6, 2.2, cols[i]);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return holter_monitor_iso;
}
]);
