window.pixelBatch("4121-iso",[
function(){
const kabuki_actor_iso = (() => {
  // 歌舞伎役者　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.833, OX = 40, OY = 64;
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

  const HR = R(["#6a0818", "#9e1220", "#d02428", "#f04434", "#ff7a50"]), PU = R(["#24103c", "#3e1c64", "#5e2c90", "#8446b8"]);
  const GD = R(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]), KG = R(["#0c3a34", "#145c4c", "#1e8464", "#38ac7c"]);
  const WH = R(["#d8ccd8", "#f4eef2", "#fdf9fb", "#ffffff"]), RD = R(["#a3162a", "#d02432", "#ec3d3c"]), HL = R("#ff7a50");
  function build(f, t, S) {
    const sw = Math.sin(t), cw = Math.cos(t);
    const hx = sw * 1.8, hz = 42 - cw * 0.8;
    // 弧を描く長い赤毛（胴の後ろ）
    const a = t + 1.9, end = [24 * Math.sin(a), -8, 30 + 24 * Math.cos(a)];
    const hair = bez([hx, -3, hz + 9], [32 * Math.sin(t + 1), -13, 34 + 30 * Math.cos(t + 1)], end, 14);
    S.group(() => {
      for (let i = 0; i < 14; i++) S.tube([hair[i], hair[i + 1]], 7 - i * 0.3, 6.7 - i * 0.3, HR, (x, y, z) => (Math.sin(x * 1.3 + z * 0.9) > 0.8 ? HL : null));
    });
    // 裾広がりの衣装
    S.cyl(0, 0, 0, 20, 17, 9, KG, (x, y, z) => {
      if (y > 3 && Math.abs(x) < 3 + (20 - z) * 0.18) return RD;
      if (y > 3 && Math.abs(Math.abs(x) - 4 - (20 - z) * 0.18) < 0.9) return GD;
      const n = Math.atan2(y, x), u = ((n * 2.2 + 20) % 1.6 - 0.8) * 6, v = z - (Math.floor((n * 2.2 + 20) / 1.6) % 2 ? 5 : 12);
      const d = Math.hypot(u, v);
      return d < 1.2 ? RD : d < 2.7 ? GD : z < 1.5 ? GD : null;
    });
    S.cyl(0, 0, 19, 24, 9.6, 9.2, GD, (x, y, z) => (z < 21 ? R("#cf8d1e") : Math.floor(x / 3) % 2 && z < 22.5 ? R("#fff09a") : GD));
    S.ell(0, 0, 29, 9, 7.5, 8, KG, (x, y, z) => (y > 2 && z > 25 && Math.abs(x) < (z - 25) * 0.75 ? WH : null));
    // 大きな袖
    for (const d of [-1, 1]) {
      S.plate([[d * 6, 4, 35], [d * 22, 4, 34], [d * 27, 5, 17], [d * 16, 5, 15], [d * 8, 4, 25]], 4, PU, (x, y, z) => {
        const r = Math.hypot(x - d * 18, z - 25.5);
        return r < 1.8 ? RD : r < 4 ? GD : z < 18.5 ? GD : null;
      });
    }
    // 見得の手
    S.tube([[18, 1, 29], [23, 5, 33], [24, 7, 38]], 2.6, 2.3, WH);
    S.ell(24, 7, 40, 3, 2.4, 3.2, WH);
    for (let k = -1; k <= 1; k++) S.tube([[24 + k * 1.8, 7, 41], [24 + k * 3.8, 7, 46 - Math.abs(k)]], 0.9, 0.9, WH);
    S.ell(-21, 5, 20, 3, 3, 3, WH);
    // 頭
    S.xf(Rz(-0.3), [hx, 0, hz]);
    S.ell(hx, -3.5, hz + 3, 11.5, 8, 11, HR);
    S.ell(hx, 1, hz, 9.6, 9, 10.6, WH);
    S.ell(hx, 0, hz + 9, 10.6, 9.6, 5, HR, (x, y, z) => (Math.sin((x - hx) * 1.4) > 0.75 ? HL : null));
    S.ell(hx, 8.8, hz + 8, 3, 2.2, 2.6, GD);
    const eyeX = f % 24 > 16 ? "K" : "W";
    S.stamp(hx - 4, 10, hz - 0.5, ["R......", ".RKKK..", "..RRKKK", ".R.WWK.", "R..RR..", "..R...."], { R: "#d02428", K: "#251728", W: "#ffffff" }, 9);
    S.stamp(hx + 4, 10, hz - 0.5, ["......R", "..KKKR.", "KKKRR..", f % 24 > 16 ? ".WKK.R." : ".KWW.R.", "..RR..R", "....R.."], { R: "#d02428", K: "#251728", W: "#ffffff" }, 9);
    S.stamp(hx, 10, hz - 7, [eyeX === "K" ? "R.RRR.R" : ".......", ".RRRRR.", "..DDD.."], { R: "#a3162a", D: "#6a0818" }, 9);
    S.fx(hx, 10, hz - 3.5, "#d8ccd8");
    for (const d of [-1, 1]) S.tube(bez([hx + d * 8, -1, hz + 7], [hx + d * 16, 0, hz - 4], [hx + d * 13 + sw * 2, 1, hz - 17], 8), 4.2, 1.8, HR);
    S.xf(null);
    if (f % 24 > 16) { S.spark(-20, 16, 4, 3); S.spark(12, -20, 54, 3); }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return kabuki_actor_iso;
},
function(){
const flamenco_dancer_iso = (() => {
  // フラメンコダンサー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.761, OX = 40, OY = 60;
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

  const DR = R(["#5c0a1c", "#8e1024", "#c41c2e", "#ea3238", "#ff6a5a"]), HK = R(["#140c1c", "#241830", "#3a2a4a", "#564068"]);
  const SK = R(["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"]), FL = R("#ffa090"), IN = R("#8e1024");
  const RD = R(["#a3162a", "#d02432", "#ec3d3c", "#ff6a58"]), YE = R("#ffc531"), GD = R("#ffcb3d");
  function build(f, t, S) {
    const turn = Math.sin(t), lean = 2 * turn;
    const tier = (z0, z1, r0, r1, cx, ph) => {
      const wave = a => 3 * Math.sin(a * 5 - t * 3 + ph) + 4 * Math.max(0, Math.cos(a - t));
      const pts = 20;
      S.group(() => {
        for (let i = 0; i < pts; i++) {
          const a = i / pts * TAU, b = (i + 1) / pts * TAU;
          const va = [cx + Math.cos(a) * r0, Math.sin(a) * r0, z0 + wave(a)], vb = [cx + Math.cos(b) * r0, Math.sin(b) * r0, z0 + wave(b)];
          const ua = [cx + Math.cos(a) * r1, Math.sin(a) * r1, z1], ub = [cx + Math.cos(b) * r1, Math.sin(b) * r1, z1];
          const fold = Math.floor(i / 2) % 2 ? IN : DR;
          S.plate([va, vb, ub, ua], 1.6, fold);
        }
        for (let i = 0; i < pts * 2; i++) {
          const a = i / pts * Math.PI;
          S.ell(cx + Math.cos(a) * r0, Math.sin(a) * r0, z0 + wave(a), 1.5, 1.5, 1.3, FL);
        }
      });
    };
    tier(3, 16, 25 + turn * 1.5, 14, -lean * 0.5, 0);
    tier(11, 24, 18, 10, 0, 2.1);
    tier(20, 31, 12, 5.5, lean * 0.3, 4.2);
    const sx = lean * 0.6;
    S.ell(sx, 0, 37, 6.4, 5.4, 8.5, DR, (x, y, z) => (y > 2 && z > 40 && Math.abs(x - sx) < (z - 40) * 0.9 ? SK : null));
    S.ell(sx, 0, 44, 2.6, 2.6, 3, SK);
    // 腰の手と高く上げた腕
    S.tube([[sx - 5, 1, 42], [sx - 14 - turn, 4, 36], [sx - 6, 5, 32]], 2.3, 1.7, SK);
    const ax = sx + 15 + turn * 2;
    S.tube(bez([sx + 5, 0, 42], [sx + 19, 0, 46], [ax, 1, 63 + turn], 10), 2.4, 1.7, SK);
    S.ell(ax - 0.5, 1, 65 + turn, 2.3, 2.3, 3, SK);
    const hx = lean, hz = 53;
    S.xf(Rz(-0.3), [hx, 0, hz]);
    S.tube(bez([hx - 6, -3, hz + 2], [hx - 15, -4, hz - 4], [hx - 12 - turn * 3, 0, hz - 16], 8), 4, 2.4, HK);
    S.ell(hx, -2.5, hz + 1.5, 9.5, 8, 9.5, HK);
    S.ell(hx, 1.5, hz - 0.5, 7.6, 7, 8.4, SK);
    S.ell(hx, 0.5, hz + 6, 8.6, 8, 4, HK);
    S.ell(hx - 7, -2, hz + 8, 4.6, 4.6, 4.6, HK);
    for (let i = 0; i < 5; i++) { const q = i * TAU / 5; S.ell(hx + 7 + Math.cos(q) * 3, 5, hz + 6 + Math.sin(q) * 3, 2.6, 2.6, 2.6, RD); }
    S.ell(hx + 7, 7.6, hz + 6, 1.6, 1.6, 1.6, YE);
    const pal = { K: "#251728", W: "#ffffff", P: "#ff8a80", L: "#c41c2e" };
    const shut = f % 24 > 18;
    for (const d of [-1, 1]) S.stamp(hx + d * 3.3, 8.6, hz - 0.5, shut ? ["...", "K.K", ".K."] : ["KKK", "WK.", "KK.", "KK."], pal, 8);
    for (const d of [-1, 1]) S.fx(hx + d * 5, 8, hz - 4, "#ff8a80");
    S.stamp(hx, 8.4, hz - 5, ["LLL", ".L."], pal, 8);
    S.ell(hx + 7.8, 1, hz - 4, 1.2, 1.2, 1.8, GD);
    S.xf(null);
    S.spark(-24, 6, 58, Math.round(3 * Math.sin(t * 2) - 0.6));
    S.spark(22, -16, 30, Math.round(3 * Math.sin(t * 2 + 2.4) - 0.6));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return flamenco_dancer_iso;
},
function(){
const cheerleader_iso = (() => {
  // チアリーダー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.761, OX = 41, OY = 71;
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

  const HA = R(["#7a3814", "#a85a1c", "#d08428", "#f0b040", "#ffd870"]), PG = R(["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"]);
  const SK = R(["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"]), BL = R(["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"]);
  const WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"]);
  function build(f, t, S) {
    const jump = Math.abs(Math.sin(t * 2)), j = 5 * jump, up = (1 + Math.sin(t * 2)) / 2, sh = Math.sin(t * 4) * 2;
    for (const d of [-1, 1]) {
      const k = jump * 3;
      S.tube([[d * 4, 0, 24 + j], [d * (5.5 + k * 0.5), 1, 14 + j], [d * (6.5 + k), 0, 5 + j + (d > 0 ? k : 0)]], 3, 2.2, SK);
      const fz = 3 + j + (d > 0 ? k : 0);
      S.ell(d * (6.5 + k), 2, fz, 3.4, 5, 2.8, WH, (x, y, z) => (z < fz - 1.2 ? BL : null));
      S.ell(d * (6.5 + k), 0, fz + 3.4, 2.8, 2.8, 1.6, WH);
    }
    S.cyl(0, 0, 22 + j, 30 + j, 13, 6, BL, (x, y, z) => {
      const a = ((Math.atan2(y, x) * 2.6 + 20) % 1);
      return z < 23.4 + j ? WH : a < 0.3 ? WH : null;
    });
    S.ell(0, 0, 35 + j, 6.8, 5.6, 7.6, BL, (x, y, z) => {
      const v = z - (33.5 + j) - Math.abs(x) * 0.8;
      return (y > 2 && v > -0.9 && v < 1.4) || z < 30.5 + j ? WH : null;
    });
    S.ell(0, 0, 42 + j, 2.4, 2.4, 2.4, SK);
    const pom = (x, y, z, ph) => {
      S.group(() => {
        for (let i = 0; i < 16; i++) {
          const e = i < 9 ? 0 : i < 15 ? 0.85 : 1.5, a = i * TAU / (i < 9 ? 9 : 6) + 0.25 * Math.sin(t * 4 + ph);
          S.cone([x, y, z], [x + Math.cos(a) * Math.cos(e) * 10, y + Math.sin(a) * Math.cos(e) * 10, z + Math.sin(e) * 10 - (i < 9 ? 2 : 0)], 3, 0.7, PG);
        }
        S.ell(x, y, z, 6.4, 6.4, 6.4, PG, (a, b, c) => ((Math.floor(a / 2) * 7 + Math.floor(b / 2) * 3 + Math.floor(c / 2) * 5 + 999) % 7 < 2 ? R(["#d8971c", "#ffc531", "#ffe466", "#fff6b0"]) : null));
      });
    };
    const arm = (d, u) => {
      const p = [d * (21 - 3 * u), 2, 30 + 30 * u + j];
      S.tube([[d * 6, 0, 39 + j], [d * (16 + 2 * (1 - u)), 1, 33 + 14 * u + j], p], 2.3, 1.8, SK);
      pom(p[0], p[1], p[2], d);
      S.ell(d * 6.5, 0, 39 + j, 3, 3, 2.8, WH);
    };
    arm(-1, up);
    arm(1, 1 - up);
    const hz = 52 + j;
    S.xf(Rz(-0.3), [0, 0, hz]);
    S.tube(bez([3, -7, hz + 8], [17, -10, hz + 12], [15 + sh * 0.5, -8, hz - 10 + sh], 12), 4.4, 1.8, HA);
    S.ell(0, -2, hz + 1, 10.6, 9, 10.4, HA);
    S.ell(0, 1.2, hz - 0.8, 9, 8.2, 9.2, SK);
    S.ell(0, 0.4, hz + 6, 10, 9.4, 5, HA);
    for (const d of [-1, 1]) S.ell(d * 8.5, 1, hz - 1, 2.8, 3.4, 7, HA);
    S.ell(-6, 6.5, hz + 4, 4, 3, 3, HA);
    for (const d of [-1, 1]) S.ell(5 + d * 3.2, -2, hz + 11, 3.2, 2.4, 2.6, BL);
    S.ell(5, 0, hz + 11, 1.6, 1.6, 1.6, WH);
    const pal = { K: "#251728", W: "#ffffff", B: "#3d72c8", M: "#a3162a", T: "#ff6a58" };
    for (const d of [-1, 1]) S.stamp(d * 3.8, 10, hz - 1.5, ["WK.", "KK.", "KK.", "BB."], pal, 8);
    for (const d of [-1, 1]) { S.fx(d * 6.2, 8.5, hz - 5, "#ff8a80"); S.fx(d * 6.2, 8.5, hz - 5, "#ff8a80", 1, 0); }
    S.stamp(0, 9.8, hz - 6, ["MMM", ".T."], pal, 8);
    S.xf(null);
    S.spark(-22, 14, 6, Math.round(3 * Math.sin(t * 4) - 0.6));
    S.spark(18, -14, 8, Math.round(3 * Math.sin(t * 4 + 3) - 0.6));
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return cheerleader_iso;
},
function(){
const hikyaku_runner_iso = (() => {
  // 飛脚　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.737, OX = 45, OY = 64;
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

  const NV = R(["#121a3e", "#1e2c60", "#2e4488", "#4664b0"]), SK = R(["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"]);
  const SKB = R(["#8a4a34", "#b06a4a", "#d08a64"]), BR = R(["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"]);
  const BX = R(["#1c1014", "#3a1c24", "#5a2c34", "#7a3c40"]), HK = R(["#1c1424", "#2e2238", "#453452", "#635070"]);
  const WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"]), GD = R("#ffcb3d"), RD = R("#d02432"), DU = R(["#b89870", "#d8bc94", "#f0dcb8"]), ST = R("#d99a52");
  function build(f, t, S) {
    const PH = t * 3 + 1.25, bob = Math.abs(Math.cos(PH)) * 2.4;
    const leg = (ph, y, m) => {
      const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      const fx = s * 17, fz = 3 + lift * 11, kx = s * 8 + 4 + lift * 3, kz = 14 + lift * 4 + bob * 0.5;
      S.tube([[0, y, 23 + bob], [kx, y, kz], [fx, y, fz]], 3.6, 2.2, m);
      S.tube([[fx, y, fz], [fx + 5, y, fz - 1]], 2.2, 1.8, m);
      S.box(fx + 2, y, fz - 2.8, 4.6, 2.4, 0.8, ST);
      S.ell(fx + 1, y, fz + 1.5, 1.5, 2.6, 1.2, WH);
    };
    leg(PH + Math.PI, -4, SKB);
    leg(PH, 4, SK);
    const by = bob;
    const coat = (x, y, z) => {
      if (z > 26 + by && z < 28.4 + by) return WH;
      if (z < 23 + by && Math.floor((x + y + 90) / 3) % 2) return WH;
      return y > 3 && Math.abs(x - 2 - (z - 28 - by) * 0.45) < 1 && z > 28 + by ? WH : null;
    };
    S.tube([[4, -7, 38 + by], [-4 - Math.sin(PH) * 5, -10, 31 + by], [2 - Math.sin(PH) * 8, -11, 33 + by]], 2.8, 2, NV);
    S.group(() => {
      S.tube([[-1, 0, 25 + by], [6, 0, 38 + by]], 7.6, 8, NV, coat);
      S.ell(-3, 0, 23 + by, 8.5, 7.6, 4, NV, coat);
    });
    // 担ぎ棒と文箱
    const bz = 48 + by + Math.sin(PH * 2) * 1.2;
    S.cone([16, 7, 35 + by], [-27, 7, bz], 1.5, 1.5, BR);
    S.box(-22, 7, bz + 6, 9, 6, 6, BX, (x, y, z) => {
      if (Math.abs(x + 22) < 1.2) return RD;
      if (z > bz + 11.9) return Math.abs(z - bz) > 0 && Math.abs(y - 7) < 0.8 ? GD : null;
      return Math.abs(z - bz - 3) < 0.8 || Math.abs(z - bz - 9) < 0.8 ? GD : null;
    });
    S.ell(-22, 13.4, bz + 6, 2.8, 1, 2.8, RD);
    S.tube([[6, 7, 38 + by], [8, 11, 30 + by], [15, 9, 34 + by]], 2.9, 2.2, NV);
    S.ell(16, 8.5, 35.5 + by, 2.8, 2.8, 2.8, SK);
    const hx = 12, hz = 52 + by;
    S.ell(hx, 0, hz, 8.6, 8.2, 8.4, SK);
    S.ell(hx - 2.2, -1, hz + 4, 8.4, 8.6, 6, HK);
    S.ell(hx - 6, 0, hz, 4, 7.6, 6.4, HK);
    S.ell(hx - 1, 0, hz + 11.5, 3.2, 3, 3, HK);
    S.cyl(hx, 0, hz + 2.6, hz + 5.8, 8.9, 8.3, WH, (x, y, z) => (z > hz + 5.7 ? HK : null));
    const w = Math.sin(PH * 2) * 2;
    S.tube([[hx - 8, 3, hz + 4], [hx - 15, 5, hz + 4 + w], [hx - 19, 6, hz + 2 - w]], 1.4, 1, WH);
    S.tube([[hx - 8, 1, hz + 3], [hx - 14, 2, hz - 1 - w]], 1.2, 0.8, WH);
    const pal = { K: "#251728", W: "#ffffff", M: "#a3162a" };
    S.stamp(hx + 4.5, 7, hz - 0.5, ["KKKK", ".WK.", ".KK.", ".KK."], pal, 7);
    S.stamp(hx + 6, 5.6, hz - 5, ["MMM"], pal, 7);
    S.fx(hx + 2.5, 8, hz - 3.5, "#ff8a80"); S.fx(hx + 2.5, 8, hz - 3.5, "#ff8a80", 1, 0);
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 5) % 16) / 16;
      const r = 2.2 + q * 2.8;
      if (q < 0.8) S.ell(-8 - q * 20, (i - 1) * 4, 2 + q * 7 + i, r, r, r * 0.8, DU);
    }
    for (let i = 0; i < 3; i++) {
      const x = -18 - (f * 2 + i * 7) % 9, z = 18 + i * 7;
      for (let k = 0; k < 6; k++) S.fx(x + k, -6, z, "#8fa8d4");
    }
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return hikyaku_runner_iso;
},
function(){
const nekomata_iso = (() => {
  // 猫又　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.795, OX = 42, OY = 68;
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

  const NK = R(["#160c24", "#2a1842", "#412660", "#5c3a82", "#7e58a8"]), BY = R(["#8a6cb0", "#b498d4", "#d8c4ee"]);
  const PW = R(["#8a6cb0", "#c4aadc", "#ece0fa"]), EI = R(["#a0406c", "#e06c94"]), WH = R(["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"]);
  const DOT = R("#3d72c8"), FL = [F("#14328a"), F("#2a86ff"), F("#5cc4ff"), F("#c8f4ff")];
  function build(f, t, S) {
    const bob = Math.sin(t * 2);
    const tail = (d, ph) => {
      const a = Math.sin(t * 2 + ph) * 5, b = Math.cos(t * 2 + ph) * 4;
      const oy = d < 0 ? 19 : 0;
      const p = bez([d * 4, -7, 11], [d * 28, -12 + oy, 6 + b * 0.5], [d * 22 + a * 0.6, -10 + oy, 25], 10)
        .concat(bez([d * 22 + a * 0.6, -10 + oy, 25], [d * 17 + a, -8 + oy, 37 + b], [d * 25 + a * 0.6, -6 + oy, 43 + b], 8));
      S.tube(p, 3.8, 2.4, NK);
      const e = p[p.length - 1];
      S.ell(e[0], e[1], e[2], 3, 3, 3.4, R(["#2a86ff", "#5cc4ff", "#c8f4ff"]));
    };
    tail(-1, 0);
    tail(1, 2.4);
    for (const d of [-1, 1]) {
      S.ell(d * 7, 0, 12, 5.6, 6.4, 8, NK);
      S.ell(d * 8, 5, 3, 4.4, 6.5, 3, NK);
      for (let k = -1; k <= 1; k += 2) S.fx(d * 8 + k * 1.5, 11, 3, "#251728", 0, 1);
    }
    S.ell(0, 0, 21 + bob * 0.5, 9.6, 8.6, 13, NK, (x, y, z) => (y > 3 && Math.hypot(x / 6, (z - 21) / 10) < 1 ? BY : null));
    const paw = Math.sin(t * 2) * 2.4;
    for (const d of [-1, 1]) {
      S.tube([[d * 8, 1, 27 + bob], [d * 14, 6, 22], [d * 10, 10, 21 + d * paw]], 3, 2.6, NK);
      S.ell(d * 10, 11.5, 20 + d * paw, 3.4, 3.2, 3, PW);
    }
    const hz = 43 + bob;
    S.xf(Rz(-0.3), [0, 0, hz]);
    for (const d of [-1, 1]) {
      S.plate([[d * 4, 0, hz + 8], [d * 16, -1, hz + 18], [d * 14, 0, hz + 1]], 4, NK, (x, y, z) => (y > 0.5 && Math.hypot(x - d * 12, z - hz - 10) < 3.8 ? EI : null));
    }
    S.group(() => {
      S.ell(0, 0, hz, 13.5, 11, 11, NK);
      for (const d of [-1, 1]) S.ell(d * 11, 1, hz - 4, 5, 6, 4, NK);
    });
    // 手拭い
    const cloth = (x, y, z) => (Math.hypot(((x + 40) % 6) - 3, ((z - hz + 40) % 5) - 2.5) < 1.5 ? DOT : WH);
    S.ell(0, -1.2, hz + 5.5, 12.8, 11.4, 7.6, WH, cloth);
    for (const d of [-1, 1]) S.tube(bez([d * 12, 3, hz + 3], [d * 13.5, 8, hz - 12], [d * 2, 10, hz - 12], 10), 2.2, 1.8, WH, (x, y, z) => ((Math.floor(z / 4) % 2 && Math.abs(x) > 5) ? DOT : null));
    S.ell(0, 10.5, hz - 12, 2.6, 2.2, 2.4, WH);
    for (const d of [-1, 1]) S.tube([[0, 10.5, hz - 13], [d * 4, 11, hz - 17]], 1.6, 1.3, WH);
    const pal = { Y: "#ffc531", L: "#ffe466", K: "#251728", W: "#ffffff", P: "#ff8ab0", M: "#d8c4ee" };
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) S.stamp(d * 5.4, 10.6, hz - 1, blink ? [".....", ".....", "LLLLL", "....."] : [".LLL.", "LWLKL", "YYYKY", ".YYY."], pal, 9);
    S.stamp(0, 11.2, hz - 6, [".PPP.", "..P..", ".M.M.", "M...M"], pal, 9);
    for (const d of [-1, 1]) { S.line([d * 8, 10, hz - 4], [d * 18, 7, hz - 3], "#d8c4ee", 9); S.line([d * 8, 10, hz - 6], [d * 17, 7, hz - 8], "#d8c4ee", 9); }
    S.xf(null);
    const flame = (x, y, z, ph) => {
      const fz = z + Math.sin(t * 2 + ph) * 2.5, w = Math.sin(t * 6 + ph);
      S.group(() => {
        S.ell(x, y, fz, 3.6, 3.6, 3.8, FL[1]);
        S.cone([x, y, fz + 1.5], [x + w, y - w, fz + 10], 3, 0.4, FL[2]);
        S.ell(x + 1, y + 1, fz, 2, 2, 2.4, FL[3]);
      });
    };
    flame(-17, 9, 61, 0);
    flame(20, -12, 57, 2.1);
    flame(-6, 25, 14, 4.2);
  }
  return function(frame = 0) {
    render(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return nekomata_iso;
},
function(){
const kirin_beast_iso = (() => {
  // 麒麟　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43.1, OY = 60.5, K = 0.873;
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
    // 手前の部品から描き、すでに隠れている画素は交点計算を省く
    for (const p of prims) p.near = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.7321;
    prims.sort((a, b) => b.near - a.near);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] > p.near) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv < dep[i] || (dv === dep[i] && p.id > oid[i])) continue;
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

const gold = five("#6e3a12", "#c07a1c", "#efae2c", "#ffd04a", "#fff09a"), goldD = flat("#a8641a");
const green = five("#14402f", "#1f7a4a", "#35a552", "#6fce62", "#d6f5a0"), belly = ramp("#f8c8a4");
const hoof = ramp("#7a4428"), white = flat("#ffffff"), black = flat("#251728");
const horn = five("#8a5412", "#cf8d1e", "#ffd25a", "#ffe68a", "#fffbd0");
const hues = ["#d02432", "#ff9c32", "#3cb45a", "#3f86d8", "#9a5cd0"].map((h) => ramp(h, 0.45));
const fire = five("#a3162a", "#e0621c", "#ff9c32", "#ffcb3d", "#fff09a");
const scale = (x, y, z) => {
  const row = Math.floor(z / 3.2), u = ((y + (row & 1) * 2.5) % 5 + 5) % 5, v = z - row * 3.2;
  return v < 0.9 + Math.abs(u - 2.5) * 0.5 && v > Math.abs(u - 2.5) * 0.5 - 0.2 ? goldD : gold;
};
function build(t, S, ph) {
  const bob = Math.sin(ph * 2) * 1.2, wv = (k) => Math.sin(ph * 2 - k * 0.9);
  // 炎の雲
  for (const [cx, cy, k] of [[0, 14, 0], [0, -11, 2]]) {
    const s = Math.sin(ph * 2 + k);
    S.ell(cx, cy, 2 + s * 0.8, 8, 6.5, 2.5, fire);
    S.ell(cx + 6, cy + 4, 1.5 + s * 0.8, 4.5, 4, 2.2, fire);
    S.ell(cx - 4, cy - 5, 2 + s * 0.8, 4, 4, 2.4, fire);
    S.chain([[cx, cy - 6, 2], [cx + 1, cy - 11, 4], [cx + 1, cy - 11 + s, 9 + s]], 2.2, 0.8, fire);
  }
  // 五色の尾
  for (let i = 0; i < 5; i++) {
    const sw = wv(i) * 2, x = (i - 2) * 2.6;
    S.chain(bez([x * 0.4, -12, 25 + bob], [x, -23, 22 + i * 2], [x, -17 - i, 32 + i * 5], [x + sw * 0.5, -25 + i * 1.5 + sw, 31 + i * 5 + sw], 10), 3.2, 0.9, hues[i]);
  }
  // 後ろ脚と奥の前脚
  for (const [x, y] of [[-5, -10], [5, -10]]) {
    S.chain([[x, y, 22 + bob], [x, y - 3, 13], [x, y, 6]], 3.4, 1.9, gold);
    S.cyl(x, y + 0.5, 3, 6.5, 2.8, 2.2, hoof);
  }
  S.chain([[-5, 10, 23 + bob], [-5, 13, 13], [-5, 12, 6]], 3.4, 1.9, gold);
  S.cyl(-5, 12.5, 3, 6.5, 2.8, 2.2, hoof);
  // 胴と首
  S.ell(0, -1, 24 + bob, 8.5, 14, 8.5, gold, scale);
  S.ell(0, 7, 21 + bob, 7, 8, 6, belly);
  S.chain([[0, 8, 27 + bob], [0, 13, 34 + bob], [0, 14, 41 + bob]], 6.4, 4.8, gold, scale, 2);
  // 手前の脚（前足を上げる）
  const lift = Math.sin(ph * 2 + 1) * 2.5;
  S.chain([[5, 10, 22 + bob], [7, 20, 19 + lift], [7, 19, 11 + lift]], 3.6, 2, gold);
  S.cyl(7, 19.5, 7.5 + lift, 11.5 + lift, 2.8, 2.3, hoof);
  // たてがみ
  for (let i = 4; i >= 0; i--) {
    const y = 13 - i * 3.6, z = 49 - i * 4 + bob, sw = wv(i) * 1.6;
    S.chain(bez([0, y, z], [2, y - 4, z + 5], [3, y - 6, z - 2], [3 + sw * 0.5, y - 11 + sw * 0.4, z + 3 + sw], 8), 3.6, 1, hues[i]);
  }
  // 竜の顔
  S.ell(0, 16, 44 + bob, 6.6, 7.2, 6.4, green);
  S.ell(0, 23, 41.5 + bob, 4.8, 5.4, 3.8, green);
  S.ell(0, 21.5, 37.5 + bob, 3.8, 5, 2, belly);
  for (const s of [-1, 1]) {
    S.ell(s * 2.2, 27.5, 43 + bob, 1, 0.9, 0.9, black);
    S.ell(s * 5.2, 20, 46 + bob, 2.6, 2.6, 2.9, white);
    S.ell(s * 6, 21.6, 46 + bob, 1.6, 1.4, 1.9, black);
    S.chain([[s * 4, 21, 49.5 + bob], [s * 5.5, 15, 51 + bob]], 1.5, 1, hues[1]);
    S.chain([[s * 4, 12, 48 + bob], [s * 8, 8, 52 + bob]], 2.2, 0.8, green);
    S.chain(bez([s * 4, 25, 41 + bob], [s * 9, 27, 40], [s * 9, 25, 30 + wv(1)], [s * 9 + wv(2), 21, 30], 10), 0.8, 0.7, horn);
  }
  S.dot([6, 21.6, 47 + bob], "#ffffff");
  S.chain(bez([0, 16, 49 + bob], [0, 15, 57 + bob], [0, 9, 60 + bob], [0, 3, 61 + bob], 12), 2.6, 0.8, horn);
  S.spark([18, -4, 14 + Math.sin(ph) * 3], Math.floor(t / 6) % 2 + 1, "#ffcb3d", "#fff09a");
  S.spark([-12, 14, 8], Math.floor(t / 6 + 1) % 2 + 1, "#ffcb3d", "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kirin_beast_iso;
},
function(){
const karakasa_kozo_iso = (() => {
  // 唐傘小僧　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 69, K = 0.92;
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

const purple = five("#3c1f5c", "#6a35a0", "#8a4cc4", "#b47ae4", "#e0c0ff"), rib = flat("#3c1f5c");
const skin = ramp("#f8c8a4"), wood = ramp("#c4884a"), woodD = ramp("#7a4428"), redC = ramp("#d02432"), tongue = five("#6e0f1e", "#b3192c", "#e23638", "#ff6a58", "#ffb0a0");
const white = five("#6f6f92", "#a3aac6", "#e4e8f6", "#ffffff", "#ffffff"), maw = flat("#6e0f1e"), tooth = flat("#ffffff");
const iris = flat("#d02432"), black = flat("#251728"), patch = ramp("#f0bf7e"), stitch = flat("#7a4428");
function build(t, S, ph) {
  const u = t % 24, air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
  const hop = air * 6, squash = u >= 16 ? Math.sin((u - 16) / 8 * Math.PI) * 2.4 : 0;
  const open = 1 - air * 0.55 + squash * 0.04;
  const Y = hop - squash;
  const R = 8 + 11 * open, z0 = 31 + Y, z1 = 55 + Y;
  const A = 1.0, ca = Math.cos(A), sa = Math.sin(A);
  // 一本足と下駄
  S.chain([[0, 0, z0 + 2], [air * 1.5, air * 1.5, 18 + hop], [0, 0, 7 + hop]], 3.6, 3, skin);
  S.push(Rz(0.6), [0, 0, 0], [0, 0, hop]);
  S.box(-4, 0, 1.8, 1.6, 6, 1.8, woodD);
  S.box(4, 0, 1.8, 1.6, 6, 1.8, woodD);
  S.box(0, 0, 5, 8, 6.5, 1.6, wood);
  S.pop();
  S.chain([[0, 0, 11 + hop], [3, 3, 7.5 + hop]], 1.1, 1.1, redC);
  // 傘（裾はぎざぎざ）
  const shell = (lx, ly, lz) => {
    const an = Math.atan2(ly, lx), k = ((an / (Math.PI * 2) * 12 + 12) % 1);
    if (lz < z0 + 3.2 - Math.abs(k - 0.5) * 6.4) return null;
    const hz = (lz - z0) / (z1 - z0);
    if (Math.abs(an - 1.95) < 0.2 && hz > 0.16 && hz < 0.36) return Math.abs(lz - z0 - 6) < 0.6 ? stitch : patch;
    if (Math.abs(an + 0.15) < 0.16 - Math.abs(hz - 0.45) * 0.8) return rib;
    return k < 0.09 ? rib : purple;
  };
  S.cyl(0, 0, z0, z1, R, 2.4, purple, shell);
  S.cyl(0, 0, z1 - 1, z1 + 3, 2.6, 2.2, woodD);
  S.cyl(0, 0, z1 + 3, z1 + 6, 1.5, 1.2, wood);
  // 一つ目
  const ez = 45 + Y, er = R + (2.4 - R) * (ez - z0) / (z1 - z0) + 0.5;
  const E = [er * ca, er * sa, ez];
  const look = Math.sin(ph) * 0.28, da = A + look;
  const d = [Math.cos(da) * 0.82, Math.sin(da) * 0.82, 0.45], dl = Math.hypot(...d);
  const blink = t >= 40 && t < 43;
  S.ell(E[0], E[1], E[2], 7.2, 7.2, 7.4, white, (lx, ly, lz) => {
    if (blink) return Math.abs(lz - E[2]) < 1 ? black : purple;
    const c = ((lx - E[0]) * d[0] + (ly - E[1]) * d[1] + (lz - E[2]) * d[2]) / dl / 7.3;
    return c > 0.93 ? black : c > 0.74 ? iris : white;
  });
  if (!blink) S.dot([E[0] + d[0] * 9, E[1] + d[1] * 9, E[2] + 2.5], "#ffffff", -1, -1);
  // 口と舌
  const mz = 35.5 + Y, mr = R + (2.4 - R) * (mz - z0) / (z1 - z0);
  const M = [mr * ca, mr * sa, mz];
  S.ell(M[0], M[1], M[2], 6.5, 6.5, 2.6, maw);
  for (const s of [-1, 1]) S.box(M[0] + ca * 6 - sa * s * 3.2, M[1] + sa * 6 + ca * s * 3.2, mz + 1, 0.9, 0.9, 1.6, tooth);
  const sw = Math.sin(ph * 2 - 0.8) * 3;
  S.chain(bez([M[0] + ca * 3, M[1] + sa * 3, mz], [M[0] + ca * 11 + 3, M[1] + sa * 11 - 3, mz - 1], [M[0] + ca * 8 + 8 + sw, M[1] + sa * 8 - 8 - sw, mz - 8], [M[0] + ca * 7 + 9 + sw, M[1] + sa * 7 - 9 - sw, mz - 16 - air * 3], 14), 2.9, 2.5, tongue, null, 0.7);
  if (u >= 16 && u < 21) {
    S.spark([-10, 12, 2], 2, "#d3d9ec");
    S.spark([12, -10, 2], 2, "#d3d9ec");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return karakasa_kozo_iso;
},
function(){
const jackalope_iso = (() => {
  // ジャッカロープ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43.7, OY = 65.3, K = 0.831;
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

const fur = five("#4a2a1e", "#8a5230", "#b97842", "#d99c5e", "#f6cd92"), cream = five("#8a6a68", "#c8a088", "#f4d8bc", "#ffedd8", "#ffffff");
const tail = five("#6f6f92", "#b9b4c8", "#efeaf0", "#ffffff", "#ffffff"), pink = ramp("#e8849a", 0.4), bone = five("#7a4428", "#c4884a", "#e8c08a", "#fce4b4", "#fff8e0");
const black = flat("#251728"), line = flat("#6b3a24");
function build(t, S, ph) {
  const tilt = Math.sin(ph) * 0.1, br = Math.sin(ph * 2) * 0.6, tw = t % 12 < 6 && t % 3 === 0 ? 1.2 : 0;
  S.ell(0, -17, 13, 6, 6, 6.5, tail);
  S.ell(0, -4, 14 + br * 0.5, 11, 13, 12.5 + br, fur);
  for (const s of [-1, 1]) {
    S.ell(s * 8.5, -7, 10, 5.5, 9.5, 9.5, fur);
    S.ell(s * 9, 3, 2.6, 3.8, 7.5, 2.6, fur);
    for (const k of [-1.3, 1.3]) S.line([s * 9 + k, 10.6, 2.5], [s * 9 + k, 10.6, 0.8], "#6b3a24");
  }
  S.ell(0, 5, 17, 8, 7.5, 10, cream);
  for (const s of [-1, 1]) {
    S.chain([[s * 4, 8, 16], [s * 4, 11.5, 3]], 3.4, 2.8, fur);
    S.ell(s * 4, 13, 2.2, 3, 4, 2.2, cream);
  }
  // 長い耳
  S.push(Rx(tilt * 1.3), [0, 6, 40]);
  for (const s of [-1, 1]) {
    const tip = [s * 9, -5 - s, 62];
    S.chain([[s * 4, 6, 39], [s * 7.5, 2, 52], tip], 4.2, 2.4, fur, null, 1.4);
    S.chain([[s * 4.6, 8.4, 42], [s * 7.6, 4.6, 52], [s * 8.6, -1.6, 59]], 2, 1, pink, null, 1);
  }
  S.pop();
  // 頭
  S.ell(0, 9, 33, 10.5, 9.5, 9.5, fur);
  S.ell(0, 16.5, 29.5, 6.8, 5.5, 5.4, cream);
  // 鹿の角
  S.push(Rx(tilt), [0, 11, 41]);
  for (const s of [-1, 1]) {
    S.chain([[s * 4.5, 12, 40], [s * 10, 14, 46], [s * 13, 13, 52], [s * 12, 12, 57]], 2, 1.1, bone, null, 1);
    S.chain([[s * 10, 14, 46], [s * 16, 15, 48], [s * 18, 15, 52]], 1.5, 0.9, bone, null, 1);
    S.chain([[s * 13, 13, 52], [s * 17, 13, 56]], 1.3, 0.8, bone, null, 1);
  }
  S.pop();
  // 目・ほお・鼻
  for (const s of [-1, 1]) {
    const e = [s * 7.6, 15.5, 35.5];
    if (t >= 30 && t < 33) S.chain([[e[0] - s, 17, 35], [e[0] + s * 2, 15, 35]], 0.9, 0.9, line, null, 0.6);
    else {
      S.ell(e[0], e[1], e[2], 2.8, 2.8, 3.4, black);
      S.dot([e[0] + s * 1, e[1] + 2.4, e[2] + 2.2], "#ffffff");
    }
    S.ell(s * 7.4, 16.5, 30, 2.2, 2.2, 1.5, pink);
    for (let k = 0; k < 3; k++) S.line([s * 4, 21, 29.5 - k], [s * 14, 20, 32 - k * 3.2 + tw], "#ffedd8");
  }
  S.ell(0, 21.8, 32 + tw * 0.6, 2.4, 1.8, 1.8, pink);
  S.line([0, 22.5, 30 + tw * 0.6], [0, 22, 27], "#6b3a24");
  S.line([0, 22, 27], [-2.5, 21, 25.5 + tw], "#6b3a24");
  S.line([0, 22, 27], [2.5, 21, 25.5 + tw], "#6b3a24");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jackalope_iso;
},
function(){
const triumphal_arch_iso = (() => {
  // 凱旋門　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 61.6, K = 0.719;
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

const stone = five("#4a4668", "#9095b4", "#cdd2e6", "#eef0fa", "#ffffff"), joint = five("#3a3658", "#6f6f92", "#a3aac6", "#c2c8dc", "#e4e8f6");
const gold = flat("#ffcb3d"), goldH = flat("#fff09a"), pole = ramp("#cf8d1e");
const blue = ramp("#2f52a8", 0.45), white = five("#8a86a8", "#c2c6da", "#f0f2fb", "#ffffff", "#ffffff"), red = ramp("#d02432", 0.45);
const blueH = flat("#3f86d8"), redH = flat("#ff6a58");
function build(t, S, ph) {
  const sweep = -26 + 52 * t / 48;
  const blocks = (lx, ly, lz, nx, ny) => {
    if (nx === 0 && ny === 0) return stone;
    const z = lz - 4, row = Math.floor(z / 6), u = Math.abs(ny) > 0.5 ? lx : ly;
    if (z - row * 6 < 1) return joint;
    return ((u + (row & 1) * 5) % 10 + 10) % 10 < 1 ? joint : stone;
  };
  for (const s of [-1, 1]) {
    S.box(s * 15.5, 0, 2, 8, 11.5, 2, joint);
    S.box(s * 15.5, 0, 24, 6.5, 9.5, 20, stone, blocks);
    // 浮き彫りの柱
    S.box(s * 16, 10, 6, 4, 2.6, 2, stone);
    S.cyl(s * 16, 10, 8, 31, 2.6, 2.4, stone, (lx) => (Math.abs(lx - s * 16) < 0.6 ? joint : stone));
    S.box(s * 16, 10, 32.5, 4, 2.6, 1.5, stone);
  }
  // アーチ（くさび形の石を並べる）
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * i / 9, b = Math.PI * (i + 1) / 9, R = 9;
    const p = [R * Math.cos(a), 29 + R * Math.sin(a)], q = [R * Math.cos(b), 29 + R * Math.sin(b)];
    S.pry(-9.5, 9.5, [p, q, [q[0], 44], [p[0], 44]], stone, (lx, ly, lz, nx, ny) => {
      if (ny < 0.5) return nz2(lz);
      const r = Math.hypot(lx, lz - 29);
      return r < 11.6 ? (i % 2 ? joint : stone) : lz > 39 && lz < 40 ? joint : stone;
    });
  }
  function nz2(lz) { return lz > 43 ? stone : joint; }
  S.box(0, 9.5, 40, 2.4, 1.6, 3.4, gold);
  // 上部の胴蛇腹と屋階
  S.box(0, 0, 45.5, 23.5, 11.5, 1.8, stone);
  S.box(0, 0, 52, 21, 9, 5, stone, (lx, ly, lz, nx, ny) => {
    if (nx === 0 && ny === 0) return stone;
    const u = ny > 0.5 ? lx : ly + 24;
    const c = Math.round(u / 8) * 8, d = Math.hypot(u - c, (lz - 52.5) * 1.1), lit = Math.abs(u - sweep) < 6;
    if (d < 2.2) return lit ? goldH : joint;
    if (d < 3.4) return lit ? gold : stone;
    if (lz < 48.6) return joint;
    return stone;
  });
  S.box(0, 0, 58.5, 23, 11, 1.8, stone, (lx, ly, lz, nx, ny) => (ny > 0.5 && ((lx % 4) + 4) % 4 < 1.4 && lz < 59 ? (Math.abs(lx - sweep) < 6 ? gold : joint) : stone));
  S.spark([Math.max(-21, Math.min(21, sweep)), 11, 59], 2, "#fff09a");
  // 中央の三色の布
  S.box(0, 11.2, 35.4, 7.8, 1, 0.9, pole);
  for (let i = 0; i < 14; i++) {
    const w = Math.sin(ph * 3 - i * 0.55), x = -6.5 + i, len = 20 + w * 1.6;
    const band = i < 5 ? 0 : i < 9 ? 1 : 2;
    const c = band === 0 ? (w > 0.4 ? blueH : blue) : band === 1 ? white : (w > 0.4 ? redH : red);
    S.box(x, 11.6 + w * 1.1, 34.5 - len / 2, 0.55, 0.7, len / 2, c);
  }
  // 屋上の旗
  for (const s of [-1, 1]) {
    S.cyl(s * 17, 4, 60, 70, 0.8, 0.8, pole);
    for (let i = 0; i < 8; i++) {
      const w = Math.sin(ph * 3 - i * 0.8) * 1.2 * Math.min(1, i / 3);
      S.box(s * 17 + 1.4 + i, 4 + w, 67, 0.55, 0.6, 2.8, i < 3 ? blueH : i < 5 ? white : red);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return triumphal_arch_iso;
},
function(){
const sake_brewery_iso = (() => {
  // 造り酒屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 59.5, K = 0.683;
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

const plaster = five("#6a5a78", "#b4aac0", "#eee8e0", "#fffaf0", "#ffffff"), board = ramp("#5a3424"), boardD = flat("#2e1a22"), boardL = flat("#8a5230");
const tile = five("#161428", "#2a2740", "#48445e", "#66627e", "#9a98b4"), tileL = five("#201e34", "#3a3750", "#5c5874", "#817d9a", "#b0aec8");
const navy = ramp("#2f4690", 0.45), white = flat("#f4f4ff"), leaf = five("#14402f", "#1f7a4a", "#3a9a50", "#6fc460", "#b8ec88"), leafD = flat("#1f5a3a");
const barrel = ramp("#c4884a"), hoop = flat("#5a3424"), red = flat("#d02432"), glow = flat("#ffcb3d"), brick = ramp("#8a5a50");
function build(t, S, ph) {
  // 煙突
  S.box(-9, -7, 45, 3.8, 3.8, 11, brick);
  S.box(-9, -7, 56.5, 5, 5, 1.2, tile);
  // 母屋
  S.box(0, 0, 18, 20, 13, 18, plaster, (lx, ly, lz, nx, ny) => {
    if (ny > 0.5) {
      if (Math.abs(lx) > 18 || (lz > 30 && lz < 32)) return board;
      if (Math.abs(lx - 3) < 11 && lz < 29) return Math.abs(lx - 3) < 9 && lz < 27 ? (Math.abs(lx - 3) < 0.7 ? boardD : lz < 9 && Math.abs(Math.abs(lx - 3) - 4.5) < 2 ? glow : boardD) : board;
      if (lx < -9 && lz > 9 && lz < 24) return ((lx % 3) + 3) % 3 < 1.2 || Math.abs(lz - 17) < 0.7 ? boardL : boardD;
      if (lz < 7) return ((lx + lz) % 5 + 5) % 5 < 1 ? tileL : tile;
      return plaster;
    }
    if (nx > 0.5) {
      if (Math.abs(ly) > 11.5 || (lz > 30 && lz < 32)) return board;
      if (lz < 9) return ((ly + lz) % 5 + 5) % 5 < 1 ? tileL : tile;
      if (Math.abs(ly + 1) < 6 && lz > 15 && lz < 26) return ((ly % 3) + 3) % 3 < 1.2 ? board : boardD;
    }
    return plaster;
  });
  // 瓦屋根（切妻）
  S.prx(-23, 23, [[-16, 36], [16, 36], [1.5, 49], [-1.5, 49]], tile, (lx, ly, lz, nx) => {
    if (nx > 0.5) {
      if (lx > 0 && lz < 47 - Math.abs(ly) * 0.9) return Math.abs(ly) < 0.8 || Math.abs(lz - 40) < 0.8 ? board : plaster;
      return tile;
    }
    return ((lx % 4) + 4) % 4 < 1.5 ? tileL : (lz % 5 < 0.9 ? tile : ((lx % 4) + 4) % 4 < 2.5 ? boardTile : tile);
  });
  S.box(0, 0, 50, 24, 2.2, 1.6, tileL);
  for (let x = -21; x <= 21; x += 4.2) S.ell(x, 16, 36.4, 1.7, 1.4, 1.7, tileL);
  // 紺の暖簾
  S.box(3, 14.2, 28, 11, 0.9, 0.9, board);
  for (let i = 0; i < 4; i++) {
    const sw = Math.sin(ph * 2 - i * 0.9) * 1.8, x = -7.6 + i * 5.4;
    S.pry(14, 15.4, [[x, 27.5], [x + 4.6, 27.5], [x + 4.6 + sw, 15], [x + sw, 15]], navy, (lx, ly, lz) => (Math.hypot(lx - 3, lz - 21.5) < 2.6 && Math.hypot(lx - 3, lz - 21.5) > 1 ? white : navy));
  }
  // 杉玉
  S.line([-13, 17, 36], [-13, 17, 30], "#8a5230");
  S.ell(-13, 17, 25.5, 5.8, 5.8, 5.8, leaf, (lx, ly, lz) => {
    const h = Math.sin(lx * 2.3 + lz * 1.7) * Math.sin(ly * 2.1 - lz * 2.4);
    return h > 0.45 ? leafD : leaf;
  });
  // 木樽
  const band = (lx, ly, lz) => (Math.abs(lz - 2.5) < 0.8 || Math.abs(lz - 10) < 0.8 ? hoop : ((Math.atan2(ly - 17, lx - 17) * 5 + 40) % 1) < 0.16 ? board : barrel);
  S.cyl(17, 17, 0, 6, 5.4, 6.8, barrel, band);
  S.cyl(17, 17, 6, 12.5, 6.8, 5.8, barrel, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 ? (Math.hypot(lx - 17, ly - 17) > 4.4 ? hoop : barrel) : Math.hypot((lx - 17 - ly + 17) * 0.7, lz - 6.5) < 2.6 && ly + lx > 34 ? red : band(lx, ly, lz)));
  // 湯気
  for (let k = 0; k < 3; k++) {
    const p = ((t + k * 16) % 48) / 48;
    S.puff([-9 + p * 5 + Math.sin(p * 6) * 1.5, -7 - p * 5, 61 + p * 8], 1.4 + Math.sin(p * Math.PI) * 2, "#ffffff", "#a3aac6");
  }
}
const boardTile = five("#161428", "#24213a", "#3c3852", "#545070", "#8a88a4");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sake_brewery_iso;
}
]);
