window.pixelBatch("4101-iso",[
function(){
const chicken_nuggets_iso = (() => {
  // チキンナゲット　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 1.129, OX = 37, OY = 60;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const RD = R(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]), YE = R(["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"]);
  const NG = R(["#8a3f10", "#b9631a", "#e08c28", "#f9b443", "#ffd978"]), WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"]);
  const IN = R("#7c1220"), RS = R("#c02030");
  function nugget(S, x, y, z, rx, ry, rz) {
    const pat = (a, b, c) => { const h = (Math.floor(a / 2) * 7 + Math.floor(b / 2) * 13 + Math.floor(c / 2) * 5) & 15; return h === 3 ? YE : h === 9 ? R("#b9631a") : NG; };
    S.group(() => {
      S.ell(x, y, z, rx, ry, rz, NG, pat);
      S.ell(x - rx * 0.45, y + ry * 0.35, z - 0.6, rx * 0.65, ry * 0.65, rz * 0.8, NG, pat);
      S.ell(x + rx * 0.4, y - ry * 0.35, z - 0.3, rx * 0.65, ry * 0.65, rz * 0.85, NG, pat);
    });
  }
  function build(f, t, S) {
    const bx = -7, by = -7;
    S.box(bx, by, 10, 11, 11, 10, RD, (x, y, z) => {
      if (z > 19.9) return Math.abs(x - bx) > 9.4 || Math.abs(y - by) > 9.4 ? RD : IN;
      return z > 5 && z < 10 ? YE : RD;
    });
    S.plate([[bx - 11, by - 11, 19], [bx + 11, by - 11, 19], [bx + 7, by - 11, 29], [bx - 7, by - 11, 29]], 1.6, RD);
    S.plate([[bx - 11, by - 11, 19], [bx - 11, by + 11, 19], [bx - 11, by + 7, 29], [bx - 11, by - 7, 29]], 1.6, RD);
    nugget(S, bx - 3, by - 3, 25, 6.5, 6, 5.5);
    nugget(S, bx + 5, by - 4, 22, 6, 6, 5);
    nugget(S, bx - 4, by + 5, 22, 6, 6, 5);
    nugget(S, bx + 4, by + 4, 21.5, 6.5, 6, 4.5);
    S.plate([[bx - 11, by + 11.6, 17], [bx + 11, by + 11.6, 17], [bx + 11, by + 11.6, 21], [bx - 11, by + 11.6, 21]], 1.2, RD);
    S.plate([[bx + 11.6, by - 11, 17], [bx + 11.6, by + 11, 17], [bx + 11.6, by + 11, 21], [bx + 11.6, by - 11, 21]], 1.2, RD);
    const dish = (x, y, r, sauce) => {
      S.cyl(x, y, 0, 4.5, r - 2, r, WH, (a, b, c) => (c > 4.4 && Math.hypot(a - x, b - y) < r - 2 ? sauce : WH));
    };
    dish(15, -4, 9.5, RS);
    dish(-1, 15, 7.5, YE);
    const L = (1 - Math.cos(t + 2.2)) / 2, z = 6 + 22 * L;
    nugget(S, 15, -4, z + 1, 5.5, 5, 4.5);
    S.ell(15, -4, z - 1.4, 5.6, 5.1, 3, RS);
    if (L > 0.3) {
      const d = (f % 12) / 12, dz = z - 4 - d * d * 14;
      if (dz > 5) S.ell(15, -4, dz, 1.2, 1.2, 1.8, RS);
    } else {
      for (const [a, b, c] of [[25, -8, 8], [8, -13, 9], [23, 2, 6]]) { S.fx(a, b, c, "#e83a38"); S.fx(a, b, c, "#ff6a58", 0, -1); }
    }
    S.spark(8, -14, 36, Math.round(2 * Math.sin(t * 2)));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return chicken_nuggets_iso;
},
function(){
const subuta_plate_iso = (() => {
  // 酢豚　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.833, OX = 40, OY = 52;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#f4f7fd", "#ffffff"]), AN = R(["#8a3a14", "#b85a16", "#dc8420", "#f0a83c"]);
  const MT = R(["#3a150e", "#64240f", "#8f3a14", "#b9581c", "#e0852e"]), CA = R(["#b03a10", "#e05a18", "#ff7e22", "#ffa23c"]);
  const GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]), YE = R(["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"]);
  function build(f, t, S) {
    S.cyl(0, 0, 0, 6, 22, 29, WH, (x, y, z) => {
      if (z < 5.9) return z < 2 ? R("#c8d0e2") : WH;
      const r = Math.hypot(x, y);
      return r < 20 ? AN : r < 22 ? R("#dfe5f2") : r > 26 && r < 27.5 ? R("#3d72c8") : WH;
    });
    const meat = (x, y, z, r) => S.ell(x, y, z, r, r, r * 0.9, MT, (a, b, c) => (Math.hypot(a - x - 1, b - y - 2, c - z - r * 0.75) < 2.2 ? YE : MT));
    const carrot = (x, y, z, a) => { S.xf(mul(Rz(a), Rx(0.25)), [x, y, z]); S.box(x, y, z, 4.5, 3.5, 3, CA); S.xf(null); };
    const pepper = (x, y, z, a, tl) => {
      S.xf(mul(Rz(a), Ry(tl)), [x, y, z]);
      S.plate([[x - 6, y - 2, z], [x + 1, y - 5, z], [x + 6, y + 1, z], [x, y + 4, z]], 2.6, GR, (p, q) => (Math.abs(p - x + (q - y) * 0.4) < 0.8 ? R("#67c24e") : GR));
      S.xf(null);
    };
    const pine = (x, y, z, a) => {
      S.xf(Rz(a), [x, y, z]);
      S.plate([[x - 6, y - 4, z], [x + 6, y - 4, z], [x, y + 6, z]], 4, YE, (p, q) => (Math.abs((p - x) * (q - y - 7) % 9) < 1.6 ? R("#e8a820") : YE));
      S.xf(null);
    };
    carrot(-9, -10, 9, 0.5);
    pepper(2, -13, 10, 0.3, 0.3);
    pine(10, -8, 9, 2.2);
    meat(-2, -5, 11, 6.5);
    pepper(-14, 1, 8, 1.4, -0.3);
    meat(-9, 5, 10, 6.5);
    carrot(9, 3, 9, -0.6);
    pine(-4, 13, 8, 0.4);
    meat(5, 9, 10, 6);
    pepper(15, -3, 9, 2.6, 0.2);
    pepper(3, 16, 8, -0.5, -0.2);
    meat(2, 0, 14, 5.5);
    pine(13, 9, 7, 1.2);
    meat(-13, 12, 7, 4.5);
    const gl = [[-3, -6, 17], [-9, 4, 16], [6, 9, 16], [3, 0, 19], [10, -8, 12], [-4, 13, 11]];
    for (let i = 0; i < gl.length; i++) S.spark(...gl[i], Math.round(2.6 * Math.sin(t * 2 + i * 1.7) - 0.8), "#ffd48a", "#ffffff");
    S.steam(-14, -6, 17, 15, f, 0);
    S.steam(-5, -15, 17, 15, f, 7);
    S.steam(8, -15, 14, 15, f, 15);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return subuta_plate_iso;
},
function(){
const ebi_chili_iso = (() => {
  // エビチリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.833, OX = 40, OY = 56;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#f4f7fd", "#ffffff"]), SA = R(["#7a0e14", "#a81a18", "#d0301c", "#ea4a22"]);
  const SH = R(["#a81c10", "#dc3a18", "#ff6226", "#ff8a42", "#ffc08a"]), SS = R("#ffd8b0"), BU = R(["#c02818", "#ea4a22", "#ff7a3c", "#ffa060"]);
  const YE = R(["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"]), GR = R(["#23713a", "#3a9a44", "#67c24e", "#b0e56c", "#d8ff9a"]), BL = R("#3d72c8");
  function build(f, t, S) {
    S.cyl(0, 0, -3, 0, 12, 13, R("#c8d0e2"));
    S.cyl(0, 0, 0, 13, 17, 29, WH, (x, y, z) => {
      if (z > 12.9) { const r = Math.hypot(x, y); return r < 24.5 ? SA : r < 26 ? R("#dfe5f2") : WH; }
      if (z > 6.2 && z < 8) return BL;
      return z > 3 && z < 5 && Math.sin(Math.atan2(y, x) * 14) > 0.3 ? BL : WH;
    });
    const shrimp = (x, y, a, d) => {
      const pts = [];
      for (let i = 0; i <= 9; i++) { const q = a + d * i * 0.48; pts.push([x + Math.cos(q) * 6.6, y + Math.sin(q) * 6.6, 15.5 + Math.sin(i / 9 * Math.PI) * 1.5]); }
      S.group(() => {
        for (let i = 0; i < pts.length; i++) {
          const r = 3.9 - i * 0.25, [px0, py0, pz] = pts[i];
          S.ell(px0, py0, pz, r, r, r * 0.95, i % 3 === 2 && i < 8 ? SS : SH);
        }
      });
      const e = pts[9], q = a + d * 4.9, ux = Math.cos(q), uy = Math.sin(q);
      for (const s of [-1, 1]) S.plate([e, [e[0] + ux * 6 - uy * s * 4, e[1] + uy * 6 + ux * s * 4, e[2] + 3], [e[0] + ux * 3 - uy * s * 0.5, e[1] + uy * 3 + ux * s * 0.5, e[2] + 1]], 1.6, SH);
    };
    shrimp(-10, -9, 0.6, 1);
    shrimp(9, -9, 2.2, -1);
    shrimp(-9, 9, 4.0, 1);
    shrimp(9, 8, 1.2, 1);
    shrimp(0, 0, 3.0, -1);
    for (const [x, y] of [[-18, 0], [1, -16], [15, 0], [-1, 17], [-3, -8]]) S.ell(x, y, 13.6, 3, 2.6, 1.8, YE);
    for (const [x, y, z] of [[-15, -3, 15], [-2, -3, 20], [3, 3, 18], [8, -1, 16], [-4, 9, 17], [17, -8, 14], [8, 15, 16], [-15, 10, 14], [13, 7, 19], [-8, -12, 19], [6, -14, 14]]) S.box(x, y, z, 1.2, 1.2, 1, GR);
    const bub = [[0, 21, 0], [21, 1, 9], [-19, -8, 17], [5, -20, 5], [17, 12, 14]];
    for (const [x, y, o] of bub) {
      const q = (f + o) % 24;
      if (q < 14) { const r = 1.2 + q / 6; S.ell(x, y, 13 + q / 9, r, r, r, BU); S.fx(x, y, 13 + q / 9 + r, "#ffe0c0"); }
      else if (q < 17) { S.fx(x, y, 16, "#ff7a3c", -3, 0); S.fx(x, y, 16, "#ff7a3c", 3, 0); S.fx(x, y, 16, "#ffb080", 0, -3); }
    }
    S.steam(-15, -4, 22, 14, f, 3);
    S.steam(-6, -14, 22, 14, f, 11);
    S.steam(7, -16, 20, 14, f, 19);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return ebi_chili_iso;
},
function(){
const nikujaga_bowl_iso = (() => {
  // 肉じゃが　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.897, OX = 40, OY = 60;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BW = R(["#3f4a52", "#5b6a6e", "#7b8c8a", "#9dafa6", "#c4d2c4"]), SP = R("#e0e8da"), BR = R(["#4a2410", "#6e3812", "#96541c"]);
  const IM = R(["#b0761c", "#dca02c", "#f7c848", "#ffe27a", "#fff3b8"]), CA = R(["#b03a10", "#e05a18", "#ff7e22", "#ffa23c"]);
  const MT = R(["#5a2418", "#86402a", "#ad6040", "#d0906a"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  function build(f, t, S) {
    S.cyl(0, 0, -3, 0, 12, 13, R("#8a6a52"));
    S.cyl(0, 0, 0, 17, 15, 27, BW, (x, y, z) => {
      if (z > 16.9) { const r = Math.hypot(x, y); return r < 23 ? BR : r < 24.5 ? R("#5b6a6e") : BW; }
      const a = Math.floor((Math.atan2(y, x) + 4) * 13), b = Math.floor(z / 2);
      return (a * 7 + b * 11) % 17 === 0 ? SP : (a * 5 + b * 3) % 13 === 0 ? R("#5b6a6e") : BW;
    });
    const potato = (x, y, z, rx, ry) => S.ell(x, y, z, rx, ry, 6, IM, (a, b, c) => (Math.hypot(a - x + 1, b - y - 2, c - z - 5) < 2 ? R("#fffbe0") : IM));
    const carrot = (x, y, z, a) => { S.xf(mul(Rz(a), Ry(0.2)), [x, y, z]); S.box(x, y, z, 4.5, 3.8, 3, CA); S.xf(null); };
    const meat = (x, y, z, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.tube([[x - 7 * c, y - 7 * s, z - 1], [x - 2 * c + 2 * s, y - 2 * s - 2 * c, z + 2], [x + 2 * c - s, y + 2 * s + c, z], [x + 7 * c, y + 7 * s, z + 1]], 2.2, 1.8, MT);
    };
    const pea = (x, y, z, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.tube([[x - 4.5 * c, y - 4.5 * s, z], [x, y, z + 1.6], [x + 4.5 * c, y + 4.5 * s, z]], 1.5, 1.2, GR);
    };
    potato(-9, -9, 21, 7.5, 7);
    potato(8, -10, 20, 7, 7);
    carrot(-1, -13, 20, 0.6);
    carrot(-12, 4, 20, 1.9);
    meat(-2, -3, 22, 2.4);
    potato(-7, 10, 20, 7, 6.5);
    carrot(12, 0, 20, -0.4);
    potato(6, 6, 21, 7, 7);
    meat(3, 14, 20, -0.5);
    meat(14, -6, 20, 1.4);
    carrot(-2, 2, 24, 0.9);
    pea(-7, -3, 27, -0.4);
    pea(8, -2, 27, 1.1);
    pea(0, 10, 27, 2.5);
    pea(15, 9, 19, 0.2);
    const gl = [[-9, -8, 28], [-7, 11, 27], [7, 7, 29], [12, 0, 24], [-12, 4, 24]];
    for (let i = 0; i < gl.length; i++) S.spark(...gl[i], Math.round(2.6 * Math.sin(t * 2 + i * 1.9) - 0.8), "#ffd48a", "#ffffff");
    S.steam(-16, -4, 28, 13, f, 0);
    S.steam(-6, -14, 30, 13, f, 9);
    S.steam(5, -16, 27, 13, f, 17);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return nikujaga_bowl_iso;
},
function(){
const tsukemen_set_iso = (() => {
  // つけ麺　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.722, OX = 41, OY = 53;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BM = R(["#3e2a14", "#5e421c", "#806028", "#a48038"]), NO = R(["#b07a10", "#e0a81e", "#ffd23c", "#ffe878", "#fff8c0"]);
  const BW = R(["#24161a", "#3e2626", "#5e3a30", "#84523c"]), SO = R(["#3a160a", "#5c2a0c", "#7e4012"]), ST = R(["#3a1c18", "#8a4a24", "#b46e34", "#d99a52"]);
  const DR = R(["#7e4012", "#b86a1c", "#e4a040"]);
  function build(f, t, S) {
    const zx = -12, zy = 12, wx = 13, wy = -12;
    S.cyl(zx, zy, 0, 4, 16, 17, BM, (x, y, z) => {
      if (z < 3.9) return Math.floor(z) % 2 ? R("#5e421c") : BM;
      const r = Math.hypot(x - zx, y - zy);
      return r > 14.5 ? R("#a48038") : Math.floor((x - y + 100) / 2.5) % 2 ? BM : R("#8a682c");
    });
    const coil = (x, y, z, r, a) => {
      const p = [];
      for (let i = 0; i <= 12; i++) { const q = a + i * 0.45; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r, z + Math.sin(i * 0.9) * 1.2]); }
      S.tube(p, 1.6, 1.6, NO);
    };
    coil(zx - 4, zy - 2, 6, 7, 2.6);
    coil(zx + 4, zy - 3, 6, 7, 0.5);
    coil(zx - 1, zy + 5, 6, 7, 4.0);
    coil(zx + 5, zy + 3, 7, 5, 1.5);
    coil(zx - 2, zy, 9, 6, 5.2);
    coil(zx + 1, zy + 1, 11.5, 4, 3.0);
    S.cyl(wx, wy, 0, 15, 9, 15, BW, (x, y, z) => {
      if (z > 14.9) return Math.hypot(x - wx, y - wy) < 12.5 ? SO : BW;
      return z > 9.5 && z < 11 ? R("#c49440") : BW;
    });
    S.box(wx - 3, wy + 4, 15.5, 1.5, 1.5, 0.6, R("#67c24e"));
    S.ell(wx + 6, wy - 1, 15, 2.2, 2.2, 1, R("#ff8ab0"));
    S.box(wx - 5, wy - 4, 15.5, 2.5, 1.2, 0.8, R("#c98a3a"));
    const p = (1 - Math.cos(t)) / 2;
    const hx = zx + (wx - zx) * p, hy = zy + (wy - zy) * p, hz = 30 + 4 * Math.sin(Math.PI * p) - 3 * p;
    const floor = p > 0.55 ? 15 : 9;
    for (let i = -2; i <= 2; i++) {
      const s = i * 0.707, sw = Math.sin(t * 3 + i) * 0.8;
      S.tube(bez([hx + s, hy - s, hz], [hx + s * 3 + sw, hy - s * 3, hz - 7], [hx + s * 2.6 - sw, hy - s * 2.6, floor + (i & 1) * 2], 8), 1, 1, NO);
    }
    S.ell(hx, hy, hz, 3.6, 3.6, 2.2, NO);
    S.tube([[hx - 1, hy + 4, hz - 1], [hx + 8, hy - 9, hz + 11]], 0.8, 1.2, ST);
    S.tube([[hx + 2, hy + 3, hz - 2], [hx + 12, hy - 8, hz + 7]], 0.8, 1.2, ST);
    if (p > 0.6) {
      for (const [dx, c] of [[-6, "#e4bc62"], [6, "#e4bc62"]]) { S.fx(wx, wy, 19, c, dx, 0); S.fx(wx, wy, 19, "#c49440", dx + Math.sign(dx), -2); }
    } else {
      const d = (f % 12) / 12, dz = hz - 8 - d * d * 14;
      if (dz > floor) S.ell(hx + 2, hy - 2, dz, 1.3, 1.3, 2, DR);
    }
    S.spark(wx + 9, wy - 3, 16, Math.round(2.6 * Math.sin(t * 3) - 0.8), "#c49440", "#ffffff");
    S.steam(wx + 4, wy - 10, 20, 11, f, 4);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return tsukemen_set_iso;
},
function(){
const pirozhki_bun_iso = (() => {
  // ピロシキ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 1.111, OX = 45, OY = 55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CR = R(["#8a3c0c", "#b9601a", "#de8a26", "#f6b23c", "#ffd66e"]), HI = R("#fff0b0"), DO = R(["#e8b866", "#f8d894", "#ffeab8", "#fff4d4"]);
  const FI = R(["#3c170c", "#5e2812", "#86401a", "#a85a24"]), C1 = R("#b86a2c"), C2 = R("#4a1e0e"), C3 = R("#d08a40");
  const WH = R(["#d8dcec", "#f4f6fc", "#ffffff"]), YK = R(["#e88a10", "#ffb520", "#ffdc50"]), GR = R("#67c24e");
  function build(f, t, S) {
    const crust = (cx, cy, cz) => (x, y, z) => {
      if (z > cz + 4 && Math.abs((x - cx) - (y - cy) * 0.2 + 3) < 1.1 && Math.abs(y - cy) < 7) return HI;
      return z < cz - 4 ? R("#b9601a") : CR;
    };
    S.ell(-8, -8, 8, 17, 11, 9, CR, crust(-8, -8, 8));
    // 割れた手前のパン（二つに分かれた断面）
    const half = (cx, cy, sx) => S.ell(cx, cy, 8, 11, 12, 9.5, CR, (x, y, z) => {
      if ((x - cx) * sx > 5.5) {
        const r = Math.hypot((y - cy) / 12, (z - 8) / 9.5);
        if (r > 0.8) return DO;
        const h = (Math.floor(y / 2) * 7 + Math.floor(z / 2) * 11 + 99) % 6;
        return h === 1 ? C1 : h === 3 ? C2 : h === 5 ? C3 : FI;
      }
      return crust(cx, cy, 8)(x, y, z);
    });
    // 左半分は断面を画面右下へ向けて切り落とす
    const cut = (cx, cy) => {
      const pts = [];
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; pts.push([cx, cy + Math.cos(a) * 11.5, 9 + Math.sin(a) * 9]); }
      S.plate(pts, 2, DO, (x, y, z) => {
        const r = Math.hypot((y - cy) / 11.5, (z - 9) / 9);
        if (r > 0.82) return r > 0.93 ? CR : DO;
        if (Math.hypot(y - cy + 2, z - 11) < 2) return YK;
        if (Math.hypot(y - cy + 2, z - 11) < 4) return WH;
        if (Math.hypot(y - cy - 5, z - 7) < 1.8 || Math.hypot(y - cy + 1, z - 4.5) < 1.6) return GR;
        const h = (Math.floor(y / 2) * 7 + Math.floor(z / 2) * 11 + 990) % 6;
        return h === 1 ? C1 : h === 3 ? C2 : h === 5 ? C3 : FI;
      });
    };
    const cx = -2, cy = 12;
    const soft = (x, y, z) => (z < 4 ? R("#b9601a") : CR);
    S.group(() => {
      for (let i = 0; i <= 12; i++) {
        const k = i / 12, rr = Math.min(1, 0.55 + 0.45 * Math.sin(k * Math.PI / 2 + 0.25));
        S.ell(cx - 12 + 12 * k, cy, 9, 4, 11.5 * rr, 9 * rr, CR, soft);
      }
    });
    S.tube([[cx - 11, cy + 2, 15.5], [cx - 5, cy + 3, 17.3], [cx + 1, cy + 2, 17.6]], 0.9, 0.9, HI);
    cut(cx + 4.5, cy);
    S.ell(17, 2, 6, 7, 8, 6.5, CR, crust(17, 2, 6));
    for (const [a, b] of [[12, 19], [17, 14], [6, 25]]) S.box(a, b, 0.8, 1.2, 1, 0.8, C3);
    S.steam(5, 10, 21, 22, f, 0);
    S.steam(8, 4, 18, 19, f, 8);
    S.spark(-16, -14, 26, Math.round(2.4 * Math.sin(t * 2) - 0.2));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return pirozhki_bun_iso;
},
function(){
const stollen_cake_iso = (() => {
  // シュトレン　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.714, OX = 40, OY = 54;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const SU = R(["#aab4d0", "#c9d2e8", "#e6ecf8", "#f6f8ff", "#ffffff"]), BD = R(["#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"]);
  const CR = R(["#c4822c", "#e0a444", "#f2c264", "#ffd98a"]), YE = R(["#d8971c", "#ffc531", "#ffe466", "#fff6b0"]);
  const RD = R(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  const CD = R(["#8a4a24", "#c4822c", "#d99a52", "#e8b86a"]);
  function build(f, t, S) {
    S.box(3, 2, 1.5, 29, 19, 1.5, BD);
    const loaf = (x0, x1, face) => {
      // 山形の断面を奥から手前へ並べた形
      const sec = x => [[x, -13, 3], [x, 13, 3], [x, 13.5, 9], [x, 9, 17], [x, 2, 22], [x, -5, 21], [x, -12, 13], [x, -13.5, 8]];
      const skin = (x, y, z) => {
        if (face && x > x1 - 0.3) {
          const d = Math.hypot(y - 0.5, z - 11);
          if (Math.abs(y) > 11.6 || z > 19.5 || z < 4.2 || Math.abs(y) * 0.9 + z > 25.5 || z - Math.abs(y) * 1.2 > 17) return SU;
          if (d < 3.6) return d < 1.5 ? R("#fff09a") : YE;
          for (const [a, b] of [[-6, 9], [5, 16], [7, 7], [-3, 18]]) if (Math.hypot(y - a, z - b) < 2.1) return RD;
          for (const [a, b] of [[-7, 14], [8, 12], [2, 5], [-4, 6]]) if (Math.hypot(y - a, z - b) < 1.9) return GR;
          return (Math.floor(y / 2) * 5 + Math.floor(z / 2) * 7 + 99) % 6 === 1 ? CD : CR;
        }
        if (z < 6.5) return z < 4.6 ? BD : CD;
        return (Math.floor(x / 2) * 13 + Math.floor(y / 2) * 7 + Math.floor(z / 2) * 3 + 999) % 19 === 0 ? R("#c9d2e8") : SU;
      };
      const a = sec(x0), b = sec(x1);
      const pl = a.length;
      for (let i = 1; i < pl - 1; i++) {
        const tri = [a[0], a[i], a[i + 1]].map(p => [(x0 + x1) / 2, p[1], p[2]]);
        S.plate(tri, x1 - x0, SU, skin);
      }
    };
    S.group(() => loaf(-24, 7, true));
    // 切り分けた一切れは手前に寝かせて断面を上に向ける
    const u = [[-11, 0], [11, 0], [11.5, 6], [8, 13], [2, 17], [-5, 16], [-10.5, 10], [-11.5, 4]];
    S.xf(Rz(-0.5), [20, 6, 3]);
    S.plate(u.map(p => [28 - p[1], 6 + p[0], 5]), 4.5, SU, (x, y, z) => {
      if (z < 7) return z < 4.4 ? BD : SU;
      const a = y - 6, b = 28 - x;
      if (Math.abs(a) > 9.2 || b < 2 || b > 14.4 || Math.abs(a) * 0.9 + b > 18.5) return SU;
      const d = Math.hypot(a, b - 8);
      if (d < 3.4) return d < 1.4 ? R("#fff09a") : YE;
      for (const [p, q] of [[-6, 5], [4.5, 11.5], [6, 4]]) if (Math.hypot(a - p, b - q) < 2.1) return RD;
      for (const [p, q] of [[-4, 11.5], [6.5, 8.5], [-1, 3]]) if (Math.hypot(a - p, b - q) < 1.9) return GR;
      return (Math.floor(a / 2) * 5 + Math.floor(b / 2) * 7 + 99) % 6 === 1 ? CD : CR;
    });
    S.xf(null);
    for (let i = 0; i < 16; i++) {
      const z = 44 - ((i * 13 + f) % 48) * 0.55, x = -26 + (i * 23) % 52 + Math.round(1.5 * Math.sin(t * 2 + i)), y = -20 + (i * 17) % 22;
      if (z > 25) { S.fx(x, y, z, "#ffffff"); S.fx(x, y, z, "#aab4d0", 1, 0); S.fx(x, y, z, "#aab4d0", 0, 1); }
    }
    const gl = [[-18, 2, 23], [-6, -4, 24], [2, 6, 21], [-12, 13, 11], [20, 2, 23]];
    for (let i = 0; i < gl.length; i++) S.spark(...gl[i], Math.round(3 * Math.sin(t * 2 + i * 2.1) - 1.2), "#8fb8ff", "#ffffff");
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return stollen_cake_iso;
},
function(){
const buche_de_noel_iso = (() => {
  // ブッシュドノエル　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.833, OX = 40, OY = 54;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CH = R(["#2e130e", "#4e2416", "#6e361c", "#925028", "#b87038"]), WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#f4f7fd", "#ffffff"]);
  const CRM = R(["#e8b060", "#ffd890", "#ffe8b4"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  const RD = R(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]), DKC = R("#4e2416"), LT = R("#b87038");
  function build(f, t, S) {
    S.cyl(0, 0, 0, 3, 27, 29, WH);
    // 丸太（x方向に寝かせる）
    const bark = (x, y, z) => {
      const a = Math.atan2(z - 14, y);
      const s = Math.sin(a * 11 + Math.sin(x * 0.35) * 1.4);
      return s > 0.75 ? DKC : s < -0.8 && Math.sin(x * 0.5 + a * 3) > 0.2 ? LT : CH;
    };
    S.xf(Ry(Math.PI / 2), [0, 0, 14]);
    S.cyl(0, 0, -6, 30, 11.5, 11.5, CH, (x, y, z) => {
      const wx = z - 14, rz = -x;
      if (wx < 15.8) return bark(wx, y, rz + 14);
      const r = Math.hypot(y, rz);
      if (r > 9.3) return CH;
      const sp = (r - 1.6 * (Math.atan2(rz, y) + Math.PI) / TAU * 1.9 + 30) % 3.2;
      return sp < 1.1 && r > 1 ? R("#6e361c") : CRM;
    });
    S.xf(null);
    S.xf(Rx(-0.35), [-9, 8, 18]);
    S.cyl(-9, 8, 18, 28, 6, 6, CH, (x, y, z) => {
      if (z > 27.8) { const r = Math.hypot(x + 9, y - 8); return r > 4.6 ? CH : Math.floor(r / 1.3) % 2 ? R("#8a4a24") : R("#f0c88a"); }
      return Math.sin(Math.atan2(y - 8, x + 9) * 9) > 0.6 ? DKC : CH;
    });
    S.xf(null);
    // 粉糖のアイシング
    S.group(() => {
      S.tube([[-19, -1, 25.5], [-10, 1, 25.8], [3, -1, 25.5], [14, 0, 25.5]], 2.4, 2.4, WH);
      for (const [x, y, h] of [[-15, 4, 4], [0, 4, 5], [9, -2, 3], [15, 5, 3]]) S.ell(x, y, 25 - h * 0.6, 2, 2, h, WH);
    });
    const leaf = (a) => {
      const c = Math.cos(a), s = Math.sin(a), P = (u, v, z) => [8 + c * u - s * v, 0 + s * u + c * v, z];
      S.plate([P(0, 0, 28), P(5, 3.6, 29.5), P(11, 0, 30), P(5, -3.6, 29.5)], 1.6, GR, (x, y) => (Math.abs((x - 8) * s - y * c) < 0.7 ? R("#b0e56c") : GR));
    };
    leaf(-0.4);
    leaf(2.0);
    for (const [x, y, z] of [[8, 2, 30], [11, -1, 29], [7, -3, 29.5]]) S.ell(x, y, z, 3, 3, 3, RD, (a, b, c) => (Math.hypot(a - x, b - y - 1.6, c - z - 2) < 1.6 ? R("#ffd0c0") : RD));
    const cxx = -2, cyy = 0;
    S.cyl(cxx, cyy, 27, 39, 2.6, 2.6, WH, (x, y, z) => ((Math.atan2(y - cyy, x - cxx) * 2 + z * 0.7 + 99) % 4 < 1.3 ? RD : WH));
    S.tube([[cxx, cyy, 39], [cxx, cyy, 41]], 0.7, 0.7, F("#251728"));
    const w = [0, 1, 0, -1][Math.floor(f / 3) % 4], h = [0, 1, 0, 0, 1, 1][Math.floor(f / 2) % 6];
    S.group(() => {
      S.ell(cxx, cyy, 43.5, 2.8, 2.8, 3, F("#ff6a18"));
      S.ell(cxx + w * 0.6, cyy - w * 0.6, 46 + h * 0.5, 1.6, 1.6, 2.6 + h, F("#ff9c32"));
      S.ell(cxx + 0.8, cyy + 0.8, 43.5, 1.6, 1.6, 2.2, F("#fff6b0"));
    });
    for (const [x, y] of [[20, 9], [12, 19], [-2, 22], [23, -6], [-14, 18]]) { S.ell(x, y, 3.8, 1.5, 1.5, 1.2, RD); }
    S.spark(16, -18, 38, Math.round(3 * Math.sin(t * 2) - 0.5));
    S.spark(-24, 8, 16, Math.round(3 * Math.sin(t * 2 + 2.5) - 0.8));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return buche_de_noel_iso;
},
function(){
const mooncake_geppei_iso = (() => {
  // 月餅　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.959, OX = 38, OY = 48;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const MC = R(["#6a2c0a", "#94460f", "#bc6416", "#dd8a24", "#f8b848"]), DK = R(["#4e1e08", "#6a2c0a", "#94460f", "#bc6416"]);
  const TP = R(["#a8540f", "#cc7a1c", "#e8982c", "#fbba4a"]), EM = R(["#bc6416", "#e0901f", "#ffc050"]), GV = R(["#7a360c", "#94460f", "#bc6416"]);
  const PA = R(["#8a4a1c", "#b06a28", "#cc8a3c"]), YK = R(["#e07c08", "#f79e14", "#ffc02c", "#ffda58"]), HI = R("#ffd878");
  function build(f, t, S) {
    const cx = -2, cy = -13;
    // 花形の型押し月餅
    S.group(() => {
      S.cyl(cx, cy, 0, 11, 16, 16, MC);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        S.cyl(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 0, 11, 4.6, 4.6, MC, (x, y, z) => (z > 10.9 ? TP : z < 2 ? DK : null));
      }
      S.cyl(cx, cy, 11, 13, 17, 15.5, TP, (x, y, z) => {
        if (z < 12.9) return TP;
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const sweep = Math.cos(a - t) > 0.93 && r > 6;
        if (r < 3.4) return HI;
        if (r < 4.8) return GV;
        const petal = 9.5 + 2.6 * Math.cos(a * 6);
        if (r < petal - 1.3) return Math.abs(Math.sin(a * 3 + 1.57)) < 0.18 ? GV : sweep ? HI : EM;
        if (r < petal) return GV;
        if (r > 13.2 && r < 14.4) return GV;
        return sweep ? HI : TP;
      });
    });
    // 手前の切った半分（断面は左下向き）
    const hx = 5, hy = 19;
    const half = [];
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; half.push([hx + Math.cos(a) * 15, hy + Math.sin(a) * 13, 6]); }
    S.plate(half, 12, MC, (x, y, z) => {
      if (z > 11.7) return y > hy - 1.4 || Math.hypot(x - hx, y - hy) > 12 ? GV : TP;
      if (y > hy - 0.4) {
        const u = x - hx;
        if (Math.abs(u) > 13 || z < 1.8 || z > 10.2) return MC;
        const d = Math.hypot(u, (z - 6) * 1.5);
        if (d < 6.4) return Math.hypot(u + 2, z - 8) < 1.6 ? R("#fff09a") : YK;
        return PA;
      }
      return z < 2 ? DK : MC;
    });
    for (let i = 0; i < 2; i++) {
      const a = t + i * Math.PI;
      S.spark(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, 15, 3, "#fff09a", "#ffffff");
      for (let k = 2; k < 8; k++) S.fx(cx + Math.cos(a - k * 0.08) * 16, cy + Math.sin(a - k * 0.08) * 16, 15, k < 5 ? "#fff6c2" : "#ffd878");
    }
    S.spark(8, -22, 24, Math.round(3 * Math.sin(t * 2) - 0.5));
    S.spark(-6, 26, 6, Math.round(3 * Math.sin(t * 2 + 3) - 0.5));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return mooncake_geppei_iso;
},
function(){
const annin_tofu_iso = (() => {
  // 杏仁豆腐　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.814, OX = 40, OY = 52;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const thr = new Float32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 暗→明の5段階の色を作る
  function R(a) {
    if (typeof a === "string") { const b = rgb(a); return [mix(b, DARK, 0.52), mix(b, DARK, 0.26), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.55)].map(pack); }
    const c = a.map(rgb), n = c.length;
    if (n >= 5) return c.slice(0, 5).map(pack);
    if (n === 4) return [c[0], c[1], c[2], c[3], mix(c[3], LIGHT, 0.4)].map(pack);
    return [mix(c[0], DARK, 0.3), c[0], c[1], c[n - 1], mix(c[n - 1], LIGHT, 0.4)].map(pack);
  }
  function F(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1, 2].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]));
    }
    return out;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0, grp = 0, crisp = 7;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.h = crisp; o.M = curM; o.T = curT; o.id = grp || ++gid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function scr(x, y, z) {
    const p = world(x, y, z);
    return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])), p[0] + p[1] + p[2]];
  }
  const S = {
    // 以降の部品を pivot 中心に M で回し、T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    // 以降の部品の縁に線を入れる段差の大きさ
    edge(v = 7) { crisp = v; },
    // ひとかたまりの部品（内側に境目の線を引かない）
    group(fn) { const prev = grp; grp = prev || ++gid; fn(); grp = prev; },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, -(x - hx), 0, 1, 0, y + hy, 0, -1, 0, -(y - hy), 0, 0, 1, z + hz, 0, 0, -1, -(z - hz)];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 円柱・円すい台（下半径r0・上半径r1）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 2点を結ぶ円すい（角・くちばし・針）
    cone(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const h = Math.hypot(d[0], d[1]), ang = Math.atan2(h, d[2]), yaw = h < 1e-6 ? 0 : Math.atan2(d[1], d[0]);
      const M = curM, T = curT, m = mul(Rz(yaw), Ry(ang));
      curT = world(a[0], a[1], a[2]);
      curM = M ? mul(M, m) : m;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
    },
    // 平らな凸多角形に厚みをつけた板
    plate(pts, th, mat, pat) {
      const n = pts.length, c = [0, 1, 2].map(k => pts.reduce((s, p) => s + p[k], 0) / n);
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const d = nx * c[0] + ny * c[1] + nz * c[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, -d + th / 2];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
        let ax = ey * nz - ez * ny, ay = ez * nx - ex * nz, az = ex * ny - ey * nx;
        const m = Math.hypot(ax, ay, az);
        if (m < 1e-6) continue;
        ax /= m; ay /= m; az /= m;
        if (ax * (c[0] - a[0]) + ay * (c[1] - a[1]) + az * (c[2] - a[2]) > 0) { ax = -ax; ay = -ay; az = -az; }
        pl.push(ax, ay, az, ax * a[0] + ay * a[1] + az * a[2]);
      }
      add(0, { pl, c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + th, mat, pat });
    },
    // 点列に沿って球を並べた管（腕・しっぽ・ひも）
    tube(pts, r0, r1, mat, pat) {
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
        const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 立体の表面に置くドット模様（手前に何かあれば隠れる）
    stamp(x, y, z, rows, pal, tol = 3) { const q = scr(x, y, z); post.push({ s: 1, x: q[0], y: q[1], d: q[2] + tol, rows, pal }); },
    line(a, b, color, tol = 2.5) {
      const p = scr(a[0], a[1], a[2]), q = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) post.push({ s: 0, x: Math.round(p[0] + (q[0] - p[0]) * i / n), y: Math.round(p[1] + (q[1] - p[1]) * i / n), d: p[2] + (q[2] - p[2]) * i / n + tol, c: C(color) });
    },
    // 3D位置から画面上で (dx,dy) ずらした光の粒（最前面）
    fx(x, y, z, color, dx = 0, dy = 0) { const q = scr(x, y, z); post.push({ s: 0, x: q[0] + dx, y: q[1] + dy, d: 1e9, c: C(color) }); },
    spark(x, y, z, r, edge = "#ffb52e", core = "#fff6c2") {
      if (r < 0) return;
      S.fx(x, y, z, core);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? edge : core;
        S.fx(x, y, z, c, -k, 0); S.fx(x, y, z, c, k, 0); S.fx(x, y, z, c, 0, -k); S.fx(x, y, z, c, 0, k);
      }
    },
    steam(x, y, z, h, f, off) {
      for (let p = 0; p < 2; p++) {
        const q = ((f + off + p * 12) % 24) / 24, rise = Math.round(q * h), len = q < 0.7 ? 5 : 3;
        for (let k = 0; k < len; k++) {
          const dy = -rise - k, dx = Math.round(1.8 * Math.sin((dy + p * 5) * 0.55 + f * TAU / 24));
          S.fx(x, y, z, "#ffffff", dx, dy); S.fx(x, y, z, "#aebbd6", dx + 1, dy);
        }
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(Math.min(sa, sb), za), top = Math.max(sa, sb);
      if (top >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (top < lo) return false;
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; post = []; curM = null; curT = null; gid = 0; grp = 0; crisp = 7;
    build(f, f * TAU / 48, S);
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
          if (p.pat) r = p.pat(hlx, hly, hlz) || r;
          dep[i] = dv; oid[i] = p.id; thr[i] = p.h;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 輪郭と、手前の部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i];
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + thr[j];
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of post) {
      if (!q.s) {
        if (q.d >= dep[q.y * size + q.x] || !col[q.y * size + q.x]) set(q.x, q.y, q.c);
        continue;
      }
      const h = q.rows.length, w = q.rows[0].length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = q.rows[j][i], x = q.x - (w >> 1) + i, y = q.y - (h >> 1) + j;
          if (ch !== "." && q.d >= dep[y * size + x]) set(x, y, C(q.pal[ch]));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const PB = R(["#8a9abf", "#b8c6e0", "#dce6f6", "#f6faff", "#ffffff"]), SY = R(["#6cc4d4", "#8edbe4", "#b4eef0", "#d8fbf8"]);
  const TF = R(["#c4d2ea", "#dbe5f6", "#f2f6ff", "#ffffff", "#ffffff"]), B1 = R("#2c4a94"), B2 = R("#3d72c8");
  const RD = R(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]);
  function build(f, t, S) {
    S.cyl(0, 0, -4, 0, 12, 13, R("#b8c6e0"));
    S.cyl(0, 0, 0, 17, 16, 30, PB, (x, y, z) => {
      if (z > 16.9) { const r = Math.hypot(x, y); return r < 26 ? SY : r < 27.5 ? B1 : PB; }
      if (z > 11 && z < 13) return B1;
      const a = Math.atan2(y, x), u = ((a * 27 / 9 + 40) % 1) * 9 - 4.5;
      const d = Math.hypot(u, z - 6);
      return d < 3 && d > 1 ? B2 : PB;
    });
    const tofu = (x, y, z, ph) => {
      const j = Math.sin(t * 3 + ph), w = 8.4 + j * 0.8, h = 3.4 - j * 0.5, sk = j * 1.1;
      const top = [[x - w + sk, y + sk * 0.3, z], [x + sk, y - w * 0.8, z], [x + w + sk, y + sk * 0.3, z], [x + sk, y + w * 0.8, z]];
      S.plate(top.map(p => [p[0], p[1], p[2] + h]), h * 2, TF);
    };
    tofu(-10, -10, 18, 0);
    tofu(-11, 8, 18, 1.6);
    tofu(8, -11, 18, 3.1);
    tofu(7, 8, 18, 4.5);
    tofu(-3, -2, 25, 2.3);
    for (const [x, y, z] of [[-2, -1, 33], [-20, 3, 18], [19, -5, 18], [3, -20, 18], [0, 18, 19], [13, 13, 25]]) {
      const bz = z + Math.round(Math.sin(t * 2 + x));
      S.ell(x, y, bz, 3.2, 2.4, 2.2, RD, (a, b, c) => (Math.hypot(a - x, b - y - 1.4, c - bz - 1.6) < 1.5 ? R("#ffc0b0") : RD));
    }
    const gl = [[-20, 10, 19], [-16, -18, 24], [16, 3, 25], [-2, 24, 18], [20, -14, 19]];
    for (let i = 0; i < gl.length; i++) S.spark(...gl[i], Math.round(3 * Math.sin(t * 2 + i * 1.8) - 0.8), "#3ab0d0", "#ffffff");
    const rp = (f % 24) / 24;
    for (const [x, y] of [[-14 + rp * 6, 18], [20, -6 + rp * 6]]) { S.fx(x, y, 17.5, "#ffffff"); S.fx(x, y, 17.5, "#ffffff", 1, 0); }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return annin_tofu_iso;
}
]);
