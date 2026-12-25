window.pixelBatch("4141-iso",[
function(){
const moxa_cupping_iso = (() => {
  // お灸　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 59.1, K = 0.812;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const skin = five("#8a5248", "#c48870", "#eeb494", "#ffd2b4", "#ffead8"), paper = five("#8a6a58", "#c4a084", "#f0d0a8", "#ffe8c8", "#fff8e8");
const moxa = five("#4a2a1e", "#6b4024", "#9a6a34", "#bc8c48", "#e0b870"), speck = flat("#5a3424"), band = ramp("#d02432");
const glowA = five("#c02418", "#e0481c", "#ff7a24", "#ffb040", "#fff09a"), glowB = five("#4a101c", "#6e1424", "#a3162a", "#c83434", "#e86a50");
function build(t, S, ph) {
  // 肌色の台
  S.cyl(0, 0, 0, 5, 26, 27, skin);
  S.cyl(0, 0, 5, 8, 27, 24, skin);
  [[-11, -11, 1], [-9, 13, 0], [13, -9, 2]].forEach(([x, y, k]) => {
    const glow = (Math.sin(ph * 3 + k * 2.1) + 1) / 2;
    S.cyl(x, y, 8, 14, 7.4, 7.4, paper, (lx, ly, lz) => (lz > 10 && lz < 12.4 ? band : paper));
    S.cyl(x, y, 14, 27, 6, 1.4, moxa, (lx, ly, lz) => (Math.sin(lx * 3.1 + lz * 1.7) * Math.sin(ly * 2.7 - lz * 2.3) > 0.42 ? speck : moxa));
    S.ell(x, y, 27, 3, 3, 3, glow > 0.5 ? glowA : glowB);
    if (glow > 0.6) {
      S.dot([x, y, 27], "#ff9c32", -4, -1);
      S.dot([x, y, 27], "#ff9c32", 4, -1);
      S.dot([x, y, 33], "#ffcb3d");
    }
    // くねる細い煙
    for (let j = 0; j < 24; j++) {
      const sx = Math.sin(j * 0.33 - ph * 2 + k) * Math.min(3.5, j * 0.3);
      if (j < 15 || (j + t) % 3 !== 0) {
        const p = [x, y, 32 + j];
        S.dot(p, "#8a86a8", Math.round(sx) - 1, 0);
        S.dot(p, "#ffffff", Math.round(sx), 0);
        S.dot(p, j < 10 ? "#d3d9ec" : "#a3aac6", Math.round(sx) + 1, 0);
      }
    }
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moxa_cupping_iso;
},
function(){
const knee_brace_iso = (() => {
  // 膝サポーター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39.6, OY = 63.4, K = 0.793;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const knit = five("#0e0a16", "#1c1828", "#302c40", "#4a4660", "#807c9a"), knitL = five("#1c1828", "#322e44", "#48445e", "#66627e", "#9a98b4");
const blue = five("#12265c", "#2448a0", "#3672d0", "#5ca4ec", "#b0dcff"), blueD = five("#0e1840", "#1f2a63", "#2f52a8", "#3f86d8", "#8fc4f0");
const skin = five("#8a5248", "#c48870", "#eeb494", "#ffd2b4", "#ffead8"), inside = flat("#141020"), edge = flat("#c2ecff"), hook = five("#4a4668", "#8a8eb0", "#c8cee4", "#eceffa", "#ffffff");
function build(t, S, ph) {
  const sq = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
  const rad = (z) => {
    const base = z > 30 ? 14.5 + 3.5 * Math.sin((z - 30) / 26 * Math.PI / 2) : 14.5 + 2.2 * Math.sin((30 - z) / 30 * Math.PI) - (30 - z) * 0.03;
    const d = Math.min(Math.abs(z - 45), Math.abs(z - 13));
    return base - (d < 8 ? sq * 2.4 * (1 - d / 8) : 0);
  };
  const A = Math.PI * 0.29; // 膝皿の開口の向き
  const cloth = (lx, ly, lz, nx, ny, nz) => {
    const r = Math.hypot(lx, ly);
    if (nz > 0.9 && lz > 55) return r < rad(56) - 2.6 ? inside : blue;
    let an = Math.atan2(ly, lx) - A;
    const u = an * 16.5, v = lz - 29.5, d = Math.hypot(u, v * 1.05);
    if (d < 7) return d < 2.2 && u < -0.5 && v > 0.5 ? edge : skin;
    if (d < 11.2) return Math.abs(d - 9.4) < 0.7 && ((Math.atan2(v, u) * 2.6 + 20) % 1) < 0.45 ? edge : d < 8.2 ? blueD : blue;
    if (lz > 53 || lz < 4) return ((an * 9 + 60) % 1) < 0.3 ? blueD : blue;
    if (Math.abs(Math.abs(an) - 1.12) < 0.2) return blue;
    return ((Math.floor(an * 11 + 40) + Math.floor(lz / 2)) & 3) === 0 ? knitL : knit;
  };
  for (let z = 0; z < 56; z += 2) S.cyl(0, 0, z, z + 2, rad(z), rad(z + 2), knit, cloth);
  // 固定帯
  for (const z of [45, 13]) {
    const r = rad(z) + 1.6;
    S.cyl(0, 0, z - 4, z + 4, r, r + (z > 30 ? 0.7 : -0.4), knitL, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) return Math.hypot(lx, ly) < r - 1.6 ? null : knit;
      return Math.abs(Math.abs(lz - z) - 2.8) < 0.7 ? knit : knitL;
    });
    const a = A + 0.55 - sq * 0.16;
    S.push(Rz(a), [0, 0, 0]);
    S.box(r + 0.4, 0, z, 1.4, 5.5, 3, knit, (lx, ly) => (Math.abs(ly - 2) < 0.8 ? blue : knit));
    S.box(r + 0.8, -4.6, z, 1.6, 1.4, 3.6, hook);
    S.pop();
  }
  // 安心の緑の光
  const r = sq > 0.85 ? 3 : sq > 0.45 ? 2 : 1, tw = Math.floor(t / 4) % 2;
  S.spark([-24, 16, 30], sq > 0.45 ? r : 1 + tw, "#3cb45a", "#d6f5a0");
  S.spark([16, -24, 38], Math.max(1, r - 1), "#3cb45a", "#d6f5a0");
  S.spark([22, -18, 14], sq > 0.45 ? r : tw, "#8fdc6a");
  S.spark([-18, 22, 8], Math.max(1, r - 1), "#8fdc6a");
  if (sq > 0.45) S.spark([-18, 16, 54], r - 1, "#8fdc6a", "#d6f5a0");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return knee_brace_iso;
},
function(){
const eyeball_section_iso = (() => {
  // 眼球の断面　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43.6, OY = 67.2, K = 0.908;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const sclera = five("#6f6f92", "#a3aac6", "#dde2f2", "#ffffff", "#ffffff"), vein = flat("#ec3d3c"), veinD = flat("#a3162a");
const rimW = flat("#ffffff"), rimS = flat("#d3d9ec"), choroid = flat("#d83440"), retina = flat("#f0a030"), pink = flat("#ff8a78"), vitre = flat("#ffd8e0"), vitreL = flat("#ffeef0"), disc = flat("#ffdc55");
const iris = flat("#3f86d8"), irisL = flat("#8fd4f4"), irisD = flat("#1f2a63"), black = flat("#141020"), white = flat("#ffffff");
const nerve = five("#8a5412", "#cf8d1e", "#ffcb3d", "#ffe46a", "#fffbd0"), muscle = ramp("#a86a48");
const lens = five("#2f52a8", "#6fbcf0", "#c2ecff", "#ffffff", "#ffffff");
function build(t, S, ph) {
  const p = (1 - Math.cos(ph)) / 2, R = 23, Z = 27;
  // 視神経
  S.chain([[-10, -17, 20], [-9, -28, 14], [-6, -33, 8]], 5.4, 4, nerve, null, 1.2);
  S.chain([[-13, -18, 17], [-13, -28, 10], [-10, -32, 6]], 1.2, 1, veinD, null, 0.9);
  // 眼球（右半分を切り開く）
  const d = [-0.42, 0.66, 0.62], dl = Math.hypot(...d);
  S.cut(0, 0, Z, R, R, R, [1, 0, 0, 2], sclera, (x, y, zz) => {
    const z = zz - Z;
    if (x > 1.9) {
      const r = Math.hypot(y, z);
      if (r > 20.6) return y > 15 ? irisL : rimW;
      if (r > 18.6) return y > 14 ? iris : choroid;
      if (r > 16.8) return y > 14 ? iris : retina;
      // 網膜の血管と視神経乳頭
      if (Math.hypot(y + 13, z + 5) < 2.8) return disc;
      if (y < -2 && r > 8 && (Math.abs(z + 5 - (y + 13) * 0.7 - Math.sin(y * 0.6) * 1.4) < 0.8 || Math.abs(z + 5 + (y + 13) * 0.55 - Math.sin(y * 0.5)) < 0.7)) return vein;
      return Math.hypot(y - 2, z - 3) < 8 ? vitreL : r > 15.4 ? pink : vitre;
    }
    const c = (x * d[0] + y * d[1] + z * d[2]) / dl / R;
    if (c > 0.82) {
      const rad = Math.acos(Math.min(1, c)) * R;
      const e = [x / R - d[0] / dl, y / R - d[1] / dl, z / R - d[2] / dl];
      if (rad < 3 + p * 3.6) return Math.hypot(rad - 1) < 9 && e[2] > 0.06 && e[0] < 0 ? white : black;
      if (rad < 4 + p * 3.6) return irisD;
      if (c < 0.845) return irisD;
      return ((Math.atan2(e[2], e[0] + e[1]) * 4.5 + 30) % 1) < 0.4 ? irisL : iris;
    }
    const wave = Math.sin(x * 0.32 + z * 0.2) * 4;
    if (c < 0.7 && (Math.abs(z - 6 - wave) < 0.8 && x < -3 || Math.abs(z + 10 + wave * 0.6) < 0.8 && y > -6 || Math.abs(y + 4 - Math.sin(z * 0.4) * 3) < 0.8 && z > 8)) return vein;
    return sclera;
  });
  // 水晶体と毛様体
  for (const z of [10.5, -10.5]) S.ell(2.4, 14, Z + z, 1.6, 2.4, 2.4, muscle);
  S.ell(2.6, 13.5, Z, 2.8, 4.4 - p * 0.6, 8.6 - p * 1.4, lens);
  S.dot([6, 14, Z + 4], "#ffffff");
  // 視線の光
  if (t % 24 < 12) S.spark([8, -18, 54], t % 24 < 6 ? 2 : 1, "#6fbcf0");
  else S.spark([-16, 24, 6], t % 24 < 18 ? 2 : 1, "#6fbcf0");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return eyeball_section_iso;
},
function(){
const waving_hand_iso = (() => {
  // バイバイの手　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39.1, OY = 65, K = 0.863;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const skin = five("#8a4a3a", "#c47c60", "#eeac88", "#ffcca8", "#ffe8d4"), crease = flat("#c47c60"), nail = five("#a8605c", "#d8948c", "#ffc0b8", "#ffdcd4", "#ffffff");
const blue = five("#12265c", "#2448a0", "#3672d0", "#5ca4ec", "#b0dcff"), blueD = five("#0e1840", "#1f2a63", "#2f52a8", "#3f86d8", "#8fc4f0"), blueL = ramp("#5ca4ec"), gold = ramp("#ffcb3d", 0.45);
function build(t, S, ph) {
  const s = Math.sin(ph * 2);
  S.push(Ry(s * 0.3), [0, 0, 13]);
  // 指
  const finger = (a, b, r, w) => {
    S.chain([a, b], r + 0.3, r, skin, null, 1);
    S.ell(b[0], b[1] + r * 0.72, b[2] - 0.4, r * 0.55, r * 0.5, r * 0.85, nail);
  };
  finger([-8.5, 0, 33], [-13, 0, 51], 3.4);
  finger([-2.8, 0, 35], [-3.6, 0, 58], 3.6);
  finger([3.2, 0, 35], [6, 0, 56], 3.5);
  finger([8.6, 0, 32], [15.5, 0, 47], 3);
  S.chain([[-6, 1, 18], [-15.5, 2, 26], [-19.5, 2, 34]], 5, 3.4, skin, null, 1);
  // 手のひら
  S.ell(0, 0, 27, 12.6, 5.4, 12.6, skin, (lx, ly, lz) => {
    const a = Math.abs(lz - (25 + (lx + 4) * (lx + 4) * -0.06 + 3)), b = Math.abs(lz - (32 - lx * 0.25));
    return (lx < 3 && lz < 30 && a < 0.6) || (lx > -5 && lx < 10 && b < 0.6) ? crease : skin;
  });
  S.cyl(0, 0, 13, 22, 8, 9, skin);
  // 青い袖口
  S.cyl(0, 0, 0, 11, 13, 10.4, blue);
  S.cyl(0, 0, 11, 17, 11.4, 11.4, blue, (lx, ly, lz) => (lz > 15.6 ? blueL : lz < 12.4 ? blueD : blue));
  S.ell(6.5, 9.6, 14, 2.2, 2.2, 2.2, gold);
  S.pop();
  // 動きの弧線
  const arc = (side, r, a0, a1) => {
    let prev = null;
    for (let a = a0; a <= a1 + 0.001; a += (a1 - a0) / 6) {
      const p = [side * Math.cos(a) * r * 0.8, -side * Math.cos(a) * r * 0.15, 16 + Math.sin(a) * r];
      if (prev) S.line(prev, p, "#3f86d8", 2);
      prev = p;
    }
  };
  if (s < -0.25) { arc(1, 41, 0.55, 1.05); arc(1, 35, 0.66, 0.94); }
  else if (s > 0.25) { arc(-1, 41, 0.55, 1.05); arc(-1, 35, 0.66, 0.94); }
  else { arc(1, 41, 0.6, 0.85); arc(-1, 41, 0.6, 0.85); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return waving_hand_iso;
},
function(){
const mermaid_tail_iso = (() => {
  // 人魚の尾びれ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 37.2, OY = 60.1, K = 0.802;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const sea = five("#12555f", "#1d8a8a", "#2fb4a2", "#5cd8c0", "#c8fbe8"), seaD = five("#0c3c48", "#12555f", "#1d8a8a", "#2fb4a2", "#9cecd4"), shine = flat("#c8fbe8");
const fin = five("#1d8a8a", "#48ccb8", "#7ce8d4", "#b8f8ec", "#ffffff"), finR = five("#12555f", "#1d8a8a", "#2fb4a2", "#5cd8c0", "#9cecd4");
const water = five("#1f3c80", "#2f62b8", "#3f8ad8", "#6fbcf0", "#c2ecff"), waterD = flat("#2f62b8"), foam = five("#4a88c8", "#a8dcfc", "#e8f8ff", "#ffffff", "#ffffff");
function build(t, S, ph) {
  const s = Math.sin(ph * 2);
  const J = [s * 3, -s, 35 - Math.abs(s) * 2];
  // 水面
  S.cyl(0, 0, 0, 3.6, 24, 25, water, (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.9) return water;
    const d = Math.hypot(lx - 2, ly);
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((t + k * 16) % 48) * 0.34;
      if (Math.abs(d - r) < 0.8) return foam;
    }
    return d < 9 ? waterD : water;
  });
  // 尾
  const spine = bez([7, -5, 2], [15, -6, 24], [-7 + s * 2, 3, 18], J, 22);
  const scales = (lx, ly, lz) => {
    const row = Math.floor(lz / 3.6), u = (((lx - ly) + (row & 1) * 3) % 6 + 6) % 6, v = lz - row * 3.6;
    const edge = 0.9 + Math.abs(u - 3) * 0.45;
    if (v < edge && v > edge - 1.1) return seaD;
    return v > edge && v < edge + 0.8 && Math.abs(u - 3) < 0.8 ? shine : sea;
  };
  for (let i = 0; i <= 22; i++) S.ell(spine[i][0], spine[i][1], spine[i][2], 8.6 - i * 0.26, 8.6 - i * 0.26, 8.6 - i * 0.26, sea, scales);
  // 扇形の尾びれ
  for (const [dir, k] of [[-1, 0], [1, 0.7]]) {
    const flap = Math.sin(ph * 2 - k) * 0.13;
    const pat = (lx, ly, lz) => {
      const x = Math.abs(lx - J[0]), z = lz - J[2], d = Math.hypot(x, z);
      if (d > 7 && ((Math.atan2(z, x) * 6 + 30) % 1) < 0.2) return finR;
      return d > 19 ? (Math.floor(x + z) % 2 ? fin : finR) : d > 12 ? fin : sea;
    };
    const P = (u, v) => [J[0] + dir * u, J[2] + v];
    S.push(Ry(-dir * flap), J);
    S.pry(J[1] - 1.3, J[1] + 1.3, [P(0, -3), P(10, 2), P(15, 14), P(7, 12), P(0, 3)], fin, pat);
    S.pry(J[1] - 1.3, J[1] + 1.3, [P(8, 1), P(20, 6), P(25, 19), P(15, 16), P(9, 8)], fin, pat);
    S.pop();
  }
  S.ell(J[0], J[1], J[2], 3.8, 3.4, 3.4, sea);
  // 尾の付け根の泡
  [[2, 4, 3], [8, 2, 3.4], [12, -3, 3.2], [13, -9, 2.6], [-2, 1, 2.4]].forEach(([x, y, r], i) => {
    S.ell(x, y, 3.6 + ((Math.floor(t / 4) + i) % 2), r, r, r * 0.7, foam);
  });
  for (let i = 0; i < 8; i++) S.dot([-17 + i * 4.6 + (t % 12 < 6 ? 0 : 1), 12 - (i % 3) * 3 + (i > 4 ? -4 : 0), 3.8], "#ffffff");
  // 水滴
  [[10, -9, 12, -10, 24, 0], [0, 6, -18, 6, 20, 8], [11, -8, 8, -14, 16, 16], [0, 7, -12, 12, 14, 30], [12, -8, 4, -18, 26, 36]].forEach(([x, y, vx, vy, vz, off]) => {
    const u = ((t + off) % 24) / 24;
    S.puff([x + vx * u, y + vy * u, 6 + vz * 4 * u * (1 - u)], u < 0.7 ? 1.7 : 1.1, "#c2ecff", "#3f86d8");
  });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mermaid_tail_iso;
},
function(){
const tardigrade_iso = (() => {
  // クマムシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39.1, OY = 49.9, K = 0.863;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const body = five("#2a4a90", "#4a7cc8", "#80b4ec", "#aad4fc", "#e8f8ff"), bodyD = five("#1f2a63", "#32589c", "#5288cc", "#78aae0", "#b0d8f8"), fold = five("#24408a", "#3c6cb8", "#66a0e0", "#90c4f4", "#d0ecff");
const claw = five("#8a86a8", "#c2c6da", "#eceefa", "#ffffff", "#ffffff"), black = flat("#251728"), white = flat("#ffffff"), pink = ramp("#ff8ab0", 0.35), mouth = ramp("#b03a68");
const moss = five("#14402f", "#1f7a4a", "#3cae58", "#8fdc6a", "#d6f5a0"), mossD = flat("#1f7a4a"), mossL = flat("#8fdc6a");
function build(t, S, ph) {
  const bob = Math.sin(ph * 4) * 0.7;
  const speck = (lx, ly, lz) => {
    const h = Math.sin(lx * 1.3 + ly * 0.9) * Math.sin(ly * 1.7 - lz * 1.2);
    return h > 0.5 ? mossL : h < -0.55 ? mossD : moss;
  };
  // 緑の藻
  S.cyl(0, 0, 0, 4, 20, 19, moss, speck);
  for (const [x, y, r] of [[14, 13, 6], [13, -16, 6], [-13, 15, 5.5], [18, -2, 5], [2, 21, 5], [-3, -21, 5], [-17, -8, 5.5]]) S.ell(x, y, 2.6, r, r, r * 0.6, moss, speck);
  // 脚
  const leg = (x, y, k, mat) => {
    const a = ph * 2 + k * Math.PI / 2, sy = Math.sin(a) * 3, up = Math.max(0, Math.cos(a)) * 3.6;
    const foot = [x * 1.55, y + sy, 7 + up];
    S.chain([[x, y, 14 + bob], foot], 4.8, 3, mat, null, 1.1);
    for (let c = -1; c <= 1; c++) S.ell(foot[0] + (x > 0 ? 1.6 : -1.6), foot[1] + c * 2.1 + 1, foot[2] - 2, 0.9, 0.9, 1.2, claw);
  };
  [-15, -6, 3, 12].forEach((y, i) => leg(-9, y, i + 2, bodyD));
  // 胴体（節のある丸い体）
  const seg = (lx, ly) => (((ly + 1) % 9) + 9) % 9 < 1.1 ? fold : body;
  S.ell(0, -15, 18 + bob, 10.5, 9, 10.5, body, seg);
  S.ell(0, -5, 20.5 + bob, 12.5, 11, 13, body, seg);
  S.ell(0, 5, 20 + bob, 12, 10, 12, body, seg);
  S.ell(0, 15, 19 + bob, 9.8, 8.5, 9.4, body);
  S.ell(0, 23, 16.5 + bob, 4.8, 4, 4.6, body);
  S.ell(0, 26, 16.5 + bob, 2.6, 2, 2.6, mouth);
  // 目とほっぺ
  for (const s of [-1, 1]) {
    const e = [s * 6.4, 20.5, 22.5 + bob];
    if (t >= 36 && t < 39) S.chain([[s * 4.5, 22.6, e[2]], [s * 8.5, 20, e[2]]], 0.8, 0.8, black, null, 0.6);
    else {
      S.ell(e[0], e[1], e[2], 2.5, 2.5, 3, black);
      S.dot([e[0] + s, e[1] + 2, e[2] + 2], "#ffffff");
    }
    S.ell(s * 7.6, 20.5, 16.5 + bob, 1.9, 2.2, 1.6, pink);
  }
  // 手前の脚
  [-15, -6, 3, 12].forEach((y, i) => leg(9, y, i, body));
  // 藻の茎
  for (const [x, y, k] of [[-14, 17, 0], [15, -18, 2]]) {
    const sw = Math.sin(ph * 2 + k) * 2;
    S.chain([[x, y, 3], [x + sw * 0.4, y - sw * 0.4, 11], [x + sw, y - sw, 17]], 1.8, 1.1, moss, null, 0.9);
    S.ell(x + sw, y - sw, 18.5, 2.3, 2.3, 2.3, moss);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tardigrade_iso;
},
function(){
const periodic_tiles_iso = (() => {
  // 元素ブロック　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38.8, OY = 60.9, K = 0.802;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const frames = [five("#8a5412", "#c08418", "#eeb428", "#ffd85a", "#fff4b0"), five("#4a4668", "#7c80a4", "#b0b8d4", "#dce2f2", "#ffffff"), five("#0c4850", "#12747c", "#24a8a0", "#58d4c4", "#c0f8ec"),
  five("#5a0c1c", "#98142a", "#d02c38", "#f25a50", "#ffb0a0"), five("#3c1f5c", "#5c2c90", "#8a48c4", "#b478e8", "#e4c8ff"), five("#142058", "#22408c", "#3468c8", "#60a0ec", "#c0e0ff")];
const paneA = flat("#dcecff"), paneB = flat("#a8c4f0"), lit = flat("#ffffff"), litB = flat("#fff4b0");
const ink = flat("#251728"), goldA = flat("#ffcb3d"), goldB = flat("#c07a1c"), goldC = flat("#fff09a"), silA = flat("#a3aac6"), silB = flat("#6f6f92"), silC = flat("#ffffff");
const teal = flat("#38c0ac"), tealB = flat("#1d8a8a"), copA = flat("#d08f52"), copB = flat("#8a5230"), copC = flat("#f0bf7e"), pur = flat("#9a5cd0"), purB = flat("#6a35a0"), purC = flat("#e0b8ff");
// 標本の絵（u は右向き, v は上向き。中心が 0）
function specimen(i, u, v, t) {
  if (i === 0) {
    const d = Math.hypot(u, (v + 1) * 1.3);
    if (d < 4.4 && v > -3.5) return Math.hypot(u + 1.2, v - 0.6) < 1.5 ? goldC : u - v > 2 ? goldB : goldA;
  } else if (i === 1) {
    if (Math.abs(u) + Math.abs(v) < 4.8) return v > 0.5 && u < 1 ? silC : u > 0.8 ? silB : silA;
  } else if (i === 2) {
    if (Math.abs(u) < 2.8 && Math.abs(v) < 4.6) {
      if (v > 3.2) return silB;
      return Math.abs(u - ((Math.floor(v + 20) % 3) - 1)) < 0.8 && ((Math.floor(v - t / 2) % 4) + 4) % 4 === 0 ? silC : u > 1 ? tealB : teal;
    }
  } else if (i === 3) {
    for (let k = -1; k <= 1; k++) if (Math.hypot(u / 1.0, (v - k * 2.6) * 2.4) < 4.4) return v - k * 2.6 > 0.4 ? copC : u > 1.4 ? copB : copA;
  } else if (i === 4) {
    for (const [c, h] of [[-3, 6], [0, 9], [3, 7]]) if (Math.abs(u - c) < (h - 4 - v) * 0.42 && v > -4) return u < c ? purC : c === 0 ? pur : purB;
  } else {
    if (Math.hypot(u + 0.8, v + 1) < 3.4) return Math.hypot(u + 2, v) < 1.2 ? silC : u > 0.4 ? silB : silA;
    if (Math.hypot(u - 2.8, v - 2.6 - Math.sin(t / 48 * Math.PI * 6)) < 1.8) return silA;
  }
  return null;
}
function build(t, S, ph) {
  const active = Math.floor(t / 8) % 6;
  // 左下から順に光る: 列, 段
  [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [2, 2]].forEach(([c, k], i) => {
    const on = i === active;
    const up = on ? 1 + Math.sin((t % 8) / 8 * Math.PI) * 2.4 : 0;
    const x = 17 - c * 17, z = 7.5 + k * 17 + up, m = frames[i];
    S.box(x, 0, z, 7.4, 7.4, 7.4, m, (lx, ly, lz, nx, ny, nz) => {
      const v = lz - z;
      if (nz > 0.5) return Math.abs(lx - x) < 3 && Math.abs(ly) < 3 ? (on ? litB : paneA) : m;
      const u = ny > 0.5 ? lx - x : -ly;
      if (Math.abs(u) > 5.6 || Math.abs(v) > 5.6) return m;
      return specimen(i, u, v, t) || (v > 3.6 ? (on ? litB : silC) : nx > 0.5 ? paneB : on ? lit : paneA);
    });
    if (on) {
      S.spark([x - 7.4, 7.4, z + 9], 2, "#fff09a");
      S.spark([x + 8.5, 7.4, z - 6], 1, "#fff09a");
    }
  });
  const b = Math.floor(t / 6) % 2;
  S.spark([18, -6, 36], 1 + b, "#ffcb3d", "#fff09a");
  S.spark([4, -8, 50], 1 + (1 - b), "#6fbcf0");
  S.spark([24, -10, 54], 1 + b, "#ffcb3d", "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return periodic_tiles_iso;
},
function(){
const separatory_funnel_iso = (() => {
  // 分液ろうと　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 31.9, OY = 66.8, K = 0.767;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const steel = five("#3c3a5c", "#72709a", "#b4bcd6", "#e0e6f4", "#ffffff"), dark = five("#141020", "#28223a", "#48445e", "#6c6886", "#b4b0cc");
const glass = five("#4a7ab0", "#8ab8dc", "#c8e8fc", "#ecfaff", "#ffffff"), shine = flat("#ffffff");
const yellow = five("#a86a14", "#d89420", "#ffc434", "#ffe060", "#fff6b0"), blue = five("#12265c", "#2448a0", "#3678d8", "#62acf0", "#b8e4ff");
const red = five("#6e0f1e", "#b3192c", "#e23638", "#ff6a58", "#ffc0b0"), meniscus = flat("#e8f8ff");
function build(t, S, ph) {
  // 支持台
  S.box(13, -13, 2, 9, 9, 2, dark);
  S.cyl(16, -16, 4, 72, 1.8, 1.8, steel);
  // ビーカー
  const level = 9 + (t / 48) * 2;
  const u12 = t % 12;
  S.cyl(0, 0, 0, 15, 11.5, 12, glass, (lx, ly, lz, nx, ny, nz) => {
    const an = Math.atan2(ly, lx);
    if (nz > 0.9) {
      const d = Math.hypot(lx, ly);
      if (d > 10) return meniscus;
      const r = (u12 - 7) * 1.7;
      return u12 >= 8 && Math.abs(d - r) < 0.9 ? meniscus : blue;
    }
    if (Math.abs(an - 1.95) < 0.11) return shine;
    if (lz < level) return lz > level - 1.2 ? meniscus : blue;
    if (lz < 1.4) return steel;
    return lz % 3 < 1 && Math.abs(an - 0.5) < 0.22 ? steel : glass;
  });
  S.cyl(0, 0, 15, 16.2, 12.8, 12.8, glass, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx, ly) < 11 ? null : glass));
  // 脚の管
  S.cyl(0, 0, 29, 39, 2.2, 2.2, glass, () => blue);
  // ガラス本体（洋梨形）
  const liquid = (lx, ly, lz) => {
    const an = Math.atan2(ly, lx), wave = Math.sin(an * 3 + ph * 2) * 0.8;
    if (Math.abs(an - 1.85) < 0.13 && lz > 45 && lz < 63) return shine;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48;
      if (Math.hypot((an - 0.45 - k * 0.28) * 12, lz - 51 - p * 6) < 1) return meniscus;
    }
    if (lz > 64) return glass;
    if (lz > 59.4 + wave) return yellow;
    return lz > 58 + wave ? meniscus : blue;
  };
  S.cyl(0, 0, 39, 55, 2.6, 13.5, blue, liquid);
  S.ell(0, 0, 55, 13.5, 13.5, 11.5, yellow, liquid);
  // 首と栓
  S.cyl(0, 0, 65, 70, 3.6, 3.6, glass);
  S.cyl(0, 0, 70, 71.5, 4.8, 4.8, glass);
  S.cyl(0, 0, 71.5, 76, 3, 4.2, steel);
  // 支持の輪
  const ring = [];
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; ring.push([Math.cos(a) * 13.4, Math.sin(a) * 10, 47]); }
  S.chain(ring, 1.2, 1.2, dark, null, 1);
  S.chain([[7, -7, 47], [16, -16, 47]], 1.6, 1.6, dark, null, 1);
  S.box(16, -16, 47, 3, 3, 3.6, dark);
  // 活栓
  S.ell(0, 0, 34, 4.2, 4.2, 3.6, steel);
  S.chain([[-2, 2, 34], [-8.5, 8.5, 34]], 1.8, 1.8, red, null, 1);
  S.ell(-9.5, 9.5, 34, 3, 3, 3.8, red);
  S.cyl(0, 0, 26, 31, 1.3, 2, glass, () => blue);
  // 落ちるしずく
  const z = 25 - u12 * u12 * 0.1;
  if (z > 15) {
    { S.puff([0, 0, z], 1.9, "#62acf0", "#2448a0"); S.dot([0, 0, z + 2.6], "#3678d8"); }
  }
  if (u12 >= 8) {
    const r = u12 - 6;
    S.dot([0, 0, 17], "#62acf0", -r - 1, 0);
    S.dot([0, 0, 17], "#62acf0", r + 1, 0);
    S.dot([0, 0, 17], "#b8e4ff", -r, -2);
    S.dot([0, 0, 17], "#b8e4ff", r, -2);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return separatory_funnel_iso;
},
function(){
const stevenson_screen_iso = (() => {
  // 百葉箱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40.4, OY = 60.1, K = 0.758;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const white = five("#6f6f92", "#a8aecb", "#e4e8f6", "#ffffff", "#ffffff"), slat = five("#4a4668", "#6f6f92", "#a3aac6", "#c8cee4", "#e4e8f6");
const dark = flat("#2e2a3e"), glass = flat("#ffffff"), red = flat("#e23638"), tick = flat("#6f6f92");
const grass = five("#14402f", "#1f7a4a", "#3cae58", "#8fdc6a", "#d6f5a0"), grassD = flat("#1f7a4a"), grassL = flat("#8fdc6a");
function build(t, S, ph) {
  const speck = (lx, ly, lz) => {
    const h = Math.sin(lx * 1.1 + ly * 0.7) * Math.sin(ly * 1.5 - lx * 0.6);
    return h > 0.55 ? grassL : h < -0.55 ? grassD : grass;
  };
  S.cyl(0, 0, 0, 3, 21, 20, grass, speck);
  // 四本脚と筋交い
  for (const [x, y] of [[-10, -9], [10, -9], [-10, 9], [10, 9]]) S.box(x, y, 12.5, 1.7, 1.7, 10, white);
  S.chain([[-9, 9.5, 5], [9, 9.5, 20]], 0.9, 0.9, slat, null, 0.8);
  S.chain([[9, 9.5, 5], [-9, 9.5, 20]], 0.9, 0.9, slat, null, 0.8);
  S.chain([[10.5, -8, 5], [10.5, 8, 20]], 0.9, 0.9, slat, null, 0.8);
  S.chain([[10.5, 8, 5], [10.5, -8, 20]], 0.9, 0.9, slat, null, 0.8);
  // よろい板の箱
  S.box(0, 0, 23.5, 15, 14, 1.8, white);
  const h1 = 31 + Math.round(Math.sin(ph) * 2), h2 = 34 + Math.round(Math.sin(ph + 2) * 2);
  S.box(0, 0, 37, 13, 12, 12, white, (lx, ly, lz, nx, ny) => {
    const u = ny > 0.5 ? lx : ly, side = ny > 0.5 ? 13 : 12;
    if (Math.abs(u) > side - 1.8 || lz > 46.4 || lz < 27) return white;
    if (ny > 0.5 && Math.abs(lx) < 6.5) {
      if (Math.abs(lx) > 5.4 || lz > 45) return slat;
      for (const [x, h] of [[-2.4, h1], [2.4, h2]]) {
        const du = lx - x;
        if (Math.hypot(du, lz - 29.6) < 1.9) return red;
        if (Math.abs(du) < 0.8 && lz > 29 && lz < h + 4) return red;
        if (Math.abs(du) < 1.6 && lz > 29 && lz < 44) return du > 0.6 && Math.floor(lz) % 3 === 0 ? tick : glass;
      }
      return dark;
    }
    const v = ((lz % 3.6) + 3.6) % 3.6;
    return v < 1.1 ? slat : white;
  });
  S.box(0, 0, 50, 15.5, 14.5, 1.4, white);
  // 屋根
  S.frustum(0, 0, 51.4, 58, 17, 16, 8, 7, white);
  S.box(0, 0, 58.6, 8.6, 7.6, 0.8, white);
  // 草
  for (const [x, y] of [[-14, 13], [3, 18], [15, 12], [18, -4], [-5, 17], [12, 15], [14, -14]]) {
    const sw = Math.sin(ph * 2 + x) * 1.2;
    for (const k of [-1, 1]) S.chain([[x + k, y - k, 3], [x + k * 2.4 + sw, y - k * 2.4 - sw, 8.5]], 1.2, 0.6, grass, null, 0.6);
  }
  // 蝶
  const fly = (p, k, wing, light) => {
    const w = [4, 3, 2, 3][Math.floor(t / 3 + k) % 4];
    for (const d of [-1, 1]) {
      for (let y = -5; y <= 4; y++) {
        const up = y <= 0;
        const len = up ? Math.min(w + 1, 2 + (y + 5)) : Math.max(1, w - Math.max(0, y - 2));
        for (let i = 1; i <= len; i++) S.dot(p, i === len || y === -5 || y === 4 ? "#251728" : up ? wing : light, d * i, y);
        S.dot(p, "#251728", d * (len + 1), y);
      }
    }
    for (let y = -3; y <= 3; y++) S.dot(p, "#251728", 0, y);
    for (const [dx, dy] of [[-1, -4], [1, -4], [-2, -6], [2, -6], [-1, -5], [1, -5]]) S.dot(p, "#251728", dx, dy);
  };
  const s = Math.sin(ph), s2 = Math.sin(ph * 2);
  fly([-18 + s * 2, 18 - s * 2, 36 + s2 * 7], 0, "#ff9c32", "#ffcb3d");
  fly([18 + Math.sin(ph + 2) * 2, -18, 36 - s2 * 8], 2, "#3f86d8", "#6fbcf0");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stevenson_screen_iso;
},
function(){
const korean_hanbok_iso = (() => {
  // チマチョゴリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 57.3, K = 0.863;
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // x＝右下, y＝左下, z＝上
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = (h) => pack(rgb(h));
  const OUT = hex("#251728");

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const five = (a, b, c, d, e) => [a, b, c, d, e].map(hex);
  function Rax(x, y, z, a) { // 任意の軸まわりの回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const mv = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], stack = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) { const w = mv(curM, o.c); o.bc = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  // 凸多角柱（pts は2軸の凸多角形、ax は柱の伸びる向き）
  function prism(ax, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const put = (a, b, w) => ax === 2 ? [a, b, w] : ax === 1 ? [a, w, b] : [w, a, b];
    const pl = [];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = put(a, b, 0);
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    }
    const hi = put(0, 0, 1), lo = put(0, 0, -1);
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add(0, { pl, c: put((u0 + u1) / 2, (v0 + v1) / 2, (a0 + a1) / 2), r: Math.hypot(u1 - u0, v1 - v0, a1 - a0) / 2, mat, pat });
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      stack.push([curM, curT]);
      const A = curM || [1, 0, 0, 0, 1, 0, 0, 0, 1], b = curT || [0, 0, 0];
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], mp = mv(m, p);
      const w = mv(A, [p[0] + v[0] - mp[0], p[1] + v[1] - mp[1], p[2] + v[2] - mp[2]]);
      curM = mul(A, m); curT = [w[0] + b[0], w[1] + b[1], w[2] + b[2]];
    },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    prz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    pry(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    prx(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    frustum(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 四角錐台（下の半幅 ax,ay 上の半幅 bx,by）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [sx, sy, a, b] of [[1, 0, ax, bx], [-1, 0, ax, bx], [0, 1, ay, by], [0, -1, ay, by]]) {
        const l = Math.hypot(h, a - b), nx = sx * h / l, ny = sy * h / l, nz = (a - b) / l;
        pl.push(nx, ny, nz, nx * (cx + sx * a) + ny * (cy + sy * a) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    cut(cx, cy, cz, rx, ry, rz, plane, mat, pat) { // 平面 [a,b,c,d] の ax+by+cz<=d 側だけ残した楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), cut: plane, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(p) { // 立体上の点を画面の位置にする
      let q = p;
      if (curM) { const w = mv(curM, p); q = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
      return [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
    },
    dot(p, c, dx, dy) { const q = S.proj(p); over.push([q[0] + (dx || 0), q[1] + (dy || 0), hex(c)]); },
    spark(p, r, c, core) {
      const q = S.proj(p), a = hex(c);
      over.push([q[0], q[1], hex(core || "#ffffff")]);
      for (let k = 1; k <= r; k++) over.push([q[0] - k, q[1], a], [q[0] + k, q[1], a], [q[0], q[1] - k, a], [q[0], q[1] + k, a]);
    },
    line(p, q, c, w) {
      const a = S.proj(p), b = S.proj(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), v = hex(c);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        over.push([x, y, v]);
        if (w > 1) over.push([x + 1, y, v]);
      }
    },
    puff(p, r, fill, edge) { // 湯気・泡などの丸い粒（r は画面の点数）
      const q = S.proj(p), a = hex(fill), b = hex(edge), R = Math.ceil(r + 1);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d <= r - 0.6) over.push([q[0] + x, q[1] + y, a]);
        else if (d <= r + 0.5) over.push([q[0] + x, q[1] + y, b]);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - (q[0] * ox + q[1] * oy + q[2] * oz)) / den;
        if (den > 0 && v < s) {
          if (v < (-B - Math.sqrt(D)) / A) return false;
          s = v; hnx = q[0]; hny = q[1]; hnz = q[2];
        } else if (den < 0 && v > s) return false;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; stack = []; curM = null; curT = null;
    build(t, S, t * Math.PI * 2 / N);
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
    // 手前の部品の縁に濃い線を入れ、全体を輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of over) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

const teal = five("#0c4850", "#12747c", "#2aa49c", "#54ccb8", "#c0f8ec"), tealD = five("#08343c", "#0e5860", "#1d807e", "#2fa89c", "#8ce0d0"), tealL = five("#12747c", "#2aa49c", "#54ccb8", "#8ce8d4", "#e0fff8");
const pink = five("#8a2458", "#c8447c", "#f4709c", "#ff98b8", "#ffd0e0"), white = five("#8a7a90", "#c4b4c4", "#f4e8ee", "#ffffff", "#ffffff");
const red = five("#6e0f1e", "#b3192c", "#dc3038", "#ff5a50", "#ffa090"), gold = flat("#ffcb3d"), blossom = flat("#ffd0e0"), lining = flat("#8a2458");
function build(t, S, ph) {
  const sw = Math.sin(ph);
  // 裳（チマ）
  const rad = (z) => 9 + 13.5 * Math.pow(Math.max(0, 1 - z / 30), 0.75);
  const fold = (lx, ly, lz) => {
    const an = Math.atan2(ly, lx);
    const hem = 2.2 + Math.sin(an * 7 - ph * 2) * 1.6;
    if (lz < hem) return null;
    if (lz < hem + 1.6) return gold;
    for (const [a, z] of [[0.35, 11], [1.15, 7], [1.9, 14], [0.8, 20], [2.4, 8]]) {
      const u = (an - a) * rad(z), v = lz - z;
      if (Math.abs(u) + Math.abs(v) < 2.4) return Math.abs(u) + Math.abs(v) < 0.8 ? gold : blossom;
    }
    const f = Math.sin(an * 14 + Math.sin(ph * 2) * 0.5);
    return f < -0.55 ? tealD : f > 0.6 ? tealL : teal;
  };
  for (let z = 0; z < 30; z += 5) {
    const wobble = sw * (1 - z / 30) * 1.4;
    S.cyl(wobble, -wobble, z, z + 5, rad(z), rad(z + 5), teal, fold);
  }
  S.cyl(0, 0, 29, 33, 9.4, 9, white);
  // 上衣（チョゴリ）
  S.box(0, 0, 40, 8, 6.4, 7.6, pink, (lx, ly, lz, nx, ny) => {
    if (ny > 0.5) {
      const v = lz - 36;
      if (Math.abs(lx - (v - 2) * 0.55) < 1.5) return v > 0 ? (Math.abs(lx - (v - 2) * 0.55) < 0.6 ? white : red) : pink;
      if (v > 4 && Math.abs(lx + (v - 2) * 0.55 - 1) < 1.5) return Math.abs(lx + (v - 2) * 0.55 - 1) < 0.6 ? white : red;
    }
    return pink;
  });
  S.cyl(0, 0, 47.4, 50.5, 4.4, 3.4, white, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 ? (Math.hypot(lx, ly) < 2.6 ? lining : white) : white));
  // 袖（下が丸くふくらむ）
  for (const d of [-1, 1]) {
    const lift = Math.sin(ph * 2 + (d > 0 ? 0 : 1)) * 1.2;
    const path = bez([d * 6, 0, 43], [d * 13, 0, 42], [d * 19, 0, 34 + lift], [d * 23, 0, 35 + lift], 9);
    path.forEach((p, i) => {
      const q = i / 9, r = 4.6 + Math.sin(q * Math.PI * 0.8) * 2.2;
      S.ell(p[0], p[1], p[2], r, r * 0.82, r, pink, i > 6 ? () => (i === 7 ? gold : i === 8 ? white : red) : null);
    });
    S.ell(d * 25.2, 0, 35.4 + lift, 1.6, 3.2, 3.6, lining);
  }
  // 長い結び紐
  for (const [dx, len, k, col] of [[0, 13, 0, red], [6, 19, 1.2, red]]) {
    const s = Math.sin(ph * 2 - k);
    S.chain(bez([2, 7.6, 39], [2 + dx, 13, 33], [1 + dx + s * 3, 19, 24], [3 + dx + s * 3.5, 20, len], 14), 1.7, 2.8, col, null, 0.8);
  }
  S.ell(0.2, 8, 39.4, 3.8, 1.8, 2.4, red);
  S.ell(4.4, 7.8, 38, 2.6, 1.8, 2.6, red);
  if (t % 24 < 10) S.spark([-20, 18, 18], t % 24 < 3 || t % 24 > 6 ? 1 : 2, "#fff09a");
  if ((t + 12) % 24 < 10) S.spark([22, -16, 22], 1, "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return korean_hanbok_iso;
}
]);
