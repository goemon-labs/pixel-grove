window.pixelBatch("4111-iso",[
function(){
const echidna_animal_iso = (() => {
  // ハリモグラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 1, OX = 40, OY = 49;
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

  const FUR = R(["#3a1e16", "#56301e", "#764628", "#996234", "#b88048"]), SP = R(["#a87838", "#dcb460", "#f8e094", "#fff6cc"]);
  const TIP = R("#6a4020"), FC = R(["#56301e", "#855030", "#b07442", "#d29a5e", "#e8bc80"]), NS = R(["#1c1014", "#3a2428", "#6a4a50"]);
  const TG = R(["#c03a60", "#ec5c80", "#ff96b0"]), SN = R(["#4a2a1c", "#6e422a", "#94603a", "#b98456"]), CL = F("#f8e094");
  function build(f, t, S) {
    const br = Math.sin(t * 2) * 0.6;
    for (const [x, y] of [[9, 9], [-9, 10], [9, -9], [-9, -10]]) {
      S.ell(x, y, 3, 4.5, 3.8, 3.5, FUR);
      for (let k = -1; k <= 1; k++) S.ell(x + 4.5, y + k * 2.2, 1, 1.4, 0.8, 0.8, CL);
    }
    S.ell(-2, 0, 13, 17, 13, 11 + br, FUR);
    const rows = [[-0.05, 17, 0], [0.33, 16, 0.5], [0.66, 14, 0], [0.98, 11, 0.5], [1.27, 7, 0]];
    for (const [el, n, off] of rows) {
      for (let i = 0; i < n; i++) {
        const az = (i + off) / n * TAU;
        const nx = Math.cos(el) * Math.cos(az), ny = Math.cos(el) * Math.sin(az), nz = Math.sin(el);
        if (nx > 0.55 && nz < 0.85) continue;
        const a = [-2 + nx * 15, ny * 11.5, 13 + nz * (9.5 + br)];
        let dx = nx - 0.55, dy = ny, dz = nz + 0.12;
        const l = Math.hypot(dx, dy, dz), len = 9;
        S.cone(a, [a[0] + dx / l * len, a[1] + dy / l * len, a[2] + dz / l * len], 2.1, 0.35, SP, (x, y, z) => (z > 6.6 ? TIP : null));
      }
    }
    const tw = [0, -1, 0, 1][Math.floor(f / 3) % 4] * (f % 24 < 12 ? 1 : 0);
    S.ell(15, 1, 14, 8.5, 8.5, 8, FC);
    S.tube([[19, 2, 13], [25, 3, 11], [30, 4, 9 + tw]], 4, 1.8, SN);
    S.ell(31, 4.2, 9 + tw, 2.3, 2.3, 2.1, NS);
    S.ell(12, 9, 19, 2.6, 1.8, 3, FUR);
    const eye = { K: "#251728", W: "#ffffff" };
    S.stamp(20, 8, 17, [".KK.", "KWKK", "KKKK", ".KK."], eye, 6);
    for (let k = 0; k < 3; k++) S.fx(21, 7, 12, "#ff8d69", k - 1, 0);
    const q = f % 24;
    if (q > 8 && q < 22) {
      const L = Math.sin((q - 8) / 14 * Math.PI);
      S.tube(bez([31, 4, 8], [31 + 8 * L, 4, 8 - 2 * L], [31 + 6 * L, 5, 8 - 7 * L], 8), 0.9, 1.2, TG);
    }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return echidna_animal_iso;
},
function(){
const kinkajou_iso = (() => {
  // キンカジュー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.769, OX = 42, OY = 64;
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

  const HN = R(["#7a3e14", "#a95e1c", "#d4842a", "#eda63e", "#ffc866"]), CRM = R(["#d89a50", "#f4c078", "#ffdca0", "#fff0c8"]);
  const BR = R(["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  const PK = R(["#a04a40", "#d87868", "#ffa894"]), TG = R(["#c03a60", "#ec5c80", "#ff96b0"]), NS = R(["#5a2028", "#8a3440", "#c06068"]);
  function build(f, t, S) {
    const sw = Math.sin(t) * 3.5;
    S.cone([-30, 0, 56], [30, 0, 56], 3.8, 3.2, BR, (x, y, z) => (Math.abs(y) < 0.8 && Math.floor(z / 7) % 2 ? R("#3a1c18") : null));
    const leaf = (x, y, z, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.plate([[x, y, z], [x + 5 * c - 3.4 * s, y + 5 * s + 3.4 * c, z + 1], [x + 11 * c, y + 11 * s, z - 1], [x + 5 * c + 3.4 * s, y + 5 * s - 3.4 * c, z + 1]], 1.6, GR);
    };
    leaf(-23, 1, 58, 2.3);
    leaf(23, 1, 58, 0.8);
    const bx = sw * 0.7, hx = sw * 1.1;
    const tail = bez([bx, -4, 34], [bx + 14, -5, 46], [6, -5, 55], 8).concat(bez([6, -5, 55], [4, -3, 63], [3, 2, 60], 6), bez([3, 2, 60], [1, 7, 52], [-5, 2, 49], 6));
    S.tube(tail, 3.6, 2.2, HN);
    S.ell(bx, 0, 30, 10, 10, 12, HN, (x, y, z) => (y > 4 && Math.abs(x - bx) < 6 && z < 34 ? CRM : null));
    for (const d of [-1, 1]) {
      S.tube([[bx + d * 7, 3, 34], [bx + d * 13, 6, 30 - d * sw * 0.4], [bx + d * 14, 9, 25 - d * sw * 0.4]], 3.4, 2.8, HN);
      S.ell(bx + d * 14, 10, 23.5 - d * sw * 0.4, 3, 2.6, 2.6, CRM);
      S.ell(bx + d * 8, -3, 41, 4.2, 4.2, 5, HN);
    }
    const hz = 17;
    for (const d of [-1, 1]) {
      S.ell(hx + d * 10.5, 4, hz + 9, 4.2, 3, 4.6, HN, (x, y, z) => (y > 5.4 && Math.hypot(x - hx - d * 10.5, z - hz - 9) < 3 ? PK : null));
    }
    S.ell(hx, 6, hz, 12, 11, 11, HN, (x, y, z) => {
      const u = x - hx, w = z - hz;
      return y > 9 && (Math.hypot(u - 4.5, w + 1) < 6 || Math.hypot(u + 4.5, w + 1) < 6 || Math.hypot(u, (w + 6) * 1.3) < 7) ? CRM : null;
    });
    const pal = { K: "#1c0c10", B: "#5a2a14", W: "#ffffff", Y: "#ffcf6a" };
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) {
      S.stamp(hx + d * 5.8, 15.5, hz + 1, blink ? [".......", "K.....K", ".KKKKK.", "......."] : [".KKKK.", "KWWKKK", "KWWKKK", "KKKKKK", "KKKBYK", ".KKKK."], pal, 8);
    }
    S.ell(hx, 16.5, hz - 3.5, 2.6, 2, 1.8, NS);
    S.stamp(hx, 17, hz - 7.5, ["..K..", ".K.K.", "K...K"], pal, 8);
    const L = Math.max(0, Math.sin((f % 24) / 24 * TAU));
    if (L > 0.1) S.tube(bez([hx, 15, hz - 8], [hx, 17 + 3 * L, hz - 9 - 2 * L], [hx + 5 * L, 18 + 3 * L, hz - 9 - 6 * L], 8), 1.5, 1.2, TG);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return kinkajou_iso;
},
function(){
const slow_loris_iso = (() => {
  // スローロリス　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.795, OX = 41, OY = 62;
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

  const LF = R(["#6a4630", "#93684a", "#bb9068", "#dab48a", "#f2d6ae"]), DKB = R(["#3a1c14", "#5a2e1c", "#7e4626"]);
  const FC = R(["#d8b890", "#f0d8b4", "#fff0d8"]), BL = R(["#c8a078", "#e8c8a0", "#fbe4c4"]), PK = R(["#c87860", "#eaa084", "#ffc8a8"]);
  const BR = R(["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  const NS = R(["#4a1c20", "#8a3a44", "#c06870"]), EAR = R("#d87868");
  function build(f, t, S) {
    S.cone([-30, 2, 9], [30, 2, 9], 5, 4.2, BR, (x, y, z) => (Math.abs(x + 1) < 0.9 && Math.floor(z / 8) % 2 ? R("#3a1c18") : null));
    const leaf = (x, y, z, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.plate([[x, y, z], [x + 5 * c - 3.6 * s, y + 5 * s + 3.6 * c, z], [x + 12 * c, y + 12 * s, z - 1], [x + 5 * c + 3.6 * s, y + 5 * s - 3.6 * c, z]], 1.6, GR);
    };
    leaf(-22, 5, 7, 2.2);
    leaf(24, -1, 13, -0.6);
    const br = Math.sin(t * 2) * 0.6;
    S.ell(0, -2, 24, 13.5, 12, 14 + br, LF, (x, y, z) => (y > 3 && Math.abs(x) < 8.5 && z < 28 ? BL : y < -6 && Math.abs(x) < 2 ? DKB : null));
    for (const d of [-1, 1]) {
      S.tube([[d * 10, 1, 29], [d * 15, 5, 22], [d * 13, 7, 15]], 4.6, 3.6, LF);
      S.ell(d * 13, 7, 13.5, 4.4, 3.8, 3, PK);
      for (let k = -1; k <= 1; k++) S.ell(d * 13 + k * 2.4, 9.5, 11, 0.9, 1.2, 2, R("#7a3428"));
      S.ell(d * 7, 6, 15, 4.5, 4, 3, LF);
      S.ell(d * 7, 8.5, 13, 3.2, 3, 2, PK);
    }
    const turn = 0.45 * Math.sin(t), hz = 43;
    S.xf(Rz(turn), [0, 1, hz]);
    for (const d of [-1, 1]) S.ell(d * 13, -1, hz + 9, 5, 3, 5, LF, (x, y, z) => (y > 0.4 && Math.hypot(x - d * 13, z - hz - 9) < 3 ? EAR : null));
    const nz = v => v;
    S.ell(0, 1, hz, 15, 12.5, 12.5, LF, (x, y, z) => {
      if (y < 4) return Math.abs(x) < 1.6 && z > hz + 6 ? DKB : null;
      const u = Math.abs(x), w = z - hz;
      const patch = Math.hypot((u - 6.6) * 1.05 - (w - 0) * 0.15, w * 0.92);
      if (patch < 6.6) return DKB;
      if (u < 1.8 && w > -5 && w < 10) return FC;
      return w < 2 && Math.hypot(u * 0.8, w + 3) < 11 ? FC : null;
    });
    const pal = { K: "#1c0c10", B: "#40200c", W: "#ffffff", Y: "#ffb52e", C: "#f2d6ae" };
    const blink = f >= 20 && f < 30;
    for (const d of [-1, 1]) {
      let rows = [".YYYYY.", "YKWWKKY", "YKWWKKY", "YKKKKKY", "YKKKKYY", "YKKKYKY", ".YYYYY."];
      if (blink) rows = f === 20 || f === 21 || f >= 28 ? [".......", "CCCCCCC", "YKKKKKY", "YKKKKKY", ".YYYYY."] : [".......", "C.....C", ".CCCCC.", "......."];
      S.stamp(d * 6.6, 12.6, hz, rows, pal, 9);
    }
    S.ell(0, 13.2, hz - 5, 2.6, 1.8, 1.8, NS);
    S.stamp(0, 13.5, hz - 8.5, ["..K..", ".K.K.", "K...K"], pal, 8);
    S.xf(null);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return slow_loris_iso;
},
function(){
const african_wild_dog_iso = (() => {
  // リカオン　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.897, OX = 41, OY = 61;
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

  const TAN = R(["#8a5014", "#b4741e", "#d89830", "#f0bc50"]), BK = R(["#1c1218", "#2e2028", "#46323a", "#624a50"]);
  const WT = R(["#b8b4c4", "#dcdae6", "#ffffff"]), EI = R(["#7a4a40", "#b07868", "#dca890"]), LG = R(["#5a3810", "#7a5016", "#9a6a20"]);
  const TG = R(["#d04868", "#ff80a0"]);
  function build(f, t, S) {
    const bob = Math.sin(t * 2) * 0.7, wag = Math.sin(t * 3);
    const spots = (list, base) => (x, y, z) => { for (const [a, b, c, r, m] of list) if (Math.hypot(x - a, y - b, z - c) < r) return m; return base; };
    const tp = bez([-15, 0, 26], [-27, wag * 5, 30], [-27, wag * 9, 14], 10);
    S.tube(tp.slice(0, 7), 3, 3.8, TAN);
    S.tube(tp.slice(3, 6), 3.8, 3.8, BK);
    S.tube(tp.slice(6), 3.9, 1.8, WT);
    const leg = (x, y, fx, m) => {
      S.tube([[x, y, 20], [fx - 1.5, y * 1.05, 10], [fx, y * 1.05, 2.5]], 3.4, 2.1, m, spots([[fx - 1, y, 12, 4.5, BK], [x, y, 18, 4, WT]], m));
      S.ell(fx + 1.6, y * 1.05, 2, 3.6, 2.8, 2, m);
    };
    leg(-11, -6, -8, LG);
    leg(9, -6, 6, LG);
    const body = spots([[-12, 6, 30, 7.5, BK], [2, 8, 22, 7, BK], [8, -1, 36, 6.5, BK], [-3, 8, 30, 4.5, WT], [-18, 3, 22, 5, WT], [12, 8, 22, 5, WT], [-8, -2, 36, 5.5, BK], [0, 6, 17, 5, BK], [3, 2, 35, 3.5, WT]], TAN);
    S.group(() => {
      S.ell(-6, 0, 26 + bob * 0.5, 13, 9, 9.5, TAN, body);
      S.ell(6, 0, 27 + bob * 0.5, 10, 9.5, 10.5, TAN, body);
    });
    leg(-13, 7, -14, TAN);
    leg(10, 7, 13, TAN);
    S.tube([[10, 0, 29], [17, 1, 37 + bob]], 7.5, 6.8, TAN, spots([[10, 6, 33, 6, BK], [18, 6, 31, 5, WT]], TAN));
    const q = f % 24, hz = 41 + bob;
    const ear = (side, a) => {
      S.xf(Rx(-side * a), [17, side * 5, hz + 4]);
      S.ell(17, side * 8.5, hz + 11, 2.6, 6, 9, BK, (x, y, z) => (x > 17.8 && Math.hypot((y - side * 8.5) / 3.8, (z - hz - 11) / 6.4) < 1 ? EI : null));
      S.xf(null);
    };
    ear(-1, 0.25 + (q < 8 ? Math.sin(q / 8 * Math.PI) * 0.4 : 0));
    S.ell(20, 2, hz, 9, 8.6, 8.4, TAN, (x, y, z) => (Math.abs(y - 2) < 1.3 && z > hz + 1 ? BK : z < hz - 4 ? WT : null));
    ear(1, 0.15 + (q >= 12 && q < 20 ? Math.sin((q - 12) / 8 * Math.PI) * 0.4 : 0));
    S.tube([[25, 3, hz - 2], [31, 4, hz - 4]], 4.8, 3.4, BK);
    S.ell(34, 4.4, hz - 3, 2.2, 2.3, 2, F("#1c1218"));
    S.fx(34, 4.4, hz - 1.5, "#8a7a88");
    S.stamp(27, 8, hz + 2.5, [".YY.", "YWKY", "YKKY", ".YY."], { Y: "#ffc840", K: "#1c1014", W: "#ffffff" }, 6);
    S.line([29, 8, hz - 5], [33, 6, hz - 5], "#000000", 5);
    if (q > 14) S.ell(31, 6, hz - 7.5, 1.6, 1.6, 2.4, TG);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return african_wild_dog_iso;
},
function(){
const flying_fox_bat_iso = (() => {
  // オオコウモリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.778, OX = 39, OY = 69;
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

  const BF = R(["#2a1618", "#452624", "#633a30", "#82503c"]), OF = R(["#a84808", "#d86c10", "#fa9422", "#ffb844", "#ffd878"]);
  const WG = R(["#241a2c", "#3a2c46", "#53405e", "#6c567a"]), VN = R("#8a72a0"), MZ = R(["#452624", "#633a30", "#82503c", "#a87058"]);
  const BR = R(["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"]), GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]);
  const FR = R(["#7a1038", "#b01c48", "#e03458", "#ff6a7a", "#ffa0a0"]), IE = R(["#a05050", "#d88070"]);
  function build(f, t, S) {
    const o = (1 - Math.cos(t)) / 2;
    S.cone([-32, -2, 60], [32, -2, 60], 3.6, 3.6, BR);
    const leaf = (x, y, z, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.plate([[x, y, z], [x + 4 * c, y + 4, z - 4 * s], [x + 2 * c, y + 2, z - 12], [x - 3 * c, y - 2, z - 5]], 1.6, GR);
    };
    leaf(-26, 0, 58, 0.5);
    leaf(27, 0, 58, -0.2);
    for (const d of [-1, 1]) {
      S.tube([[d * 5, 0, 46], [d * 7, -1, 57]], 2.8, 2, BF);
      S.ell(d * 7, -1, 60, 2.4, 3.8, 3.2, BF);
    }
    S.ell(0, 0, 38, 9.5, 8.5, 12.5, BF);
    const wing = (d) => {
      const P = (v, z, y = 0) => [d * v, y - v * 0.04, z];
      if (o < 0.25) {
        const wrap = [[d * 8, 3, 48], [d * 13, 6, 38], [d * 10, 8, 20], [d * 4, 10, 14], [d * 2, 10, 24], [d * 6, 8, 38]];
        S.group(() => {
          for (let i = 1; i < wrap.length - 1; i++) S.plate([wrap[0], wrap[i], wrap[i + 1]], 1.6, WG);
        });
        S.line(wrap[0], wrap[3], "#8a72a0", 4);
        S.tube([wrap[0], wrap[1]], 2.2, 1.6, BF);
        return;
      }
      const wx = 14 + 14 * o, tx = 11 + 20 * o;
      const root = P(5, 47), wrist = P(wx, 45 + 8 * o), tips = [P(tx + 3, 32 + 5 * o), P(tx, 18 + 6 * o), P(tx * 0.66, 20 + 3 * o), P(tx * 0.4, 14 + 5 * o), P(4, 26)];
      const pts = [root, wrist, ...tips];
      S.group(() => {
        for (let i = 1; i < pts.length - 1; i++) S.plate([root, pts[i], pts[i + 1]], 1.4, WG);
      });
      for (const k of [2, 3, 5]) S.line(wrist, pts[k], "#8a72a0", 4);
      S.tube([root, wrist], 2.3, 1.6, BF);
      S.ell(wrist[0], wrist[1], wrist[2] + 2, 1, 1, 1.8, F("#ffd878"));
    };
    wing(-1);
    wing(1);
    S.group(() => {
      S.ell(0, 3, 33, 10.5, 8, 8, OF);
      for (let i = 0; i < 6; i++) S.ell(-8 + i * 3.2, 7.5, 29 + Math.abs(i - 2.5) * 1.2, 2.2, 2.4, 4, OF);
    });
    const bite = f % 12 < 6 ? 0 : 1, hz = 22 - bite;
    for (const d of [-1, 1]) {
      S.plate([[d * 4, 5, hz - 4], [d * 14, 5, hz - 7], [d * 9, 5, hz + 4]], 2.4, BF, (x, y, z) => (y > 5.6 && Math.hypot(x - d * 9, z - hz + 2) < 3 ? IE : null));
    }
    S.ell(0, 5, hz, 10, 9, 8.5, OF);
    S.ell(0, 12, hz - 3.5, 5, 5, 4.5, MZ);
    const pal = { K: "#251728", W: "#ffffff" };
    for (const d of [-1, 1]) S.stamp(d * 5.2, 13.5, hz + 1.5, [".KKK.", "KWKKK", "KKKKK", ".KKK."], pal, 7);
    S.ell(0, 16.5, hz - 3, 2.3, 1.6, 1.6, F("#1c1014"));
    S.ell(0, 12, 8.5, 7, 6.5, 6, FR, (x, y, z) => (f >= 6 && Math.hypot(x + 4, y - 16, z - 12) < 4 ? R("#ffe8a0") : Math.hypot(x + 3, y - 17, z - 10) < 1.8 ? R("#ffffff") : null));
    for (const d of [-1, 1]) S.ell(d * 7, 13, 11, 2.4, 2.4, 2.4, BF);
    if (bite) for (const [x, c, z] of [[-13, "#ffb844", 11], [13, "#ffb844", 12], [-15, "#e03458", 7], [15, "#e03458", 7]]) { S.fx(x, 12, z, c); S.fx(x, 12, z, c, 1, 0); }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return flying_fox_bat_iso;
},
function(){
const cassowary_iso = (() => {
  // ヒクイドリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 1, OX = 37, OY = 65;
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

  const BK = R(["#100c18", "#1e1a2c", "#302c44", "#48445e", "#66627e"]), NB = R(["#14328a", "#1c58c0", "#2a86e8", "#54b4ff", "#a0dcff"]);
  const LG = R(["#4a4038", "#6a5e50", "#8e8070", "#b4a490"]), LF = R(["#383028", "#4e4438", "#6a5e50"]);
  const RD = R(["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]), CQ = R(["#4a2a14", "#7a4a20", "#a87034", "#d09c54"]);
  const BKB = R(["#3a3238", "#5e545a", "#8a8088", "#b8b0b4"]), NAIL = F("#241a14");
  function build(f, t, S) {
    const dx = 3 * Math.sin(t), step = Math.max(0, Math.sin(t * 2));
    const leg = (y, fx, fz, m) => {
      S.tube([[0, y, 24], [-4, y, 13], [fx, y, fz]], 3.6, 2.4, m);
      for (const [a, b] of [[9, 2], [8, -3], [6, 6]]) {
        S.tube([[fx, y, fz], [fx + a, y + b, fz - 0.5]], 2, 1.1, m);
        S.ell(fx + a + 1, y + b, fz - 0.6, 1.1, 1.1, 1, NAIL);
      }
    };
    leg(-6, 1 + step * 8, 2 + step * 7, LF);
    leg(6, -3, 2, LG);
    const feather = (x, y, z) => {
      const h = Math.floor((x + z * 1.3 + 200) / 3) * 7 + Math.floor((y - z * 0.6 + 200) / 3) * 11;
      const s = (x + z * 1.3 + 300) % 3;
      return s < 1 && h % 4 === 0 ? R("#66627e") : s < 1 && h % 4 === 2 ? R("#48445e") : BK;
    };
    S.group(() => {
      S.ell(-4, 0, 30, 16, 11.5, 12.5, BK, feather);
      for (let i = 0; i < 7; i++) {
        const y = -9 + i * 3;
        S.cone([-13, y, 29 - Math.abs(i - 3)], [-23 + Math.abs(i - 3) * 1.6, y * 1.15, 17 + Math.abs(i - 3)], 4, 1, BK, null);
      }
    });
    const hx = 17 + dx, hz = 52 - Math.abs(dx) * 0.35;
    S.tube(bez([8, 0, 35], [19, 0, 37], [hx - 1, 0, hz - 2], 10), 4.6, 3.3, NB);
    const wsw = Math.sin(t * 2) * 1.5;
    S.tube([[hx + 2.5, 2.5, hz - 8], [hx + 4 + wsw, 3, hz - 16]], 1.8, 2.6, RD);
    S.tube([[hx + 3.5, -1, hz - 9], [hx + 4.5 + wsw * 0.7, -1, hz - 14]], 1.4, 2.2, RD);
    S.ell(hx, 0, hz, 6.6, 5.8, 5.8, NB);
    const cq = [[hx - 5.5, 0, hz + 3], [hx - 4.5, 0, hz + 11], [hx - 1, 0, hz + 14], [hx + 3, 0, hz + 10], [hx + 4.5, 0, hz + 3]];
    S.plate(cq, 3, CQ);
    S.cone([hx + 4, 0, hz + 0.5], [hx + 16, 0, hz - 4], 3.2, 0.9, BKB);
    S.line([hx + 6, 2.6, hz - 1.5], [hx + 14, 1, hz - 4], "#241a20", 4);
    S.stamp(hx + 2.5, 5.6, hz + 1.5, [".YY.", "YWKY", "YKKY", ".YY."], { Y: "#ffb52e", K: "#251728", W: "#ffffff" }, 6);
    if (step > 0.1 && step < 0.6) for (const [a, b] of [[4, 12], [-8, 13], [13, 9]]) { S.fx(a, b, 1.5, "#c4ac88"); S.fx(a, b, 1.5, "#c4ac88", 1, 0); }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return cassowary_iso;
},
function(){
const albatross_iso = (() => {
  // アホウドリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.609, OX = 40, OY = 55;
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

  const WT = R(["#9aa6c6", "#c4cee6", "#e6ecfa", "#f6f9ff", "#ffffff"]), BT = R(["#14101c", "#262032", "#3c344a", "#564c66"]);
  const PK = R(["#b84a68", "#e87890", "#ffa8b4", "#ffd0d4"]), HK = R(["#c8a070", "#f0d0a0", "#fff0d0"]), LN = R("#c4cee6");
  function build(f, t, S) {
    const bob = 3 * Math.sin(t), roll = 0.16 * Math.sin(t + 1), tip = 4 * Math.sin(t * 2);
    S.xf(Rx(roll), [0, 0, 24], [0, 0, bob]);
    for (const d of [-1, 1]) {
      const P = (x, v, z) => [x, d * v, z];
      const root = P(9, 4, 26), r2 = P(-8, 4, 25), elbow = P(11, 20, 31), mid = P(-7, 20, 28);
      const end = P(4, 34, 28 + tip * 0.5), back = P(-11, 32, 27 + tip * 0.5), point = P(-10, 46, 26 + tip);
      const wm = (x, y) => (Math.abs(y) > 31 || (Math.abs(y) > 8 && x < -3.2 - (20 - Math.min(20, Math.abs(y))) * 0.4) ? BT : (Math.abs(y) > 10 && Math.abs(x + 1) < 0.6 ? LN : WT));
      S.group(() => {
        S.plate([root, elbow, mid, r2], 2.4, WT, wm);
        S.plate([elbow, end, back, mid], 2, WT, wm);
        S.plate([end, point, back], 1.6, BT);
      });
      S.tube([root, elbow, end], 1.7, 1, WT);
    }
    S.plate([[-10, -3, 25], [-23, -8, 26], [-24, 0, 26], [-23, 8, 26], [-10, 3, 25]], 2, WT, (x) => (x < -18 ? BT : WT));
    S.group(() => {
      S.ell(-1, 0, 24, 15, 7.5, 7.5, WT);
      S.ell(10, 0, 27, 8, 6.2, 6.6, WT);
    });
    S.ell(17, 0, 31, 7.5, 6.6, 6.6, WT);
    S.tube([[22, 0, 30.5], [28, 0, 29], [32, 0, 27.5]], 2.5, 1.6, PK);
    S.tube([[32.5, 0, 27.5], [33.5, 0, 25]], 1.6, 0.9, HK);
    S.line([23, 2.4, 29.5], [31, 1.6, 26.5], "#8a2c4a", 3);
    S.stamp(20.5, 6, 33, [".KK.", "KWKK", "KKKK", ".KK."], { K: "#251728", W: "#ffffff" }, 6);
    S.line([18, 6, 36.5], [23, 4.5, 36], "#8a94b4", 5);
    S.xf(null);
    for (const d of [-1, 1]) S.ell(-13, d * 3, 17 + bob, 3, 1.8, 1.2, PK);
    for (let i = 0; i < 4; i++) {
      const x = 20 - ((f * 2 + i * 13) % 48) * 0.75;
      const [y, z] = [[-30, 12], [30, 16], [-14, 4], [16, 6]][i];
      for (let k = 0; k < 8; k++) S.fx(x + k, y, z, k < 5 ? "#7fb4e8" : "#b8d8f8");
    }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return albatross_iso;
},
function(){
const rock_ptarmigan_iso = (() => {
  // ライチョウ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.833, OX = 39, OY = 59;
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

  const SN = R(["#5c74a8", "#8fa8d4", "#b4c8ea", "#d8e6fa", "#f4f9ff"]), PW = R(["#a4a8c4", "#cacee2", "#ecedf8", "#fbfbff", "#ffffff"]);
  const DK = R(["#1c1424", "#2e2238", "#453452", "#635070"]), RD = R(["#8a1020", "#d02432", "#ec3d3c", "#ff6a58"]), SH = R("#cacee2");
  function build(f, t, S) {
    const q = f % 24, shk = q < 12 ? (q % 2 ? 0.7 : -0.7) : 0, puff = q < 16 ? Math.sin(q / 16 * Math.PI) * 1.6 : 0;
    S.group(() => {
      S.cyl(0, 0, 0, 4, 24, 22, SN);
      S.ell(-12, -8, 4, 9, 9, 6, SN);
      S.ell(11, 12, 4, 8, 8, 4, SN);
      S.ell(9, -13, 4, 8, 8, 5, SN);
    });
    for (const y of [-4, 0, 4]) S.cone([-12, y, 17], [-26, y * 1.9, 14], 3.4, 1.8, DK);
    const tex = (x, y, z) => ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11 + Math.floor(y / 3) * 5 + 999) % 9 === 0 && Math.floor(x + z + 90) % 3 === 0 ? SH : PW);
    S.group(() => {
      S.ell(-2 + shk, 0, 18 + puff * 0.4, 17 + puff, 13.5 + puff, 13 + puff * 0.7, PW, tex);
      S.ell(7 + shk, 0, 20 + puff * 0.4, 11 + puff, 12 + puff, 13 + puff * 0.7, PW, tex);
    });
    S.ell(-5 + shk, 12 + puff, 17, 11, 3.5, 7, PW, (x, y, z) => (Math.abs(z - 16 + (x + 5) * 0.2) < 0.7 || Math.abs(z - 12.5 + (x + 5) * 0.2) < 0.7 ? R("#a4a8c4") : PW));
    const hx = 12 + shk, hz = 35 + puff;
    S.ell(hx, 0, hz, 10 + puff * 0.3, 9.5 + puff * 0.3, 9.5, PW, (x, y, z) => (y > 2 && x > hx + 2 && Math.abs(z - hz + (x - hx) * 0.15 - 0.3) < 1.5 ? DK : PW));
    S.cone([hx + 8.5, 2, hz - 1], [hx + 16, 3, hz - 4], 2.8, 0.6, DK);
    S.stamp(hx + 7, 7.5, hz + 1, [".KK.", "KWKK", "KKKK", ".KK."], { K: "#251728", W: "#ffffff" }, 9);
    for (let i = 0; i < 4; i++) S.ell(hx + 3 + i * 1.8, 6.5 - i * 0.4, hz + 6.6 - Math.abs(i - 1.5) * 0.5, 1.6, 1.6, 1.6, RD);
    for (const [x, y] of [[9, 9], [-4, 11]]) S.ell(x + shk, y, 6, 5, 4, 3, PW);
    S.group(() => { S.ell(14, 15, 3, 6, 5, 3, SN); S.ell(-6, 17, 3, 6, 5, 3, SN); });
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 5) % 24) / 24, a = i / 12 * TAU, r = 18 + p * 12;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, z = 16 + Math.sin(p * Math.PI) * (9 + i) - p * 8;
      S.fx(x, y, z, "#ffffff"); S.fx(x, y, z, "#7f9cd0", 1, 0); S.fx(x, y, z, "#7f9cd0", 0, 1); if (i % 3 === 0) S.fx(x, y, z, "#b4c8ea", 1, 1);
    }
    for (let i = 0; i < 5; i++) {
      const z = 56 - ((f + i * 19) % 48) * 0.6, x = -24 + i * 12 + Math.sin(t * 2 + i) * 2, y = 8 - i * 6;
      if (i !== 2 && i !== 3) { S.fx(x, y, z, "#8fa8d4"); S.fx(x, y, z, "#b4c8ea", 1, 0); }
    }
    S.spark(8, 24, 5, Math.round(3 * Math.sin(t * 2) - 1), "#5ea4ea", "#ffffff");
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return rock_ptarmigan_iso;
},
function(){
const comb_jelly_iso = (() => {
  // クシクラゲ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.921, OX = 40, OY = 67;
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

  const JL = R(["#5f9ccc", "#7cbcdc", "#98d6e8", "#b8ecf2", "#dcfafa"]), IN = R(["#8cc0e4", "#b0def0", "#d4f4f8"]);
  const OR = R(["#d06a9c", "#f298b8", "#ffc4d4"]), TN = F("#9cc8f0");
  const HUE = ["#ff4a6a", "#ff9a28", "#ffe438", "#58e060", "#28d8e8", "#4a80ff", "#b060ff", "#ff60c8"];
  function build(f, t, S) {
    const bz = 2.4 * Math.sin(t), pulse = Math.sin(t * 2) * 1;
    const cz = 34 + bz, rx = 16 + pulse, rz = 23 - pulse;
    for (const d of [-1, 1]) {
      const s = Math.sin(t + d) * 4;
      S.tube(bez([d * 6, -d * 6, cz - rz + 5], [d * 19 + s, -d * 19, cz - rz - 4], [d * 16 - s, -d * 16, cz - rz - 10], 12), 1.3, 0.7, TN);
    }
    S.ell(0, 0, cz, rx, rx, rz, JL, (x, y, z) => {
      const w = (z - cz) / rz, u = (x - y) * 0.707, v = z - cz;
      // 8本の光の列
      const az = Math.atan2(y, x), step = TAU / 10;
      const col = Math.round(az / step), off = Math.abs(az - col * step) * Math.hypot(x, y);
      if (off < 1.5 && Math.abs(w) < 0.9) {
        const i = Math.floor((w + 1) * 9);
        const k = ((i - Math.floor(f / 2) + col * 2) % 8 + 8) % 8;
        const lit = ((i * 2 - f + col * 3) % 12 + 12) % 12 < 5;
        if ((z - cz + 80) % 3 < 2) return F(lit && off < 0.6 ? "#ffffff" : HUE[k]);
        return null;
      }
      // 透けて見える内側
      if (Math.hypot(u / 3.6, (v + 5) / 8) < 1) return OR;
      if (Math.hypot(u / 8, (v + 3) / 13) < 1) return IN;
      return null;
    });
    S.ell(0, 0, cz + rz - 0.5, 3, 3, 1.8, JL);
    S.line([-7, 9, cz + 4], [-6, 8, cz + 13], "#ffffff", 9);
    S.line([-6, 8, cz + 13], [-1, 5, cz + 18], "#ffffff", 9);
    const gl = [[-21, 8, 52], [14, -16, 50], [-12, 20, 20], [20, -8, 18]];
    for (let i = 0; i < gl.length; i++) S.spark(...gl[i], Math.round(3 * Math.sin(t * 2 + i * 1.6) - 0.5), HUE[(i * 2 + Math.floor(f / 6)) % 8], "#dcfafa");
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return comb_jelly_iso;
},
function(){
const orchid_mantis_iso = (() => {
  // ハナカマキリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.737, OX = 40, OY = 59;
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

  const PT = R(["#c8507c", "#ec80a4", "#ffaec6", "#ffd8e4", "#fff4f7"]), FL = R(["#6a1c48", "#8a2c58", "#c8507c", "#ec80a4", "#ffaec6"]), WP = R(["#d49ab4", "#f0c4d4", "#fde4ec", "#fff6fa", "#ffffff"]);
  const GR = R(["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"]), YE = R(["#d8971c", "#ffc531", "#ffe466", "#fff6b0"]);
  const EY = R(["#8a1c50", "#c23c74", "#f06c9c", "#ffa4c0"]), VN = R("#ec80a4");
  function build(f, t, S) {
    const sw = 3 * Math.sin(t);
    S.tube([[-5, -5, -13], [3, 2, -7], [0, 0, 1]], 2.2, 2.2, GR);
    S.plate([[3, 2, -7], [14, 4, -6], [24, -1, -9], [13, -4, -8]], 1.8, GR);
    const petal = (a, len, w, z) => {
      const c = Math.cos(a), s = Math.sin(a), P = (u, v, h) => [c * u - s * v, s * u + c * v, h];
      S.plate([P(2, 0, 2), P(len * 0.35, w * 0.85, z - 1), P(len * 0.75, w, z), P(len, w * 0.35, z + 1), P(len, -w * 0.35, z + 1), P(len * 0.75, -w, z), P(len * 0.35, -w * 0.85, z - 1)], 2, FL, (x, y) => {
        const u = x * c + y * s, v = -x * s + y * c;
        return Math.abs(v) < 0.8 && u < len * 0.7 ? PT : u > len * 0.8 ? PT : FL;
      });
    };
    for (let i = 0; i < 6; i++) petal(i / 6 * TAU + 0.26, 26, 8.5, i % 2 ? 5 : 3.5);
    S.ell(0, 0, 4, 7, 7, 3.4, YE);
    const bx = sw * 0.5, hx = sw;
    S.edge(1.5);
    S.tube(bez([bx, 0, 18], [bx - 16, -4, 16], [sw * 0.3 - 21, 3, 34], 10), 5.6, 2, PT, (x, y, z) => (Math.floor((x - z) / 4) % 3 === 0 ? WP : null));
    for (const d of [-1, 1]) {
      S.tube([[bx + d * 3, 0, 18], [bx + d * 14, -2, 23], [d * 19, 2, 5]], 1.7, 1.2, WP);
      S.ell(bx + d * 12, -1, 21, 6.5, 3, 3.6, WP, (x, y, z) => (z < 20 ? PT : null));
      S.tube([[bx + d * 3, 3, 16], [bx + d * 10, 10, 17], [d * 11, 13, 6]], 1.7, 1.2, WP);
    }
    S.tube([[bx, 0, 18], [bx + sw * 0.2, 2, 28], [hx, 3, 41]], 4.8, 3, WP, (x, y, z) => (y > 4 && Math.abs(x - bx - (z - 18) / 18 * sw * 0.5) < 1 ? PT : null));
    const hz = 47;
    for (const d of [-1, 1]) {
      S.tube([[hx + d * 3, 4, 33], [hx + d * 12, 8, 27]], 2, 2.4, WP);
      S.ell(hx + d * 12, 8, 27, 3.8, 3, 5, WP, (x, y, z) => (z < 26 ? PT : null));
      S.tube([[hx + d * 12, 9, 27], [hx + d * 4, 12, 22], [hx + d * 2.5, 12, 31]], 2.4, 1, FL);
      for (let k = 0; k < 3; k++) S.fx(hx + d * (9 - k * 2), 13, 24.5 - k * 0.8, "#8a2c58", 0, 2);
    }
    for (const d of [-1, 1]) S.line([hx + d * 3, 3, hz + 8], [hx + d * 10 + Math.sin(t * 2 + d) * 2, 2, hz + 20], "#96406a", 20);
    S.plate([[hx - 11, 4, hz + 4], [hx - 3, 4, hz + 8], [hx + 3, 4, hz + 8], [hx + 11, 4, hz + 4], [hx + 3, 4, hz - 8], [hx - 3, 4, hz - 8]], 5, WP);
    S.cone([hx, 4, hz + 6], [hx, 4, hz + 14], 2.8, 0.5, PT);
    for (const d of [-1, 1]) {
      S.ell(hx + d * 10, 5, hz + 3, 4.8, 4.4, 4.8, EY);
      S.stamp(hx + d * 10, 9.5, hz + 4, ["WW..", "WW..", "..KK", "..KK"], { W: "#ffffff", K: "#4a0c2c" }, 8);
    }
    S.stamp(hx, 7, hz - 3, ["P...P", ".....", ".DDD."], { P: "#96406a", D: "#6a1c48" }, 6);
    S.line([hx - 10, 7, hz + 9], [hx - 2, 7, hz + 8], "#96406a", 6);
    S.line([hx + 2, 7, hz + 8], [hx + 10, 7, hz + 9], "#96406a", 6);
    S.edge();
    S.spark(-24, 8, 50, Math.round(3 * Math.sin(t * 2) - 0.6), "#ec80a4", "#ffd8e4");
    S.spark(14, -20, 40, Math.round(3 * Math.sin(t * 2 + 2.6) - 0.6), "#ec80a4", "#ffd8e4");
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return orchid_mantis_iso;
}
]);
