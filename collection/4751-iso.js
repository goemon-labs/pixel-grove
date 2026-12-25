window.pixelBatch("4751-iso",[
function(){
const mechanical_coin_bank_iso = (() => {
  // からくり貯金箱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 55, K = 1;
  const body = ramp("#443a56"), lidC = ramp("#4f4466"), gold = ramp("#f5bc32"), goldD = ramp("#c8861c"), hole = flat("#16121f");
  const fur = ramp("#f58a24"), furL = ramp("#ffd98a"), pink = ramp("#f7a0c4"), ink = flat("#251728"), red = flat("#d02432"), white = flat("#ffffff");
  
  function build(t, S) {
    const u = (t / N + 0.5) % 1;
    const open = ease(u, 0.12, 0.28) - ease(u, 0.68, 0.78);
    const reach = ease(u, 0.28, 0.42) - ease(u, 0.48, 0.66);
    const taken = u >= 0.47;
    // 箱：金の帯と猫の紋章
    S.box(0, 0, 11, 16, 18, 11, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (open > 0.05 && x > -9 && x < 9 && y > -14 && y < 1) return hole;
        return Math.abs(x) > 13.5 || Math.abs(y) > 15.5 ? gold : body;
      }
      if (z < 3 || z > 19) return gold;
      if (ny > 0.5) {
        const a = x, b = z - 10;
        const ear = b > 3 && b < 9 && Math.abs(Math.abs(a) - 4.5) < (9 - b) * 0.55;
        if ((a * a) / 49 + (b * b) / 36 < 1 || ear) {
          const blink = u > 0.8 && u < 0.85;
          if (Math.abs(Math.abs(a) - 3) < 1.2 && b > (blink ? 0 : -0.5) && b < (blink ? 1.2 : 3)) return ink;
          if (Math.abs(a) < 1.2 && b > -2.4 && b < -0.8) return red;
          if (b < -3 && b > -4.2 && Math.abs(a) < 3) return ink;
          return gold;
        }
        return Math.abs(a) > 12 && Math.abs(Math.abs(b) - 5) < 1.4 ? gold : body;
      }
      return Math.abs(Math.abs(y) - 13) < 1.6 && Math.abs(Math.abs(z - 11) - 5) < 1.6 ? gold : body;
    });
    const coin = (x, y, z) => {
      S.cyl(x, y, z, z + 2.6, 6, 6, goldD, (a, b, c, na, nb, nz) => {
        if (nz < 0.5) return goldD;
        const d = Math.hypot(a - x, b - y);
        return d > 4.4 || d < 1.8 ? gold : goldD;
      });
    };
    // 蓋（奥の辺を軸に開く）
    S.xf(Rx(open * 1.75), [0, -14, 23]);
    S.box(0, -6.5, 23.4, 9.6, 7.8, 1.2, lidC, (x, y, z, nx, ny, nz) => Math.abs(x) > 8 || y > -0.4 || y < -12.6 ? gold : lidC);
    S.xf(null);
    if (!taken) coin(0, 11, 22);
    // 猫の手
    if (open > 0.3) {
      const py = -5 + reach * 15, pz = 23 + 4 * open - reach * 1.5;
      S.chain([[0, -9, 17], [0, -7, pz + 2], [0, py - 2, pz + 1]], 3.6, 3.8, fur, null, 2.2);
      S.ell(0, py, pz, 5.6, 6, 4, furL);
      S.front(3);
      S.ell(0, py - 1, pz + 3.6, 2.4, 2, 1, pink);
      for (const d of [-3, 0, 3]) S.ell(d, py + 3, pz + 2.6, 1.1, 1.1, 0.8, pink);
      S.front(0);
      for (const d of [-2, 2]) S.line([d, py + 5.4, pz + 2], [d, py + 6, pz - 1], "#9c3c12", 3);
    }
    if (taken && u < 0.66) coin(0, -5 + reach * 15 + 1, 19 + 4 * open - reach * 1.5);
    // 新しい硬貨が降ってくる
    if (u >= 0.82) {
      const d = ease(u, 0.82, 0.94), hop = u > 0.94 ? Math.sin(ease(u, 0.94, 1) * Math.PI) * 3 : 0;
      coin(0, 11, 22 + (1 - d) * 17 + hop);
    }
    if (u > 0.93 || u < 0.08) S.spark([-4, 16, 30], u > 0.96 ? 3 : 2);
    if (u > 0.44 && u < 0.56) S.spark([-4, 12, 33], 2);
    if (t < 7) S.spark([16, -10, 16], 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mechanical_coin_bank_iso;
},
function(){
const bookmobile_iso = (() => {
  // 移動図書館バス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 43.5, OY = 53.1, K = 0.786;
  const blue = ramp("#3f8be0"), sky = ramp("#74c0f4"), white = ramp("#eef1fa"), navy = ramp("#2c56b0"), glass = ramp("#bfe8ff");
  const wood = ramp("#87492a"), dark = ramp("#3d2018"), shelf = ramp("#d99a5c"), tire = ramp("#2a2438"), hub = ramp("#c6cce0"), lamp = flat("#ffe36a"), red = ramp("#d02432");
  const books = ["#d02432", "#ffe36a", "#329a52", "#f7a0c4", "#3f8be0", "#f58a24", "#9c2f8c", "#62d3b4"].map(h => ramp(h));
  
  function build(t, S) {
    const u = (t / N + 0.5) % 1;
    const open = ease(u, 0.1, 0.32) - ease(u, 0.82, 0.96);
    const by = Math.sin(t / N * TAU * 2) > 0.6 ? -1 : 0;
    // 車体（+y面に本棚）
    S.box(-2, 0, 19 + by, 21, 11, 13, sky, (x, y, z, nx, ny, nz) => {
      z -= by;
      if (nz > 0.5) return Math.abs(x + 2) < 14 && Math.abs(y) < 6 ? white : sky;
      if (z < 9) return navy;
      if (z < 11.5) return white;
      if (ny > 0.5 && x > -20 && x < 14 && z < 28.5) {
        const row = z > 20 ? 1 : 0, base = row ? 21 : 12;
        if (z < base) return shelf;
        const k = Math.floor((x + 20) / 3), h = 6.5 - (k * 3 + row) % 3;
        if (z > base + h || (x + 20) % 3 < 0.5) return dark;
        if (z > base + h - 2.4 && z < base + h - 1.2) return lamp;
        return books[(k + row * 3) % books.length];
      }
      if (ny > 0.5 && x > 14 && x < 18) return z > 19 && z < 29 ? glass : blue;
      return blue;
    });
    S.box(-2, 0, 32.6 + by, 16, 7, 0.9, white);
    // 運転席
    S.fpr(-11, 11, [[19, 6 + by], [28, 6 + by], [28, 19 + by], [24, 29 + by], [19, 30 + by]], blue, (x, y, z, nx, ny, nz) => {
      z -= by;
      if (z < 9) return navy;
      if (z < 11.5 && nz < 0.5) return white;
      if (nx > 0.3) {
        if (z > 18 && z < 28 && Math.abs(y) < 9) return Math.abs(y - (z - 23) * 0.8) < 1 ? white : glass;
        if (z > 11 && z < 15 && Math.abs(Math.abs(y) - 7) < 2) return lamp;
        return blue;
      }
      if (ny > 0.5 && z > 18 && z < 27 && x < 24) return glass;
      return blue;
    });
    // 車輪
    for (const x of [-13, 19]) {
      S.xf(Rx(Math.PI / 2), [x, 11, 6]);
      const a = t / N * TAU * 2;
      S.cyl(x, 11, 4, 9, 6, 6, tire, (px, py, pz, nx, ny, nz) => {
        const d = Math.hypot(px - x, py - 11);
        if (nz > 0.5 || nz < -0.5) {
          if (d < 3.2) return Math.hypot(px - x - Math.cos(a) * 1.8, py - 11 - Math.sin(a) * 1.8) < 0.9 ? navy : hub;
        }
        return tire;
      });
      S.xf(null);
    }
    // 跳ね上がる扉
    S.xf(Rx(open * 2.55), [-3, 12, 29 + by]);
    S.box(-3, 12, 20 + by, 17.5, 0.9, 9, sky, (x, y, z) => (z - by < 14 && z - by > 12.5 ? navy : Math.abs(x + 3) < 3 && z - by < 12.6 ? white : sky));
    S.xf(null);
    // 飛び出す本
    const j = clamp((u - 0.38) / 0.42, 0, 1);
    if (j > 0 && j < 1) {
      const h = Math.sin(j * Math.PI);
      const x = 2 - j * 12, y = 12 + h * 12, z = 18 + h * 20;
      S.xf(Ry(Math.sin(j * Math.PI * 2) * 0.6), [x, y, z]);
      S.box(x, y, z, 4, 2.2, 5.5, red, (a, b, c, nx, ny, nz) => (nz > 0.5 || nx > 0.5 ? white : ny > 0.5 && Math.abs(c - z - 1) < 1.2 && Math.abs(a - x) < 2.6 ? lamp : red));
      S.xf(null);
      if (j > 0.3 && j < 0.7) S.spark([x + 6, y - 4, z + 7], 2);
    }
    S.line([28.5, -6, 9 + by], [28.5, 6, 9 + by], "#c6cce0", 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bookmobile_iso;
},
function(){
const great_wall_tower_iso = (() => {
  // 長城の望楼　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39.5, OY = 58, K = 0.775;
  const stone = ramp("#9aa0bc"), mortar = ramp("#6f7393"), top = ramp("#c6cce0"), grass = ramp("#329a52"), grass2 = ramp("#1f6b45"), bush = ramp("#62c45a");
  const dark = flat("#16121f"), wood = ramp("#5e3220"), smoke = ramp("#c6cce0", 0.4), fire = flat("#d02432"), fire2 = flat("#f58a24"), fire3 = flat("#ffe36a");
  
  function brick(x, y, z, nx, ny, nz) {
    if (nz > 0.5) return top;
    const row = Math.floor(z / 4), h = Math.abs(nx) > Math.abs(ny) ? y : x;
    return (z % 4 + 4) % 4 < 0.9 || ((h + (row & 1) * 3.5) % 7 + 7) % 7 < 0.9 ? mortar : stone;
  }
  
  function build(t, S) {
    const ph = t / N;
    // 尾根
    for (const [x, y, rx, rz, m] of [[-22, 9, 9, 6, grass2], [-11, 6, 11, 7, grass], [2, 2, 15, 9, grass], [8, -10, 11, 7, grass2], [11, -23, 8, 6, grass2], [8, 9, 9, 5, grass]]) S.ell(x, y, 1, rx, rx, rz, m);
    for (const [x, y, z] of [[-14, 14, 4], [13, 12, 4], [15, 2, 5], [-4, 14, 5], [-24, 15, 3], [18, -17, 3]]) S.ell(x, y, z, 3, 3, 2.6, bush);
    // うねる城壁と胸壁
    const wall = (pts) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1];
        const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / 4);
        const ux = (x1 - x0) / L, uy = (y1 - y0) / L, wx = -uy * 3.2, wy = ux * 3.2;
        for (let k = 0; k < n; k++) {
          const a = k / n, b = (k + 1) / n, z = z0 + (z1 - z0) * (a + b) / 2;
          const ax = x0 + (x1 - x0) * a, ay = y0 + (y1 - y0) * a, bx = x0 + (x1 - x0) * b + ux * 0.6, byy = y0 + (y1 - y0) * b + uy * 0.6;
          S.vpr(1, z, [[ax + wx, ay + wy], [bx + wx, byy + wy], [bx - wx, byy - wy], [ax - wx, ay - wy]], stone, brick);
          const cx = (ax + bx) / 2, cy = (ay + byy) / 2;
          for (const sg of [-1, 1]) S.box(cx + wx * sg * 0.75, cy + wy * sg * 0.75, z + 1.4, 1.2, 1.2, 1.6, top);
        }
      }
    };
    wall([[-28, 9, 9], [-18, 11, 11], [-11, 4, 14], [0, 1, 17]]);
    wall([[0, 0, 17], [3, -10, 15], [12, -15, 13], [12, -27, 11]]);
    // 望楼
    S.box(0, 0, 18, 9, 9, 15, stone, (x, y, z, nx, ny, nz) => {
      const h = Math.abs(nx) > Math.abs(ny) ? y : x;
      if (nz < 0.5 && z > 22 && z < 29 && Math.abs(Math.abs(h) - 3.8) < 1.9) return z > 27.4 && Math.abs(Math.abs(h) - 3.8) > 1 ? top : dark;
      if (nz < 0.5 && z < 24 && z > 16 && ny > 0.5 && Math.abs(x) < 2.6) return z > 22.5 && Math.abs(x) > 1.4 ? mortar : wood;
      return brick(x, y, z, nx, ny, nz);
    });
    S.box(0, 0, 34, 10.6, 10.6, 1.6, top);
    for (const [x, y] of [[-9, -9], [-3, -9], [3, -9], [9, -9], [-9, -3], [-9, 3], [-9, 9], [-3, 9], [3, 9], [9, 9], [9, -3], [9, 3]]) S.box(x, y, 37.4, 1.7, 1.7, 2, stone);
    // 烽火と煙
    const fl = Math.sin(ph * TAU * 6) > 0 ? 1 : 0;
    S.cyl(0, 0, 35, 38, 4, 4.6, wood);
    S.cyl(0, 0, 38, 45 + fl, 4, 0.4, fire);
    S.cyl(1.6, 1.6, 38, 43 - fl, 2.6, 0.3, fire2);
    S.cyl(-1.8, 2, 38, 41 + fl, 2, 0.3, fire2);
    S.ell(2.4, 2.4, 38.6, 1.6, 1.6, 2, fire3);
    for (let k = 3; k >= 0; k--) {
      const q = (ph * 2 + k / 4) % 1;
      const r = 2.4 + q * 2.8;
      S.ell(Math.sin(q * 4 + k) * 2 + q * 7, -q * 9, 46 + q * 7, r, r, r * 0.85, smoke);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return great_wall_tower_iso;
},
function(){
const dahlia_bloom_iso = (() => {
  // ダリア　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 50.7, K = 0.934;
  const leaf = ramp("#329a52"), leaf2 = ramp("#1f6b45"), vein = flat("#a8e66e"), pollen = flat("#ffe36a");
  const tones = ["#8e1426", "#c01e30", "#e23636", "#e8621f", "#f79428"].map(h => ramp(h));
  const shine = ["#d02432", "#ec3d3c", "#ff7a5c", "#ffb347", "#ffd98a"].map(h => ramp(h));
  
  function build(t, S) {
    const ph = t / N;
    const sweep = -50 + ((ph + 0.35) % 1) * 130;
    // 葉
    for (const [a, m] of [[2.45, leaf], [-0.85, leaf2], [0.95, leaf]]) {
      S.xf(mul(Rz(a), Ry(0.05)), [0, 0, 1]);
      S.ell(17, 0, 1, 9, 6.5, 1.6, m, (x, y) => (Math.abs(y) < 0.8 ? vein : m));
      S.xf(null);
    }
    S.ell(0, 0, 3, 12, 12, 4, leaf2);
    // 花弁の輪（外から内へ順に開く）
    const rings = [[16, 22, 4.4, 0.08, 8, 0], [13, 19, 4.2, 0.42, 11, 0.5], [11, 15, 3.8, 0.74, 14, 0], [9, 11, 3.2, 1.02, 17, 0.5], [6, 7.5, 2.5, 1.26, 20, 0]];
    rings.forEach(([n, len, w, el, z, off], r) => {
      const wave = Math.max(0, Math.sin(ph * TAU - (4 - r) * 0.2 * Math.PI + Math.PI * 0.7));
      const L = len + wave * 2;
      for (let k = 0; k < n; k++) {
        const a = (k + off) / n * TAU + r * 0.1;
        S.xf(mul(Rz(a), Ry(-(el - wave * 0.1))), [0, 0, z]);
        S.ell(L * 0.6, 0, z, L * 0.48, w, 2.3, tones[r], (x, y, zz) => {
          const wx = Math.cos(a) * x - Math.sin(a) * y, wy = Math.sin(a) * x + Math.cos(a) * y;
          const lit = Math.abs(wx - wy - sweep) < 3;
          if (x > L * 0.92) return shine[r];
          if (Math.abs(y) < 0.8 && x > L * 0.45) return lit ? shine[r] : tones[Math.max(0, r - 1)];
          return lit ? shine[r] : tones[r];
        });
        S.xf(null);
      }
    });
    S.ell(0, 0, 27, 4.2, 4.2, 3.6, tones[3], (x, y, z) => ((Math.floor(x * 0.8) + Math.floor(y * 0.8)) & 1 ? pollen : tones[4]));
    S.spark([-12, 6, 36], Math.max(0, Math.sin(ph * TAU) * 3));
    S.spark([17, -9, 14], Math.max(0, -Math.sin(ph * TAU) * 3));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dahlia_bloom_iso;
},
function(){
const fondant_chocolat_iso = (() => {
  // フォンダンショコラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 54.5, K = 0.934;
  const plate = ramp("#c6cce0", 0.45), plateIn = ramp("#eef1fa", 0.35), cake = ramp("#87492a"), crust = ramp("#5e3220"), crumb = ramp("#b26c3a");
  const choco = ramp("#4a2216"), chocoHi = flat("#d99a5c"), berry = ramp("#d02432"), leaf = ramp("#329a52"), silver = ramp("#c6cce0"), white = flat("#ffffff"), pale = flat("#ffd3e0");
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.55) % 1;
    const dip = ease(u, 0.02, 0.3) - ease(u, 0.62, 0.9);
    const flow = ease(u, 0.2, 0.55) - ease(u, 0.86, 0.99);
    // 皿
    S.cyl(0, 0, 0, 2.4, 25, 26, plate, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 21 ? plateIn : plate));
    // 焼き菓子（手前右を切り取って中のチョコを見せる）
    S.cyl(-2, -2, 2, 21, 16, 13, cake, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y + 2, x + 2);
      if (nz > 0.5) {
        if (Math.abs(a - 0.55) < 0.42 && Math.hypot(x + 2, y + 2) > 4) return choco;
        return Math.hypot(x + 2, y + 2) > 11 ? cake : crumb;
      }
      const w = 0.44 - (z - 2) * 0.004;
      if (Math.abs(a - 0.55) < w) return Math.abs(a - 0.55) > w - 0.09 ? crumb : Math.abs(a - 0.45) < 0.05 && z > 8 ? chocoHi : choco;
      return ((Math.floor(a * 13)) & 1) && z < 18 ? crust : cake;
    });
    // あふれるチョコ
    const d = [Math.cos(0.55), Math.sin(0.55)];
    const at = r => [-2 + d[0] * r, -2 + d[1] * r];
    S.chain([[...at(10), 22], [...at(15), 16], [...at(17), 5]], 2 + flow, 2.4 + flow * 1.6, choco, null, 1.4);
    S.ell(...at(18 + flow * 2), 2.6, 5 + flow * 5, 5 + flow * 5, 2 + flow, choco);
    S.dot([...at(19 + flow * 2), 6 + flow * 2], "#f0c58c", 4);
    const q = (u * 3) % 1;
    if (flow > 0.3) S.dot([...at(19), 17 - q * 11], "#f0c58c", 5);
    // 粉砂糖
    for (const [x, y] of [[-12, -4], [-9, 2], [-6, -10], [3, -9], [-4, 6], [-11, 4], [1, 8], [-1, -12], [7, -6], [-13, -6], [2, -3]]) S.dot([x, y, 21.3], "#ffffff", 1);
    // 赤い実と葉
    S.ell(-9, -3, 23, 5.5, 3, 1.1, leaf);
    S.ell(-3, -4, 25.4, 4.6, 4.6, 4.6, berry);
    S.ell(1, -1, 23.6, 3.2, 3.2, 3.2, berry);
    S.dot([-3, -2, 30], "#ffffff", 3); S.dot([-4, -3, 30], "#ffd3e0", 3);
    // さじ
    const hx = 8 - dip * 6, hy = -12 + dip * 7, hz = 29 - dip * 9;
    S.chain([[hx + 2, hy - 3, hz + 2], [hx + 4, hy - 9, hz + 12]], 1.4, 2.2, silver, null, 1);
    S.ell(hx, hy, hz, 4.4, 5, 2.4, silver, (x, y, z, nx, ny, nz) => (nz > 0.6 && Math.hypot(x - hx, y - hy) < 3 ? (flow > 0.6 ? choco : plate) : silver));
    // 湯気と輝き
    for (let k = 0; k < 2; k++) {
      const p = (ph * 2 + k / 2) % 1;
      const bx = -2 + k * 8, by = 2 - k * 6, bz = 30 + p * 12;
      if (flow > 0.2) for (let j = 0; j < 5; j++) S.dot([bx + Math.round(Math.sin(j + p * 6) * 1.4), by, bz + j], "#c6cce0", -1);
    }
    S.spark([-10, 14, 16], Math.max(0, Math.sin(ph * TAU * 2) * 2), "#ffffff");
    S.spark([-12, -6, 28], Math.max(0, -Math.sin(ph * TAU) * 3));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fondant_chocolat_iso;
},
function(){
const naga_iso = (() => {
  // 蛇神ナーガ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 60, K = 0.9;
  const skin = ramp("#27a898"), skinD = ramp("#18787a"), skinL = ramp("#62d3b4"), belly = ramp("#f5bc32"), hood = ramp("#14605f");
  const rib = flat("#0f4a50"), ink = flat("#251728"), eye = flat("#ffe36a"), red = ramp("#d02432"), gold = ramp("#f5bc32"), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N, sway = Math.sin(ph * TAU) * 2.2;
    const coil = (cx, cy, R, z, r, a0) => {
      for (let k = 0; k < 40; k++) {
        const a = a0 + k / 40 * TAU;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        S.ell(x, y, z, r, r, r * 0.92, (k % 4) < 2 ? skin : skinD, (px, py, pz) => (pz > z + r * 0.45 && k % 4 === 0 ? skinL : (k % 4) < 2 ? skin : skinD));
      }
    };
    // とぐろと尾
    coil(-2, 0, 15, 5, 5.2, 0);
    coil(-3, 0, 9, 12, 5, 0.3);
    S.chain([[-2, 16, 4], [6, 20, 4], [15, 16, 6], [18, 8, 12]], 4, 1, skin, null, 1.4);
    // 首
    S.chain([[-6, 0, 14], [-4, sway * 0.5, 22], [-1, sway, 31]], 5.4, 5.4, skin, null, 1.8);
    for (let k = 0; k < 6; k++) S.ell(0.6 + k * 0.5, sway * (0.3 + k * 0.14), 16 + k * 3, 3.6, 4.4 - k * 0.2, 1.7, belly);
    // 扇形の頭巾
    const hy = sway;
    S.spr(-5, -2, [[hy - 6, 18], [hy + 6, 18], [hy + 22, 31], [hy + 21, 41], [hy + 13, 49], [hy, 52], [hy - 13, 49], [hy - 22, 40], [hy - 22, 27], [hy - 16, 19]], hood, (x, y, z) => {
      const dy = y - hy, dz = z - 22;
      const a = Math.atan2(dz, dy);
      if (Math.abs((a * 180 / Math.PI + 360) % 26 - 13) < 2.6 && Math.hypot(dy, dz) > 8) return rib;
      return Math.hypot(dy, dz * 1.1) > 21 ? skinL : hood;
    });
    // 左右六つの小さな頭
    [[-21, 34], [21, 34], [-17, 43], [17, 43], [-9, 49], [9, 49]].forEach(([dy, z], i) => {
      const bob = Math.round(Math.sin(ph * TAU + i * 1.3));
      const y = hy + dy, zz = z + bob;
      S.ell(-1, y, zz, 3, 3.4, 3.8, skin);
      S.ell(1.4, y, zz - 1.4, 2.8, 2.4, 2, skinL);
      S.dot([3, y + 2, zz + 2], "#ffe36a", 4); S.dot([3, y - 2, zz + 2], "#ffe36a", 4);
      S.dot([1, y, zz + 4.4], "#d02432", 4);
      if ((ph * 2 + i / 6) % 1 < 0.15) { S.line([5, y, zz - 3], [6, y, zz - 5], "#ec3d3c", 4); }
    });
    // 中央の頭
    S.ell(1, hy, 37, 6.4, 6.6, 6.4, skin);
    S.ell(6, hy, 34.6, 4.8, 4.6, 3, skinL);
    const blink = ph > 0.7 && ph < 0.75;
    for (const d of [-1, 1]) {
      S.ell(6, hy + d * 3.6, 39, 1.8, 1.9, 2, blink ? skinD : eye);
      if (!blink) S.line([8, hy + d * 3.4, 40], [8, hy + d * 3.4, 38], "#251728", 3);
      S.dot([11, hy + d * 1.6, 35.5], "#0f4a50", 3);
      S.dot([10, hy + d * 2, 31.6], "#ffffff", 3);
    }
    S.line([11, hy - 3, 32.6], [11, hy + 3, 32.6], "#0f4a50", 3);
    if (ph % 0.5 < 0.2) {
      S.line([13, hy, 34], [17, hy, 31], "#d02432", 5);
      S.line([17, hy, 31], [19, hy + 1.5, 31], "#d02432", 5);
      S.line([17, hy, 31], [18, hy - 1.5, 29], "#d02432", 5);
    }
    // 冠と宝石
    S.cyl(0, hy, 43, 45.6, 4.4, 4.8, gold);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.78; S.cyl(Math.cos(a) * 3.6, hy + Math.sin(a) * 3.6, 45, k === 0 ? 52 : 49, 1.6, 0.3, gold); }
    S.ell(4.8, hy, 44.6, 1.7, 1.8, 2, red);
    S.dot([6.8, hy, 46], "#ffffff", 3);
    S.spark([4, hy - 2, 56], Math.max(0, Math.sin(ph * TAU * 2) * 3));
    S.spark([4, 18, 14], Math.max(0, Math.sin(ph * TAU + 3) * 2), "#b8f2d4");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return naga_iso;
},
function(){
const bathrobe_iso = (() => {
  // ふわふわバスローブ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 66, K = 1;
  const towel = ramp("#e4e9f6", 0.42), tShade = ramp("#c6cce0", 0.45), lining = ramp("#dc9670"), belt = ramp("#3f8be0"), steam = ramp("#eef1fa", 0.3);
  
  function build(t, S) {
    const ph = t / N, sw = Math.sin(ph * TAU) * 1.6;
    const cloth = (x, y, z) => ((Math.floor(x * 1.7 + z * 2.9) % 11 + 11) % 11 === 0 ? tShade : towel);
    // 身頃と裾（手前は+y面）
    S.fpr(-8, 8, [[-13 + sw, 2], [13 + sw, 2], [10, 20], [13, 43], [6, 48], [-6, 48], [-13, 43], [-10, 20]], towel, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        const nk = (z - 30) * 0.42;
        if (z > 30 && Math.abs(x) < nk) return lining;
        if (z > 27 && Math.abs(Math.abs(x) - nk - 2.6) < 2.6) return Math.abs(Math.abs(x) - nk - 5) < 0.8 ? tShade : steam;
        if (x > 2.5 && x < 10 && z > 9 && z < 17) return z > 15 || x < 3.6 ? steam : tShade;
        if (z < 24 && (Math.abs(x + 3 - (24 - z) * sw * 0.08) < 0.6 || Math.abs(x - 1) < 0.5)) return tShade;
        if (z < 4.4) return tShade;
      }
      return cloth(x, y, z);
    });
    S.cyl(0, 0, 47, 49.5, 6, 6, tShade, (x, y, z, nx, ny, nz) => (nz > 0.5 ? lining : towel));
    // 袖
    for (const d of [-1, 1]) {
      S.chain([[d * 10, 0, 43], [d * 17, 1, 33], [d * 19 + sw * 0.5, 3, 21]], 4.6, 5.4, towel, cloth, 1.6);
      S.cyl(d * 19 + sw * 0.5, 3, 16.6, 20, 5.8, 5.8, tShade, (x, y, z, nx, ny, nz) => (nz > 0.5 ? lining : steam));
    }
    // 腰紐と結び目
    S.fpr(-9, 9, [[-11, 21], [11, 21], [11.4, 26.5], [-11.4, 26.5]], belt, (x, y, z) => (Math.abs(z - 23.8) < 0.5 ? belt : belt));
    const k = Math.sin(ph * TAU - 1) * 2.5;
    S.chain([[-2, 10, 23], [-4 + k * 0.5, 12, 15], [-6 + k, 12, 6]], 2, 2.2, belt, null, 1.2);
    S.chain([[1, 10, 23], [2 + k * 0.3, 12, 17], [3 + k * 0.7, 12, 10]], 2, 2.2, belt, null, 1.2);
    for (const d of [-1, 1]) S.ell(d * 4.4 - 0.5, 10.2, 24 + d * 0.3, 3.8, 1.8, 2.6, belt);
    S.ell(-0.5, 11, 23.8, 2.4, 2, 2.6, belt);
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (ph * 2 + i / 3) % 1;
      if (q > 0.85) continue;
      const p = [[-18, 4, 42], [19, -6, 40], [12, -10, 49]][i];
      const x = p[0] + Math.sin(q * 6 + i) * 2, z = p[2] + q * 9;
      S.ell(x, p[1], z, 3 - q * 1.6, 3 - q * 1.6, 2.4 - q, steam);
      S.ell(x + 1.5, p[1], z + 3, 1.8 - q, 1.8 - q, 1.8 - q, steam);
    }
    S.spark([8, 9, 42], Math.max(0, Math.sin(ph * TAU) * 2), "#ffe36a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bathrobe_iso;
},
function(){
const horned_lizard_iso = (() => {
  // ツノトカゲ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 38.1, OY = 41.9, K = 0.883;
  const skin = ramp("#96693a"), skinD = ramp("#6e4a2a"), skinL = ramp("#b98d55"), horn = ramp("#f0c58c"), tip = ramp("#fff3d4");
  const sand = ramp("#ecd29a", 0.36), sand2 = ramp("#c9a86a", 0.4), spot = ramp("#5e3220"), eye = ramp("#f5bc32"), ink = flat("#16121f"), white = flat("#ffffff"), mouth = flat("#5e3220");
  
  function build(t, S) {
    const ph = t / N, u = (ph + 0.1) % 1;
    const bury = ease(u, 0.3, 0.55) - ease(u, 0.8, 0.97);
    const wig = bury > 0.02 && u < 0.62 ? Math.round(Math.sin(ph * TAU * 8) * 1.4) : 0;
    const oz = -bury * 6;
    const T = [wig * 0.7, -wig * 0.7, oz];
    // 砂の台
    S.cyl(0, 0, 0, 4, 25.5, 24.5, sand, (x, y, z, nx, ny, nz) => (((Math.floor(x * 0.9) * 7 + Math.floor(y * 0.9) * 13) % 17 + 17) % 17 === 0 ? sand2 : sand));
    S.xf(Rz(0), [0, 0, 0], T);
    // 尾
    S.chain([[-12, 0, 9], [-19, 3, 7], [-22, 10, 5.5], [-18, 15, 5]], 4.4, 1, skin, null, 1.2);
    // 脚
    for (const [x, sg] of [[-9, -1], [9, -1], [-10, 1], [10, 1]]) {
      S.chain([[x, sg * 9, 9], [x + 2, sg * 16, 8], [x + 6, sg * 18, 5]], 3.2, 2.2, sg > 0 ? skinL : skinD, null, 1.2);
      for (const d of [-2.5, 0, 2.5]) S.chain([[x + 6, sg * 18, 5], [x + 9.5, sg * 18 + d, 4.6]], 1.1, 0.8, skinL, null, 1);
    }
    // 胴
    S.ell(-1, 0, 11, 16, 13, 6.6, skin, (x, y, z) => {
      for (const [a, b] of [[-9, -4], [0, -6], [8, -3], [-4, 3], [5, 4], [-10, 6]]) {
        const d = Math.hypot(x - a, y - b);
        if (d < 2.6) return d < 1.2 ? skinL : spot;
      }
      return z < 9 ? skinL : skin;
    });
    // 背と脇の棘
    for (const [x, y, z] of [[-11, -3, 15], [-4, -5, 16.4], [3, -4, 16.6], [-8, 4, 15.6], [0, 4, 16.6], [8, 3, 15.6], [-13, 4, 13]]) S.cyl(x, y, z - 1, z + 4.4, 2.6, 0.3, horn);
    for (let x = -11; x <= 9; x += 4) for (const sg of [-1, 1]) {
      const e = sg * 13 * Math.sqrt(1 - Math.pow((x + 1) / 16, 2));
      S.chain([[x, e - sg, 10], [x - 1, e + sg * 2.6, 10]], 1.7, 0.5, tip, null, 0.9);
    }
    // 頭
    S.ell(15, 0, 13, 8.6, 8, 5.6, skin);
    S.ell(21, 0, 11.6, 5.4, 5, 3.6, skinL);
    // 冠の角
    for (const [y, len, z] of [[-7.5, 6, 15], [-3.6, 9, 17], [0, 7, 18], [3.6, 9, 17], [7.5, 6, 15]]) {
      S.chain([[12, y, z], [12 - len * 0.6, y * 1.4, z + len]], 2.4, 0.6, horn, (a, b, c) => (c > z + len * 0.6 ? tip : horn), 0.9);
    }
    const blink = (u > 0.62 && u < 0.68) || (u > 0.72 && u < 0.76);
    for (const sg of [-1, 1]) {
      S.ell(18.4, sg * 5.4, 16, 3, 2.8, 3, blink ? skinL : eye);
      if (!blink) {
        S.ell(20, sg * 6.6, 16.2, 1.5, 1.5, 2, ink);
        S.dot([20.6, sg * 6.6, 17.6], "#ffffff", 4);
      } else S.line([20, sg * 4.6, 16.4], [20, sg * 7.6, 16.4], "#16121f", 4);
      S.dot([26, sg * 1.8, 12.6], "#5e3220", 2);
    }
    S.line([24, 5, 10.4], [26.4, 0.5, 9.8], "#5e3220", 3);
    S.xf(null);
    // 潜る砂と飛び散り
    if (bury > 0.05) {
      for (const [x, y, r] of [[-13, 9, 9], [1, 13, 10], [13, 9, 8], [-18, -2, 8], [-3, -12, 9], [12, -10, 7]]) S.ell(x, y, 3, r, r * 0.8, bury * 6, sand);
    }
    if (wig !== 0) for (let i = 0; i < 6; i++) {
      const q = (ph * 8 + i / 6) % 1;
      S.box(-18 + i * 7, 17 - (i % 3) * 3, 6 + Math.sin(q * Math.PI) * 6, 1, 1, 1, sand);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return horned_lizard_iso;
},
function(){
const turkish_delight_iso = (() => {
  // ロクム菓子　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 55.9, K = 0.934;
  const silver = ramp("#c6cce0", 0.55), silverIn = ramp("#9aa0bc", 0.4), bead = ramp("#eef1fa"), white = flat("#ffffff");
  const pink = ramp("#ee7fb0", 0.45), green = ramp("#62c45a", 0.45), gold = ramp("#f5bc32", 0.45);
  const pinkL = ramp("#f7b0cc", 0.3), greenL = ramp("#a8e66e", 0.3), goldL = ramp("#ffe36a", 0.3);
  
  function build(t, S) {
    const ph = t / N;
    // 銀の小皿
    S.cyl(0, 0, 0, 3, 24, 26, silver, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 22 ? silverIn : silver));
    for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; S.ell(Math.cos(a) * 25, Math.sin(a) * 25, 3.2, 1.5, 1.5, 1.4, bead); }
    // 角切り菓子の山
    const cubes = [[-9, -9, 3, gold, goldL, 1], [-10, 7, 3, pink, pinkL, 0], [8, -10, 3, green, greenL, 2], [8, 7, 3, gold, goldL, 3], [-7, -3, 16, green, greenL, 5], [2, 2, 29, pink, pinkL, 4]];
    for (const [x, y, z0, c, cl, k] of cubes) {
      const q = (ph * 2 - k / 6 + 2) % 1;
      const hop = q < 0.25 ? Math.sin(q * 4 * Math.PI) * (z0 > 20 ? 4 : 2.5) : 0;
      const z = z0 + 6.5 + hop;
      S.box(x, y, z, 6.5, 6.5, 6.5, c, (a, b, cz, nx, ny, nz) => {
        const u = a - x, v = b - y, w = cz - z;
        const h = (((Math.round(u) * 7 + Math.round(v) * 13 + Math.round(w) * 5 + k * 11) % 23) + 23) % 23;
        if (h === 0) return white;
        if (nz > 0.5) return Math.abs(u) > 5.2 || Math.abs(v) > 5.2 ? white : cl;
        const face = nx > 0.5 ? v : u;
        if (w > 5) return white;
        // 透ける光
        if (Math.abs(face - w * 0.4 + 1) < (q < 0.5 ? 2.4 : 1.4) && w < 3.5 && w > -4) return cl;
        return c;
      });
      if (q > 0.05 && q < 0.3) S.spark([x + 2, y + 6.6, z + 4], q > 0.12 && q < 0.22 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return turkish_delight_iso;
},
function(){
const tobi_worker_iso = (() => {
  // 鳶職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は右手前、+y は左手前、+z は上。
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], lines = [], curM = null, curT = null, curB = 0, curD = 0;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = curB; o.d = curD; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, hi], [0, 0, -1, -lo]] : ax === 1 ? [[0, 1, 0, hi], [0, -1, 0, -lo]] : [[1, 0, 0, hi], [-1, 0, 0, -lo]];
    const to3 = (p, w) => ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]];
    const b = bounds(pts.map(p => to3(p, lo)).concat(pts.map(p => to3(p, hi))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: b[0], r: b[1], mat, pat });
  }
  function proj(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    // 回転と移動：pivot を中心に M で回し、T だけずらす。引数なしで解除
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(r => p[r] - (M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2]) + v[r]);
    },
    front(b) { curB = b || 0; },   // 透明な器の中身など、手前に見せる量
    dither(d) { curD = d ? 1 : 0; }, // 網目で透けた感じにする
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上へ伸びる角柱（pts は xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（pts は xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（pts は yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ring(cx, cy, z, r0, r1, mat) { // 水平な輪
      S.cyl(cx, cy, z - 0.5, z + 0.5, r1, r1, mat, (x, y) => Math.hypot(x - cx, y - cy) < r0 ? null : mat);
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, hex, bias) { // 立体の前後関係を守る細線
      const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]);
      lines.push([p, q, pack(rgb(hex)), bias === undefined ? 1.5 : bias]);
    },
    dot(a, hex, bias) { S.line(a, a, hex, bias); },
    spark(a, r, hex) { const p = proj(a[0], a[1], a[2]); if (r > 0) sparks.push([p[0], p[1], Math.round(r), pack(rgb(hex || "#ffe9a0"))]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; curB = 0; curD = 0;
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
          if (p.d && ((x + y) & 1)) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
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
    for (const [p, q, c, bias] of lines) {
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * j / n), y = Math.round(p[1] + (q[1] - p[1]) * j / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = p[2] + (q[2] - p[2]) * j / n + bias;
        if (dv < dep[i]) continue;
        dep[i] = dv; oid[i] = 0; col[i] = c; lin[i] = c;
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 6, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    const white = pack([255, 255, 255]);
    for (const [cx, cy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy], [cx, cy + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r ? c : white;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 60.8, K = 0.833;
  const steel = ramp("#6f7393"), steelD = ramp("#4a4a66"), rivet = ramp("#c6cce0"), pants = ramp("#2c56b0"), pantsD = ramp("#24428a"), shirt = ramp("#9aa0bc"), inner = ramp("#eef1fa");
  const skin = ramp("#f5bf94", 0.45), hair = ramp("#87492a"), band = ramp("#eef1fa"), belt = ramp("#5e3220"), gold = ramp("#f5bc32"), boot = ramp("#3a3050"), cloth = ramp("#b26c3a"), tool = ramp("#c6cce0");
  const ink = flat("#251728"), cheek = flat("#ff7a5c"), mouth = flat("#8a1a22"), white = flat("#ffffff");
  
  function build(t, S) {
    const ph = t / N;
    const step = Math.sin(ph * TAU * 2);
    const bob = Math.abs(Math.cos(ph * TAU * 2)) * 1.4;
    const tilt = Math.sin(ph * TAU) * 4;
    // H形の鋼の梁
    S.box(0, 0, 1.2, 26, 7, 1.4, steelD);
    S.box(0, 0, 5, 26, 3, 2.6, steel);
    S.box(0, 0, 9, 26, 7, 1.6, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 32) % 9) < 2 && Math.abs(Math.abs(y) - 4.5) < 1 ? rivet : steel));
    // 脚（裾が膨らんだズボン）
    const leg = (side, fx, lift, m) => {
      const knee = [fx * 0.6 + 1, side * 5, 19 + lift + bob * 0.3];
      S.chain([[0, side * 3.4, 27 + bob], knee], 3.8, 5.4, m, null, 1.3);
      S.chain([knee, [fx, side * 4, 14 + lift]], 5.6, 2.6, m, null, 1.2);
      S.box(fx + 1.4, side * 4, 12.6 + lift, 4, 2.8, 2, boot, (x, y, z) => (z > 13.8 + lift ? gold : boot));
    };
    leg(-1, -step * 9, Math.max(0, -step) * 4, pantsD);
    leg(1, step * 9, Math.max(0, step) * 4, pants);
    // 胴
    const z = bob;
    S.cyl(0, 0, 27 + z, 41 + z, 6.4, 7.4, shirt, (x, y, zz, nx) => (nx > 0.5 && Math.abs(y) < (zz - 31 - z) * 0.45 ? inner : shirt));
    // 腰道具
    S.cyl(0, 0, 26 + z, 30 + z, 7.2, 7.2, belt, (x, y, zz, nx) => (nx > 0.8 && Math.abs(y) < 2.2 ? gold : belt));
    const sw = Math.sin(ph * TAU * 2 - 1) * 2;
    S.box(-1 + sw, 8.4, 22 + z, 3, 1.8, 3.6, cloth);
    S.chain([[3, 8, 27 + z], [3 + sw, 9, 19 + z]], 1.1, 1.1, tool, null, 1);
    S.box(3 + sw, 9, 18 + z, 2.6, 1.4, 1.4, tool);
    // 広げた腕
    for (const d of [-1, 1]) {
      const hz = 37 + d * tilt + z;
      S.chain([[0, d * 7, 38 + z], [0, d * 15, 35 + d * tilt * 0.5 + z]], 3.6, 3, shirt, null, 1.2);
      S.chain([[0, d * 15, 35 + d * tilt * 0.5 + z], [1, d * 21, hz]], 2.6, 2.2, skin, null, 1.1);
      S.ell(1, d * 22, hz + 1, 3, 3, 3, skin);
    }
    // 頭
    const hz = 50 + z;
    S.ell(0, 0, hz, 9, 9, 8.6, skin);
    S.ell(-1.4, 0, hz + 2.6, 9.4, 9.6, 8, hair, (x, y, zz) => (zz > hz + 3 || x < -1 ? hair : null));
    S.cyl(-0.2, 0, hz + 2.4, hz + 6.4, 9.6, 8.6, band, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? hair : band));
    S.ell(-1, 0, hz + 6.6, 7.6, 7.6, 4.4, hair);
    const wave = Math.sin(ph * TAU * 3) * 2;
    S.chain([[-9, 0, hz + 4], [-13, -1, hz + 4 + wave], [-16, -1, hz + 1 + wave * 1.4]], 2.2, 1.4, band, null, 1);
    S.chain([[-9, 0, hz + 3], [-14, 2, hz - 1 + wave], [-16, 3, hz - 4 + wave]], 1.8, 1.2, band, null, 1);
    const blink = ph > 0.6 && ph < 0.65;
    for (const d of [-1, 1]) {
      S.line([9.4, d * 3.4, hz - (blink ? 0 : 1.6)], [9.4, d * 3.4, hz + (blink ? 0 : 1.2)], "#251728", 6);
      S.line([9.6, d * 3.6 + 0.8, hz - (blink ? 0 : 1.6)], [9.6, d * 3.6 + 0.8, hz + (blink ? 0 : 1.2)], "#251728", 6);
      S.dot([9, d * 5.8, hz - 3], "#ff7a5c", 5);
    }
    S.line([9, -1.4, hz - 4], [9, 1.4, hz - 4], "#8a1a22", 5);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tobi_worker_iso;
}
]);
