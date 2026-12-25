window.pixelBatch("4021-iso",[
function(){
const sushi_chef_iso = (() => {
  // 寿司職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 二頭身の人物で共通の部品（正面は+x、画面では斜め左下向き）
  const skin = ramp("#ffc49a", 0.4), EK = hx("#251728"), EW = hx("#ffffff");
  const eyePal = { K: EK, W: EW, B: hx("#ff8c84"), M: hx("#8c2430"), L: hx("#6c3020") };
  const darkHair = ["#120a12", "#1c101a", "#2e1e2c", "#3e2a3c", "#6a5266"].map(hx);
  const EYE = [".K.", "WKK", "KKK", ".K."], SHUT = ["...", "KKK", "..."];
  const FACE = 0.42; // 顔の向き（手前へ少し振る）
  function on(c, r, rz, a, up) { // 頭の表面の点（a：正面からの角度、up：高さ）
    const k = Math.sqrt(Math.max(0, 1 - up * up));
    return [c[0] + Math.cos(FACE + a) * r * k, c[1] + Math.sin(FACE + a) * r * k, c[2] + rz * up];
  }
  function face(S, c, r, rz, blink, mouth, noCheek) {
    for (const s of [-1, 1]) {
      S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal);
      if (!noCheek) S.stamp(on(c, r, rz, s * 0.78, -0.34), ["BBB"], eyePal);
    }
    const m = on(c, r, rz, 0, -0.45);
    if (mouth === "open") S.stamp(m, ["MMM", "MBM"], eyePal);
    else if (mouth === "smile") S.stamp(m, ["L...L", ".LLL."], eyePal);
  }
  // 顔の部分をくり抜いた髪
  function hair(S, c, r, rz, mat, low, wide) {
    S.ell(c[0], c[1], c[2], r + 1.3, r + 1.3, rz + 1.3, mat, (x, y, z) => {
      const a = Math.atan2(y - c[1], x - c[0]) - FACE, u = (z - c[2]) / rz;
      const side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (side < (wide || 1.2) && u < 0.5 + 0.08 * Math.sin(a * 9)) return null;
      return u < (low === undefined ? -0.45 : low) ? null : mat;
    });
  }

OX = 40; OY = 67; MIRROR = true;
const white = ramp("#eef2fc", 0.36), navy = ramp("#2c3c88", 0.55), navyD = ramp("#1c2860", 0.5), hairC = darkHair, shoe = ramp("#44303c", 0.55);
const band = ramp("#ffffff", 0.3), red = ramp("#d0303c", 0.45), tuna = ramp("#e4383c", 0.45), rice = ramp("#fffcf4", 0.28);
function build(t, S) {
  const u = t % 24;
  const press = u < 12 ? (u % 6 < 3 ? 2 : 0) : 0;
  const bob = press ? 1 : 0;
  const pop = u >= 12 ? [3, 7, 9, 10, 10, 9, 9, 9, 7, 5, 3, 1][u - 12] : 0;
  for (const s of [-1, 1]) {
    S.line_(() => S.cyl(0, s * 5, 2, 11, 3.8, 4.4, navyD));
    S.line_(() => S.ell(1.8, s * 5.4, 2, 5.4, 3.6, 2.4, shoe));
  }
  const dz = -bob;
  S.line_(() => S.grp(() => {
    S.cyl(0, 0, 9 + dz, 28 + dz, 10.4, 8.6, white);
    S.ell(0, 0, 27.4 + dz, 8.6, 10.6, 4.6, white);
  }));
  // 前掛け
  S.line_(() => S.cyl(0.9, 0, 8 + dz, 19.6 + dz, 11, 10.2, navy, (x, y, z) => (x > 3 ? (z > 18 + dz ? navyD : navy) : null)));
  S.line_(() => S.cyl(0, 0, 18.6 + dz, 21.4 + dz, 10.6, 10.4, navyD));
  S.path([[10.4, -3.4, 15 + dz], [11.4, 3.4, 15 + dz]], hx("#e4e8ff"), 5);
  S.path([[5, -5, 31 + dz], [9, 0, 25.6 + dz], [6.4, 4.6, 31 + dz]], hx("#7c84a8"), 9);
  // 腕
  const hy = pop ? 5.4 : 5 - press * 1.3;
  for (const s of [-1, 1]) S.line_(() => {
    S.chain([[0, s * 10.4, 27 + dz], [4.6, s * 13 - s * press, 21 + dz]], 3.8, 3.5, white, null, 1.2);
    S.chain([[4.6, s * 13 - s * press, 21 + dz], [11.6, s * (hy + 3.6), 21.4 + dz]], 3.4, 2.8, white, null, 1.1);
  });
  const nigiri = (z) => {
    S.line_(() => S.ell(14.8, 0, z, 4, 5.8, 3.4, rice));
    S.line_(() => S.grp(() => {
      S.ell(14.8, 0, z + 3.4, 3.2, 6.2, 1.5, tuna);
      S.ell(14.8, -5.2, z + 2.4, 2.4, 2.2, 1.4, tuna);
    }));
    S.line([16, -3, z + 4.8], [15, 1, z + 5], hx("#ffd0bc"), 5);
    S.line([16, 2.4, z + 4.4], [15.4, 3.6, z + 4.4], hx("#ffb4a0"), 5);
  };
  if (pop) nigiri(23.4 + pop * 0.9 + dz);
  else nigiri(22.8 + dz);
  for (const s of [-1, 1]) S.line_(() => {
    S.ell(16, s * (hy + 3), 20.2 + dz + (pop ? -1 : 0), 3.4, 3.4, 3, skin);
  });
  if (!pop) for (const s of [-1, 1]) S.path([[19, s * (hy + 3), 21 + dz], [18.4, s * (hy + 0.2), 21.4 + dz]], hx("#c87c54"), 3);
  if (press) for (const s of [-1, 1]) { S.glint([13, s * 12, 23], hx("#8c84ac"), 0, 0); S.glint([13, s * 13.6, 24.4], hx("#8c84ac"), 0, -1); }
  if (u >= 14 && u < 21) { S.star([12, 11, 30], u < 17 ? 2 : 1); S.star([12, -11, 35], u < 16 ? 1 : 2); }
  // 頭
  const c = [1, 0, 44 + dz], r = 12.6, rz = 13;
  for (const s of [-1, 1]) S.line_(() => S.ball(on(c, r, rz, s * 1.55, -0.1), 2.8, skin));
  S.line_(() => S.ell(c[0], c[1], c[2], r, r, rz, skin));
  face(S, c, r, rz, t === 34 || t === 35, "smile");
  S.line_(() => hair(S, c, r, rz, hairC, -0.35));
  // ねじり鉢巻き
  S.line_(() => S.cyl(c[0], c[1], c[2] + 4.6, c[2] + 8, 13.6, 12.8, band, (x, y, z) => {
    const a = Math.atan2(y - c[1], x - c[0]) * 16 / Math.PI + (z - c[2]) * 0.55;
    return ((a % 3) + 3) % 3 < 1 ? red : band;
  }));
  S.line_(() => {
    const k = on(c, 14.6, rz, 1.75, 0.5);
    S.ball(k, 2.8, band);
    S.chain([k, [k[0] - 2, k[1] + 5, k[2] + 4]], 2.2, 0.9, band, null, 0.8);
    S.chain([k, [k[0] - 2, k[1] + 6, k[2] - 3]], 2.2, 0.9, band, null, 0.8);
  });
  if (hairC) S.line([...on(c, 13.6, 14, -0.2, 0.86)], on(c, 13.6, 14, 0.5, 0.84), hairC[3], 4);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sushi_chef_iso;
},
function(){
const carpenter_daiku_iso = (() => {
  // 大工の棟梁　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 二頭身の人物で共通の部品（正面は+x、画面では斜め左下向き）
  const skin = ramp("#ffc49a", 0.4), EK = hx("#251728"), EW = hx("#ffffff");
  const eyePal = { K: EK, W: EW, B: hx("#ff8c84"), M: hx("#8c2430"), L: hx("#6c3020") };
  const darkHair = ["#120a12", "#1c101a", "#2e1e2c", "#3e2a3c", "#6a5266"].map(hx);
  const EYE = [".K.", "WKK", "KKK", ".K."], SHUT = ["...", "KKK", "..."];
  const FACE = 0.42; // 顔の向き（手前へ少し振る）
  function on(c, r, rz, a, up) { // 頭の表面の点（a：正面からの角度、up：高さ）
    const k = Math.sqrt(Math.max(0, 1 - up * up));
    return [c[0] + Math.cos(FACE + a) * r * k, c[1] + Math.sin(FACE + a) * r * k, c[2] + rz * up];
  }
  function face(S, c, r, rz, blink, mouth, noCheek) {
    for (const s of [-1, 1]) {
      S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal);
      if (!noCheek) S.stamp(on(c, r, rz, s * 0.78, -0.34), ["BBB"], eyePal);
    }
    const m = on(c, r, rz, 0, -0.45);
    if (mouth === "open") S.stamp(m, ["MMM", "MBM"], eyePal);
    else if (mouth === "smile") S.stamp(m, ["L...L", ".LLL."], eyePal);
  }
  // 顔の部分をくり抜いた髪
  function hair(S, c, r, rz, mat, low, wide) {
    S.ell(c[0], c[1], c[2], r + 1.3, r + 1.3, rz + 1.3, mat, (x, y, z) => {
      const a = Math.atan2(y - c[1], x - c[0]) - FACE, u = (z - c[2]) / rz;
      const side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (side < (wide || 1.2) && u < 0.5 + 0.08 * Math.sin(a * 9)) return null;
      return u < (low === undefined ? -0.45 : low) ? null : mat;
    });
  }

OX = 39; OY = 66; MIRROR = true; K = 0.82;
const navy = ramp("#2c3c88", 0.55), navyD = ramp("#1c2860", 0.5), hairC = darkHair, shoe = ramp("#44303c", 0.55), band = ramp("#eef2fc", 0.34), stripe = ramp("#2c3c88");
const obi = ramp("#c4343c", 0.45), tim = ramp("#dca050", 0.45), timL = ramp("#f4c878", 0.35), timD = ramp("#b87830"), iron = ramp("#9494ac", 0.55);
const brow = hx("#34202c");
function build(t, S) {
  const u = t % 16;
  const sw = [0, -0.25, -0.5, -0.6, -0.6, -0.4, 0.3, 1, 1.05, 1.05, 0.9, 0.7, 0.5, 0.35, 0.2, 0.1][u];
  const dz = u >= 7 && u < 10 ? -1 : 0;
  for (const s of [-1, 1]) {
    S.line_(() => S.chain([[0, s * 5, 13], [1, s * 6.4, 3]], 4.4, 3.6, navy, null, 1.3));
    S.line_(() => S.ell(2.8, s * 6.6, 2, 5.4, 3.6, 2.4, shoe));
  }
  S.line_(() => S.grp(() => {
    S.cyl(0, 0, 11 + dz, 28 + dz, 9.6, 8.4, skin);
    S.ell(0, 0, 27.4 + dz, 8.4, 10.4, 4.4, skin);
  }));
  // 腹掛け
  S.line_(() => S.cyl(0.8, 0, 10 + dz, 27 + dz, 10, 9, navy, (x, y, z) => (x < 2 ? null : (z < 19 + dz && z > 14.6 + dz ? navyD : navy))));
  S.line_(() => S.cyl(0, 0, 9.6 + dz, 14 + dz, 10.6, 10.4, obi));
  for (const s of [-1, 1]) S.path([[8.6, s * 4.6, 26 + dz], [3, s * 8, 31.6 + dz]], navy[2], 9);
  S.path([[10.4, -2.6, 23.4 + dz], [10.6, 2.6, 23.4 + dz]], hx("#e4e8ff"), 4);
  S.path([[10.6, 0, 23.4 + dz], [10.8, 0, 20.4 + dz]], hx("#e4e8ff"), 4);
  // 左肩の角材
  S.line_(() => {
    S.rot(Ry(0.16), [0, 13, 33 + dz]);
    S.box(-4, 14, 34.6 + dz, 15.6, 3.6, 3.6, tim, (x, y, z, i, nz) => {
      if (x > 11.6) return Math.hypot(y - 14, z - 34.6 - dz) < 1.6 ? timD : timL;
      return Math.abs(z - 33 - dz - Math.sin(x * 0.3)) < 0.5 || Math.abs(y - 14 - Math.sin(x * 0.22) * 1.4) < 0.5 ? timD : tim;
    });
    S.end();
  });
  S.line_(() => S.chain([[0, 10, 27 + dz], [6, 15, 21 + dz], [11, 13.4, 28 + dz]], 3.6, 2.9, skin, null, 1.1));
  S.line_(() => S.ball([11.6, 13.4, 30.4 + dz], 3.5, skin));
  // 右手の金槌
  const hand = [9 + sw * 1.5, -14.6, 22 + dz - sw * 2.4];
  S.line_(() => S.chain([[0, -10, 28 + dz], [2, -15.4, 21 + dz], hand], 3.8, 3, skin, null, 1.1));
  const a = 1.3 - sw * 1.15; // 持ち手の角度（上→前）
  const tip = [hand[0] + Math.cos(a) * 12, hand[1], hand[2] + Math.sin(a) * 12];
  S.line_(() => S.chain([[hand[0] - Math.cos(a) * 3, hand[1], hand[2] - Math.sin(a) * 3], tip], 1.4, 1.4, tim, null, 0.7));
  S.line_(() => S.chain([[tip[0] + Math.sin(a) * 4.4, tip[1], tip[2] - Math.cos(a) * 4.4], [tip[0] - Math.sin(a) * 4.4, tip[1], tip[2] + Math.cos(a) * 4.4]], 2.8, 2.8, iron, null, 0.9));
  S.line_(() => S.ball(hand, 3.4, skin));
  // 頭
  const c = [1, 0, 43 + dz], r = 12.4, rz = 12.6;
  S.line_(() => S.ball(on(c, r, rz, -1.55, -0.1), 2.8, skin));
  S.line_(() => S.ell(c[0], c[1], c[2], r, r, rz, skin));
  face(S, c, r, rz, t === 34 || t === 35, u >= 6 && u < 11 ? "open" : "smile");
  for (const s of [-1, 1]) S.path([on(c, r, rz, s * 0.3, 0.14), on(c, r, rz, s * 0.64, 0.22)], brow, 5);
  S.line_(() => hair(S, c, r, rz, hairC, -0.35));
  S.line_(() => S.cyl(c[0], c[1], c[2] + 4.6, c[2] + 7.8, 13.4, 12.6, band, (x, y) => {
    const g = Math.atan2(y - c[1], x - c[0]) * 14 / Math.PI;
    return ((g % 2.4) + 2.4) % 2.4 < 0.9 ? stripe : band;
  }));
  // 木くずと火花
  if (u >= 7 && u < 14) {
    const d = u - 7;
    const hit = [19, -14, 14];
    const s = S.scr(hit[0], hit[1], hit[2]);
    if (d < 3) S.spark(s[0], s[1], 3 - d, hx("#ffb020"));
    [[-1.3, -1.6, "#f4c878"], [1, -1.8, "#ffe4a4"], [1.4, -0.4, "#dca050"], [-0.4, -2.4, "#f4c878"], [0.6, 0.5, "#ffb020"]].forEach(([vx, vy, col_], i) => {
      const x = Math.round(s[0] + vx * d * 1.3), y = Math.round(s[1] + vy * d * 1.3 + d * d * 0.25);
      S.spark(x, y, 0, hx(col_)); S.spark(x + 1, y, 0, hx(col_)); if (i % 2) S.spark(x, y + 1, 0, hx("#b87830"));
    });
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return carpenter_daiku_iso;
},
function(){
const ama_diver_iso = (() => {
  // 海女　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 二頭身の人物で共通の部品（正面は+x、画面では斜め左下向き）
  const skin = ramp("#ffc49a", 0.4), EK = hx("#251728"), EW = hx("#ffffff");
  const eyePal = { K: EK, W: EW, B: hx("#ff8c84"), M: hx("#8c2430"), L: hx("#6c3020") };
  const darkHair = ["#120a12", "#1c101a", "#2e1e2c", "#3e2a3c", "#6a5266"].map(hx);
  const EYE = [".K.", "WKK", "KKK", ".K."], SHUT = ["...", "KKK", "..."];
  const FACE = 0.42; // 顔の向き（手前へ少し振る）
  function on(c, r, rz, a, up) { // 頭の表面の点（a：正面からの角度、up：高さ）
    const k = Math.sqrt(Math.max(0, 1 - up * up));
    return [c[0] + Math.cos(FACE + a) * r * k, c[1] + Math.sin(FACE + a) * r * k, c[2] + rz * up];
  }
  function face(S, c, r, rz, blink, mouth, noCheek) {
    for (const s of [-1, 1]) {
      S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal);
      if (!noCheek) S.stamp(on(c, r, rz, s * 0.78, -0.34), ["BBB"], eyePal);
    }
    const m = on(c, r, rz, 0, -0.45);
    if (mouth === "open") S.stamp(m, ["MMM", "MBM"], eyePal);
    else if (mouth === "smile") S.stamp(m, ["L...L", ".LLL."], eyePal);
  }
  // 顔の部分をくり抜いた髪
  function hair(S, c, r, rz, mat, low, wide) {
    S.ell(c[0], c[1], c[2], r + 1.3, r + 1.3, rz + 1.3, mat, (x, y, z) => {
      const a = Math.atan2(y - c[1], x - c[0]) - FACE, u = (z - c[2]) / rz;
      const side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (side < (wide || 1.2) && u < 0.5 + 0.08 * Math.sin(a * 9)) return null;
      return u < (low === undefined ? -0.45 : low) ? null : mat;
    });
  }

OX = 39; OY = 67; MIRROR = true; K = 0.96;
const cloth = ramp("#eef2fc", 0.38), blk = darkHair, wood = ramp("#b87430", 0.5), woodD = ramp("#8c501c"), hoop = ramp("#d0a030", 0.45);
const water = ramp("#3c9cec", 0.45), waterL = hx("#e8faff"), gogF = ramp("#c4ccdc", 0.5), gogG = ramp("#5cb4f0", 0.4), shellC = ramp("#a46c40", 0.5), pearl = ramp("#d4f4e0", 0.35), pearlP = ramp("#f4b4e4", 0.35);
function build(t, S) {
  const lift = Math.sin(t * Math.PI / 12) * 1.8, dz = t % 24 < 12 ? 0 : -1;
  for (const s of [-1, 1]) {
    S.line_(() => S.cyl(0, s * 5, 2, 13, 3, 3.6, skin));
    S.line_(() => S.ell(1.8, s * 5.4, 1.8, 4.8, 3.2, 2, skin));
  }
  S.line_(() => S.grp(() => {
    S.cyl(0, 0, 9 + dz, 28 + dz, 11, 8.2, cloth);
    S.ell(0, 0, 27.4 + dz, 8.2, 10, 4.4, cloth);
  }));
  S.path([[5, -5, 31 + dz], [9.4, 0, 25 + dz], [6, 4.8, 31 + dz]], hx("#d42c3c"), 9);
  // 桶（左の腰に抱える）
  const bx = 11, by = 5.6, bz = 11 + dz;
  S.line_(() => S.tube(bx, by, bz, bz + 11, 7.4, 9, 1.8, bz + 9, wood, (x, y, z, inside) => {
    if (inside) return z < bz + 9.6 ? water : woodD;
    if ((z > bz + 1.6 && z < bz + 3.4) || (z > bz + 7.6 && z < bz + 9.4)) return hoop;
    const a = Math.atan2(y - by, x - bx) * 9 / Math.PI;
    return ((a % 1.6) + 1.6) % 1.6 < 0.25 ? woodD : wood;
  }));
  S.line([bx - 4, by + 1, bz + 10], [bx - 1, by - 2, bz + 10], waterL, 3);
  S.line_(() => S.chain([[0, 9.6, 27 + dz], [5, 15.6, 20 + dz], [11, 14.6, 17 + dz]], 3.6, 2.8, cloth, null, 1.1));
  S.line_(() => S.ball([12.6, 14.4, 17 + dz], 3, skin));
  // あわびを掲げる右手
  const hz = 34 + lift + dz;
  S.line_(() => S.chain([[0, -9.4, 27 + dz], [3, -16, 25 + dz]], 3.8, 3.2, cloth, null, 1.1));
  S.line_(() => S.chain([[3, -16, 25 + dz], [6, -18, hz - 2]], 2.6, 2.2, skin, null, 0.9));
  S.line_(() => S.grp(() => S.ell(7, -18.4, hz + 4, 5.6, 7, 4.4, shellC)));
  S.line_(() => S.ell(10, -17.6, hz + 4.6, 3.6, 4.8, 3, pearl, (x, y, z) => (y - (-17.6) > 1.4 ? pearlP : pearl)));
  for (const [y, z] of [[-22, 6.6], [-19, 8], [-15.6, 7.4]]) S.stamp([8, y, hz + z], ["DD"], { D: hx("#341808") }, 7);
  S.line_(() => S.ball([7.6, -18, hz], 3, skin));
  S.tw(t, 4, [13, -18, hz + 6]);
  S.tw(t, 22, [8, -22, hz + 10], hx("#aef0ff"));
  S.tw(t, 38, [12, -14, hz + 2], hx("#ffc4f0"));
  // 頭
  const c = [1, 0, 43.4 + dz], r = 12.2, rz = 12.4;
  S.line_(() => S.ell(-4, 0, 39 + dz, 10, 12.6, 11, blk, (x, y, z) => (x > 1 ? null : blk)));
  S.line_(() => S.ell(c[0], c[1], c[2], r, r, rz, skin));
  face(S, c, r, rz, t === 34 || t === 35, "smile");
  S.line_(() => hair(S, c, r, rz, blk, -0.55, 1.15));
  // 額に上げた水中眼鏡
  for (const s of [-1, 1]) {
    const g = on(c, r + 1.8, rz + 1.8, s * 0.42, 0.56);
    S.line_(() => S.ball(g, 3.6, gogF));
    S.stamp(g, [".BBB.", "BWBBB", "BBBBB", ".BBB."], { B: gogG[2], W: WHITE }, 7);
  }
  S.path([on(c, r + 1.8, rz + 1.8, -0.12, 0.58), on(c, r + 1.8, rz + 1.8, 0.12, 0.58)], gogF[1], 8);
  // 水しぶき
  const drop = (p, vx, vy, at) => {
    const u = (t - at + 48) % 24;
    if (u >= 12) return;
    const s = S.scr(p[0], p[1], p[2]);
    const x = Math.round(s[0] + vx * u), y = Math.round(s[1] + vy * u + u * u * 0.16);
    const edge = hx("#14447c");
    for (const [i, j] of [[0, -2], [-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, 2]]) S.spark(x + i, y + j, 0, edge);
    S.spark(x, y - 1, 0, water[2]); S.spark(x, y, 0, waterL); S.spark(x, y + 1, 0, water[2]);
  };
  drop([bx, by + 4, bz + 12], 0.7, -1.5, 0);
  drop([bx + 2, by, bz + 12], 0.2, -1.3, 8);
  drop([bx, by - 4, bz + 12], -0.7, -1.4, 15);
  drop([2, -14, 4], -0.6, -1.2, 4);
  drop([2, 14, 4], 0.6, -1.2, 18);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ama_diver_iso;
},
function(){
const maiko_dancer_iso = (() => {
  // 舞妓　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 二頭身の人物で共通の部品（正面は+x、画面では斜め左下向き）
  const skin = ramp("#ffc49a", 0.4), EK = hx("#251728"), EW = hx("#ffffff");
  const eyePal = { K: EK, W: EW, B: hx("#ff8c84"), M: hx("#8c2430"), L: hx("#6c3020") };
  const darkHair = ["#120a12", "#1c101a", "#2e1e2c", "#3e2a3c", "#6a5266"].map(hx);
  const EYE = [".K.", "WKK", "KKK", ".K."], SHUT = ["...", "KKK", "..."];
  const FACE = 0.42; // 顔の向き（手前へ少し振る）
  function on(c, r, rz, a, up) { // 頭の表面の点（a：正面からの角度、up：高さ）
    const k = Math.sqrt(Math.max(0, 1 - up * up));
    return [c[0] + Math.cos(FACE + a) * r * k, c[1] + Math.sin(FACE + a) * r * k, c[2] + rz * up];
  }
  function face(S, c, r, rz, blink, mouth, noCheek) {
    for (const s of [-1, 1]) {
      S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal);
      if (!noCheek) S.stamp(on(c, r, rz, s * 0.78, -0.34), ["BBB"], eyePal);
    }
    const m = on(c, r, rz, 0, -0.45);
    if (mouth === "open") S.stamp(m, ["MMM", "MBM"], eyePal);
    else if (mouth === "smile") S.stamp(m, ["L...L", ".LLL."], eyePal);
  }
  // 顔の部分をくり抜いた髪
  function hair(S, c, r, rz, mat, low, wide) {
    S.ell(c[0], c[1], c[2], r + 1.3, r + 1.3, rz + 1.3, mat, (x, y, z) => {
      const a = Math.atan2(y - c[1], x - c[0]) - FACE, u = (z - c[2]) / rz;
      const side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (side < (wide || 1.2) && u < 0.5 + 0.08 * Math.sin(a * 9)) return null;
      return u < (low === undefined ? -0.45 : low) ? null : mat;
    });
  }

OX = 40; OY = 67; MIRROR = true; K = 0.91;
const pink = ramp("#ff7ca8", 0.5), pinkD = ramp("#dc4c84"), gold = ramp("#f0c43c", 0.45), goldL = ramp("#ffec94", 0.35), red = ramp("#e4384c", 0.45);
const ink = darkHair, white = ramp("#fff0ea", 0.2), deco = ramp("#ff5c6c"), decoP = ramp("#ff9cbc", 0.4), decoW = ramp("#ffffff", 0.2), wood = hx("#5c2c10");
function build(t, S) {
  const ph = t * Math.PI / 24;
  const tilt = Math.sin(ph) * 2, dy = Math.sin(ph * 2) * 0.8, fan = Math.sin(ph + 0.8) * 2;
  const flower = (x, y, z) => {
    const a = Math.atan2(y, x) * 6, m = (((Math.round(x / 6) * 3 + Math.round(y / 6) * 5 + Math.round(z / 6)) % 4) + 4) % 4;
    return (((x + z * 0.6 + 60) % 8.4) < 2.2 && ((y + z + 60) % 7) < 2.2) ? (m < 2 ? decoW : goldL) : pink;
  };
  // 振袖の裾（三角に広がる）
  S.line_(() => S.cyl(-0.5, 0, 0, 24, 15.6, 8.4, pink, (x, y, z) => (z < 2.6 ? pinkD : flower(x, y, z))));
  S.line_(() => S.cyl(0, 0, 22, 31, 8.6, 7.6, pink, flower));
  // だらり帯（前に垂らす）
  S.line_(() => S.box(12.8, 0, 9, 1.2, 4.4, 8.6, gold, (x, y, z) => {
    const v = (z + Math.abs(y) * 1.1 + 40) % 6;
    return z < 2.4 ? red : v < 1.2 ? goldL : v < 2.4 ? red : gold;
  }));
  S.line_(() => S.chain([[12.4, 0, 17], [9, 0, 24]], 3.4, 3, gold, null, 1.2));
  S.line_(() => S.cyl(0, 0, 21.6, 27.6, 9.8, 9.2, gold, (x, y, z) => (z > 26.2 ? goldL : z > 23.8 && z < 25 ? red : gold)));
  // 左の長い袖
  S.line_(() => {
    S.chain([[0, 8, 29], [3, 14, 24 + dy]], 3.6, 3.4, pink, flower, 1.2);
    S.box(1.4, 15.4, 17 + dy, 4.6, 1.8, 8.4, pink, (x, y, z) => (z < 10.6 + dy ? red : flower(x, y, z)));
  });
  S.line_(() => S.ball([5.6, 16.6, 22 + dy], 2.4, white));
  S.path([[5.4, -5, 33], [8.6, 0, 27.6], [6.4, 4.4, 33]], hx("#d42c48"), 9);
  // 右袖と扇
  const f = [6, -17, 33 + fan];
  S.line_(() => {
    S.chain([[0, -8, 29], [3, -13.6, 30 + fan * 0.4]], 3.8, 3.4, pink, flower, 1.2);
    S.box(1.6, -13.4, 24 + fan * 0.3, 3.8, 1.8, 6, pink, (x, y, z) => (z < 20 + fan * 0.3 ? red : flower(x, y, z)));
  });
  S.line_(() => S.chain([[3, -13.6, 30 + fan * 0.4], f], 2.4, 2, pink, null, 0.9));
  // 扇（面は左下の手前を向く）
  const R = 15, pts = [[f[1], f[2]]];
  for (let i = 0; i <= 6; i++) { const a = 0.35 + i * 0.36; pts.push([f[1] + Math.cos(a) * R, f[2] + Math.sin(a) * R]); }
  S.line_(() => S.xpr(f[0], f[0] + 1.4, pts, gold, (x, y, z) => {
    const r = Math.hypot(y - f[1], z - f[2]), a = Math.atan2(z - f[2], y - f[1]);
    if (r > R - 2.4) return red;
    if (Math.hypot(y - f[1] - 0.5, z - f[2] - 8.6) < 2.8) return red;
    return Math.floor(a * 6) % 2 ? goldL : gold;
  }));
  for (let i = 0; i < 5; i++) { const a = 0.6 + i * 0.48; S.line([f[0] + 1.6, f[1], f[2]], [f[0] + 1.6, f[1] + Math.cos(a) * 6, f[2] + Math.sin(a) * 6], wood, 4); }
  S.line_(() => S.ball([f[0] + 2.4, f[1], f[2]], 2.5, white));
  // 頭
  const c = [1.4, tilt, 43 + dy], r = 11.4, rz = 11.6;
  S.line_(() => S.cyl(c[0] - 1, tilt * 0.5, 30, 34, 3.4, 3.4, white));
  S.line_(() => S.ell(c[0] - 4, c[1], c[2] + 1, 10.6, 13.4, 12, ink, (x, y, z) => (x > c[0] + 0.5 ? null : ink)));
  S.line_(() => S.ell(c[0], c[1], c[2], r, r, rz, white));
  const blink = t === 30 || t === 31;
  for (const s of [-1, 1]) {
    S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal, 4);
    S.stamp(on(c, r, rz, s * 0.44, 0.18), ["RRR"], { R: hx("#e4485c") }, 4);
    S.stamp(on(c, r, rz, s * 0.8, -0.34), ["BBB"], { B: hx("#ff9ca4") }, 4);
  }
  S.stamp(on(c, r, rz, 0, -0.48), ["RRR", ".R."], { R: hx("#d41c38") }, 4);
  S.line_(() => hair(S, c, r, rz, ink, -0.5, 1.15));
  // 髷と花かんざし
  S.line_(() => S.ell(c[0] - 2, c[1], c[2] + 14, 6.6, 8.4, 5.4, ink, (x, y, z) => (Math.abs(z - c[2] - 11.6) < 1.1 ? red : ink)));
  S.line([c[0] + 1, c[1] - 2, c[2] + 19], [c[0] + 1, c[1] + 3, c[2] + 18.4], ink[4], 6);
  const bloom = (p, m) => S.line_(() => {
    for (let k = 0; k < 5; k++) S.ball([p[0] + Math.cos(k * 1.257) * 0.9, p[1] + Math.cos(k * 1.257 + 1.57) * 2.2, p[2] + Math.sin(k * 1.257 + 1.57) * 2.2], 1.7, m);
    S.stamp([p[0] + 2, p[1], p[2]], ["Y"], { Y: hx("#ffe458") }, 5);
  });
  bloom(on(c, r + 2.4, rz + 2.4, -0.7, 0.6), decoP);
  bloom(on(c, r + 2.4, rz + 2.4, -0.2, 0.76), decoW);
  bloom(on(c, r + 2.4, rz + 2.4, 0.9, 0.56), deco);
  S.line_(() => S.chain([on(c, r + 1, rz, 1.4, 0.62), on(c, r + 8, rz + 4, 1.5, 0.66)], 0.8, 0.8, gold, null, 0.6));
  const sway = Math.sin(t * Math.PI / 8) * 1.6;
  for (const [a, n] of [[-1.05, 11], [-0.86, 8], [1.15, 9]]) {
    const s = S.scr(...on(c, r + 2.6, rz + 1, a, 0.34));
    for (let k = 0; k < n; k++) {
      const x = s[0] + Math.round(sway * k / n), y = s[1] + k;
      S.spark(x, y, 0, hx(k % 3 === 2 ? "#ffec94" : "#e86c94"));
      if (k % 3 === 2) S.spark(x + 1, y, 0, hx("#c4901c"));
    }
  }
  S.tw(t, 6, [15, 0, 20]);
  S.tw(t, 22, [8, -24, 42 + fan]);
  S.tw(t, 40, on(c, r + 4, rz + 4, -0.6, 0.7));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return maiko_dancer_iso;
},
function(){
const kappa_yokai_iso = (() => {
  // 河童　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 二頭身の人物で共通の部品（正面は+x、画面では斜め左下向き）
  const skin = ramp("#ffc49a", 0.4), EK = hx("#251728"), EW = hx("#ffffff");
  const eyePal = { K: EK, W: EW, B: hx("#ff8c84"), M: hx("#8c2430"), L: hx("#6c3020") };
  const darkHair = ["#120a12", "#1c101a", "#2e1e2c", "#3e2a3c", "#6a5266"].map(hx);
  const EYE = [".K.", "WKK", "KKK", ".K."], SHUT = ["...", "KKK", "..."];
  const FACE = 0.42; // 顔の向き（手前へ少し振る）
  function on(c, r, rz, a, up) { // 頭の表面の点（a：正面からの角度、up：高さ）
    const k = Math.sqrt(Math.max(0, 1 - up * up));
    return [c[0] + Math.cos(FACE + a) * r * k, c[1] + Math.sin(FACE + a) * r * k, c[2] + rz * up];
  }
  function face(S, c, r, rz, blink, mouth, noCheek) {
    for (const s of [-1, 1]) {
      S.stamp(on(c, r, rz, s * 0.46, -0.05), blink ? SHUT : EYE, eyePal);
      if (!noCheek) S.stamp(on(c, r, rz, s * 0.78, -0.34), ["BBB"], eyePal);
    }
    const m = on(c, r, rz, 0, -0.45);
    if (mouth === "open") S.stamp(m, ["MMM", "MBM"], eyePal);
    else if (mouth === "smile") S.stamp(m, ["L...L", ".LLL."], eyePal);
  }
  // 顔の部分をくり抜いた髪
  function hair(S, c, r, rz, mat, low, wide) {
    S.ell(c[0], c[1], c[2], r + 1.3, r + 1.3, rz + 1.3, mat, (x, y, z) => {
      const a = Math.atan2(y - c[1], x - c[0]) - FACE, u = (z - c[2]) / rz;
      const side = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (side < (wide || 1.2) && u < 0.5 + 0.08 * Math.sin(a * 9)) return null;
      return u < (low === undefined ? -0.45 : low) ? null : mat;
    });
  }

OX = 40; OY = 66; MIRROR = true; K = 0.95;
const grn = ramp("#4cac44", 0.52), shell = ramp("#8c7424", 0.55), plateG = ramp("#649444", 0.5), seam = ramp("#2c4018"), belly = ramp("#f4e874", 0.4), bellyD = ramp("#c4b444");
const beak = ramp("#ffd83c", 0.45), hairC = ramp("#2c545c", 0.55), dish = ramp("#dce4f8", 0.4), water = ramp("#40a4ec", 0.45), cuke = ramp("#207830", 0.55), cukeIn = ramp("#d4f49c", 0.35), seed = hx("#68bc44");
const waterL = hx("#e8faff"), bump = hx("#d4f47c");
function build(t, S) {
  const u = t % 24;
  const lift = u < 12 ? [0, 2, 4, 6, 7, 7, 7, 7, 6, 4, 2, 0][u] : 0;
  const chomp = u >= 5 && u < 9 ? (u % 2) * 2 : (u >= 12 && u < 20 ? (u % 4 < 2 ? 1 : 0) : 0);
  const bitten = t >= 7 && t < 40;
  // 甲羅（背中）
  S.line_(() => S.ell(-9, 0, 21, 8.6, 13.6, 15, shell, (x, y, z) => {
    const h = Math.abs(((y + (Math.floor((z + 40) / 8) % 2) * 4 + 40) % 8) - 4);
    if (x > -6) return shell;
    return (z + 40) % 8 < 1.2 || h < 0.6 ? seam : plateG;
  }));
  for (const s of [-1, 1]) {
    S.line_(() => S.chain([[0, s * 6, 12], [1, s * 8, 3]], 4.2, 3.2, grn, null, 1.2));
    S.line_(() => {
      S.ell(4, s * 8.4, 1.6, 6, 4.2, 1.8, beak);
      for (const d of [-2.6, 2.6]) S.ball([9, s * 8.4 + d, 1.4], 1.6, beak);
    });
  }
  S.line_(() => S.ell(0, 0, 18, 9.6, 10.4, 11.4, grn));
  S.line_(() => S.ell(3.4, 0, 16.6, 7.6, 8, 9, belly, (x, y, z) => ((z + 40) % 4.6 < 0.8 ? bellyD : belly)));
  // 頭
  const c = [1, 0, 40], r = 13, rz = 12.4;
  S.line_(() => S.ell(c[0], c[1], c[2], r, r, rz, grn));
  // ざんばら髪の冠
  S.line_(() => S.grp(() => {
    for (let k = 0; k < 14; k++) {
      const a = k * Math.PI / 7 + 0.2, front = Math.cos(a - FACE) > 0.45;
      const top = [c[0] + Math.cos(a) * 8, c[1] + Math.sin(a) * 8, c[2] + 10.4];
      const end = [c[0] + Math.cos(a) * 14.6, c[1] + Math.sin(a) * 14.6, c[2] + (front ? 7 : -1)];
      S.chain([top, end], 3.4, 0.8, hairC, null, 1.1);
    }
  }));
  // 水皿
  S.line_(() => S.tube(c[0], 0, c[2] + 10, c[2] + 14.6, 7, 9.4, 2, c[2] + 13.4, dish, (x, y, z, inside) => (inside && z < c[2] + 13.8 ? water : dish)));
  const wv = (t / 4 | 0) % 6;
  S.line([c[0] - 4 + wv, -2, c[2] + 14], [c[0] - 1 + wv, -4, c[2] + 14], waterL, 3);
  S.line([c[0] + 4 - wv, 3, c[2] + 14], [c[0] + 2 - wv, 4.6, c[2] + 14], hx("#c4ecff"), 3);
  S.tw(t, 2, [c[0] - 4, 4, c[2] + 16]);
  S.tw(t, 26, [c[0] + 5, -3, c[2] + 16]);
  if (t % 16 < 8) S.glint([c[0], 0, c[2] + 18], water[3], 0, t % 8 < 4 ? -1 : 0);
  // 顔
  const blink = t === 22 || t === 23;
  for (const s of [-1, 1]) {
    const e = on(c, r, rz, s * 0.52, 0.04);
    S.stamp(e, blink ? [".KKK.", "K...K"] : [".WWW.", "WWKKW", "WKKWK", "WKKKK", ".WKK."], { K: hx("#180c14"), W: WHITE }, 5);
    S.stamp(on(c, r, rz, s * 0.94, -0.28), ["BBB"], { B: hx("#ff9c74") }, 5);
  }
  const m = on(c, r + 1, rz, 0, -0.42);
  S.line_(() => S.ell(m[0] + 0.6, m[1] + 0.3, m[2] + 1.4, 5, 5.6, 2.4, beak));
  S.line_(() => S.ell(m[0], m[1], m[2] - 1.6 - chomp, 4.2, 4.6, 1.8, beak));
  if (chomp) S.stamp([m[0] + 4, m[1] + 1.8, m[2] - 0.6 - chomp / 2], chomp > 1 ? ["MMMMM", "MMMMM"] : ["MMMMM"], { M: hx("#8c2430") }, 6);
  // きゅうりを抱えて持ち上げる
  const a = [12, 9, 12 + lift * 0.6], e = bitten ? [13.6, -1, 22 + lift] : [14, -12, 27 + lift];
  S.line_(() => S.chain([a, e], 3.6, 3.4, cuke, null, 1.1));
  for (let k = 1; k < 6; k++) {
    const q = k / 6;
    S.glint([a[0] + (e[0] - a[0]) * q + 3.4, a[1] + (e[1] - a[1]) * q + (k % 2), a[2] + (e[2] - a[2]) * q + 2], bump);
  }
  if (bitten) S.line_(() => { S.ball([e[0] + 0.6, e[1] - 1.2, e[2] + 0.8], 3, cukeIn); S.stamp([e[0] + 3, e[1] - 1.4, e[2] + 2], ["G.", ".G"], { G: seed }, 6); });
  else S.line_(() => S.ball([e[0], e[1] - 1.6, e[2] + 1.6], 2.2, beak));
  for (const [s, q] of [[1, 0.14], [-1, 0.66]]) {
    const h = [a[0] + (e[0] - a[0]) * q + 2.4, a[1] + (e[1] - a[1]) * q, a[2] + (e[2] - a[2]) * q - 0.6];
    S.line_(() => S.chain([[0, s * 10, 24], [6, s * 12.6, 16 + lift * 0.4], h], 3.2, 2.8, grn, null, 1.1));
    S.line_(() => S.ball(h, 3.2, grn));
  }
  if (u >= 7 && u < 13) {
    const d = u - 7, s = S.scr(14, -6, 30);
    for (const [vx, vy] of [[-1.6, -0.6], [-1.8, 0.6], [-0.9, 1.2]]) {
      const x = s[0] + Math.round(vx * d), y = s[1] + Math.round(vy * d + d * d * 0.15), col_ = hx(d % 2 ? "#d4f49c" : "#68bc44");
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.spark(x + i, y + j, 0, col_);
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kappa_yokai_iso;
},
function(){
const kyubi_fox_iso = (() => {
  // 九尾の狐　12fps・48コマ（アイソメトリック立体）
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
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 61;
  K = 0.94;
  const gold = ramp("#f3d794", 0.45), goldD = ramp("#dba85c", 0.45), tip = ramp("#fffbee", 0.3), red = flat("#d8323a");
  const eye = flat("#ffd23c"), dark = flat("#251728"), blue = flat("#3f9cff"), cyan = flat("#8fe3ff"), pale = flat("#eaffff");
  function build(f, S) {
    const T = f * Math.PI / 24, br = f % 24 < 12 ? 0 : 1;
    // 九本の尾（奥で扇状に。順に波打つ）
    [2, 178, 23, 157, 45, 135, 68, 112, 90].forEach((deg, n) => {
      const idx = Math.round(deg / 22);
      const a = (deg + 5 * Math.sin(T * 2 - idx * 0.75)) * Math.PI / 180;
      const L = 21 + 9 * Math.sin(deg * Math.PI / 180), d = -7 - (n % 2) * 3;
      const c = Math.cos(a), s = Math.sin(a), side = deg > 90 ? -1 : 1;
      const p = k => {
        const h = (c * L * k + s * side * 4 * Math.sin(k * Math.PI)) * 0.74, e = d * Math.min(1, k * 2);
        return [e + h, e - h, 15 + s * L * k + c * side * 4 * Math.sin(k * Math.PI)];
      };
      S.chain([p(0), p(0.25), p(0.5)], 2.2, 4.3, goldD, null, 1.7);
      S.chain([p(0.5), p(0.66), p(0.8)], 4.4, 3.8, gold, null, 1.7);
      S.chain([p(0.82), p(0.92), p(1.02)], 3.6, 1.2, tip, null, 1.4);
    });
    // 座った胴
    S.ell(0, -2, 10, 9.5, 9, 10, gold);
    S.ell(-7.5, 1, 6, 4.5, 6, 6, goldD); S.ell(7.5, 1, 6, 4.5, 6, 6, goldD);
    S.ell(0, 3, 16, 6.5, 6, 7, tip);
    for (const sg of [-1, 1]) {
      S.chain([[sg * 4, 6, 15], [sg * 4.2, 9, 3]], 2.6, 2.4, gold);
      S.ell(sg * 4.2, 10.5, 2.2, 3, 3.6, 2.2, tip);
    }
    // 頭
    const hz = 28 - br;
    for (const sg of [-1, 1]) {
      S.cyl(sg * 7.5, 1, hz + 5, hz + 17, 4.2, 0.5, gold, (x, y, z) => (y > 2 && Math.abs(x - sg * 7.5) < 2.2 && z < hz + 14 ? red : gold));
    }
    S.ell(0, 3, hz, 11, 9, 9, gold, (x, y, z) => {
      const [u, w] = face(x, y, 0, 3, 0.35), v = z - hz;
      if (w < 2) return gold;
      const au = Math.abs(u);
      if (au > 2.2 && au < 7 && v > -0.8 && v < 2.6) {
        if (f === 30 || f === 31) return v < 1.4 && v > 0 ? dark : gold;
        return au > 3.8 && au < 5.2 ? dark : v > 1.6 ? dark : eye;
      }
      if (dseg(au, v, 3, -1.8, 8.5, 3.4) < 0.9) return red;
      if (au < 1.3 && v > 3.4) return red;
      if (dseg(au, v, 6, -3.5, 9.5, -2) < 0.7) return red;
      return v < -2.5 ? tip : gold;
    });
    const n = [Math.sin(0.35), Math.cos(0.35)];
    S.ell(n[0] * 8, 3 + n[1] * 8, hz - 4, 4, 4, 3, tip);
    S.ell(n[0] * 11.6, 3 + n[1] * 11.6, hz - 2.8, 1.5, 1.5, 1.2, dark);
    for (const sg of [-1, 1]) S.ell(sg * 9.5, 4, hz - 3, 3.2, 3, 2.4, tip);
    // 青い狐火
    [[-22, 8, 0], [23, 3, Math.PI]].forEach(([x, y, ph]) => {
      const z = 9 + 1.8 * Math.sin(T * 2 + ph), w = 1.4 * Math.sin(T * 6 + ph);
      S.ell(x, y, z, 3.6, 3.6, 3.6, blue);
      S.chain([[x, y, z + 2], [x + w * 0.5, y, z + 6], [x + w, y, z + 10]], 2.6, 0.5, blue);
      const p = S.proj(x, y, z);
      for (let dy = -3; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + (dy < 0 ? dy * dy * 0.5 : dy * dy) <= 4.5) S.px(p[0] + dx, p[1] + dy + 1, Math.abs(dx) < 2 && dy > -2 ? pale[0] : cyan[0]);
    });
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kyubi_fox_iso;
},
function(){
const akaoni_club_iso = (() => {
  // 赤鬼　12fps・48コマ（アイソメトリック立体）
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
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 36, OY = 60;
  K = 0.89;
  const red = ramp("#da3a34"), redD = ramp("#ad2430"), yel = ramp("#ffd030", 0.45), black = ramp("#2c2340", 0.4);
  const iron = tones(["#1c1a2a", "#282638", "#3c3a50", "#565470", "#8a88a8"]), stud = ramp("#b8b6d0", 0.4);
  const white = flat("#fffaf0"), dk = flat("#251728"), mouth = flat("#7a1626"), pink = flat("#ff8a9a");
  const puffC = C("#eaf2ff"), puffR = C("#98a8c8"), dust = C("#c9a070");
  function build(f, S) {
    const hit = f >= 23 && f <= 36 ? f - 22 : 0;
    const pose = f === 22 || f === 37 ? 1 : hit ? 2 : 0;
    const dy = hit >= 1 && hit <= 3 ? -1 : pose === 0 && f % 16 >= 8 ? 1 : 0;
    // 脚
    for (const x of [-7, 7]) {
      S.cyl(x, 0, 2, 13, 4.6, 4.8, x < 0 ? red : redD);
      S.ell(x, 2, 2.6, 5, 6, 3, red);
      for (let k = -1; k <= 1; k++) S.ell(x + k * 2.6, 7.4, 1.5, 1, 1, 1, white);
    }
    // 虎柄の腰布
    S.cyl(0, 0, 10, 18 + dy, 13, 11.5, yel, (x, y, z) => {
      if (z > 16 + dy) return redD;
      const a = Math.atan2(y, x) * 11;
      return mod(a + (z - 10) * 0.45, 7) < 2.6 ? black : yel;
    });
    // 胴
    S.ell(0, 0, 25 + dy, 12.5, 10, 10, red, (x, y, z) => {
      const [u, w] = face(x, y, 0, 0, 0.35), v = z - 25 - dy;
      if (w > 3 && (dseg(Math.abs(u), v, 0.5, 2, 7, 4) < 0.7 || (Math.abs(u) < 0.8 && v < -3 && v > -5))) return redD;
      return red;
    });
    // 頭
    const hz = 40 + dy;
    for (const [x, y, z, r] of [[-9, -3, 3, 5.5], [9, -3, 3, 5.5], [-6, -4, 8, 6], [6, -4, 8, 6], [0, -5, 9, 6.5], [-11, -1, -3, 4], [11, -1, -3, 4], [0, -8, 1, 7]]) S.ell(x, y, hz + z, r, r, r, black);
    S.ell(0, 1, hz, 11, 10, 10, red, (x, y, z) => {
      const [u, w] = face(x, y, 0, 1, 0.35), v = z - hz, au = Math.abs(u);
      if (w < 1) return v > 3 ? black : red;
      if (v > 6.4 - (au < 2 ? 2 : 0)) return black;
      if (dseg(au, v, 1.6, 2.6, 7, 4.8) < 1.1) return black;
      if (au > 2.2 && au < 6.4 && v > -1 && v < 2.6) return au > 2.8 && au < 4.6 && v < 1.8 ? dk : white;
      if (au < 7 && v > -7.6 && v < -4) return au > 2.8 && au < 4.8 && v < -5 ? white : v > -5 ? white : mouth;
      if (au > 6.5 && au < 9 && v < -1.5 && v > -3.6) return pink;
      return red;
    });
    const nx = Math.sin(0.35), ny = Math.cos(0.35);
    S.ell(nx * 10, 1 + ny * 10, hz - 2.4, 2.8, 2.6, 2, red);
    for (const sg of [-1, 1]) {
      S.ell(sg * 11, 2, hz - 1, 2.2, 2.2, 3.2, red);
      S.chain([[sg * 5.5, 2, hz + 8], [sg * 7.5, 2.5, hz + 12], [sg * 9, 3, hz + 16]], 2.6, 0.5, yel, null, 1);
    }
    // 左腕（腰に手）
    S.chain([[-10, 0, 30 + dy], [-19, 1, 24 + dy], [-13, 5, 18 + dy]], 3.8, 3.2, red);
    S.ell(-12.4, 6, 18 + dy, 3.6, 3.6, 3.4, red);
    // 金棒と右腕
    const hand = [[17, 5, 27], [15, 10, 30], [17, 9, 17]][pose];
    const tipP = [[[27, -2, 55]], [[24, 20, 40]], [[27, 5, 6]]][pose][0];
    hand[2] += dy;
    const at = k => [hand[0] + (tipP[0] - hand[0]) * k, hand[1] + (tipP[1] - hand[1]) * k, hand[2] + (tipP[2] + dy - hand[2]) * k];
    S.chain([at(-0.25), at(0.15)], 1.7, 1.7, black);
    S.chain([at(0.15), at(1)], 2.4, 4.8, iron, null, 1);
    for (let k = 0; k < 4; k++) {
      const u = 0.45 + k * 0.17, p = at(u), r = 2.4 + 2.4 * (u - 0.15) / 0.85;
      for (const [a, b, c] of [[0.7, 0.7, 0.3], [-0.5, 0.7, 0.6], [0.6, -0.2, 0.75]]) if ((k + (a < 0 ? 1 : 0)) % 2 === 0 || c > 0.5) S.ell(p[0] + a * r, p[1] + b * r, p[2] + c * r, 1.2, 1.2, 1.2, stud);
    }
    S.ell(...at(-0.3), 2.4, 2.4, 2.4, iron);
    S.chain([[10, 1, 30 + dy], [17, 2, 23 + dy], hand], 3.8, 3.2, redD);
    S.ell(hand[0], hand[1], hand[2], 3.8, 3.8, 3.8, red);
    // 鼻息と土煙
    if (hit >= 2 && hit <= 11) {
      const d = hit - 2, r = d < 6 ? 1.5 + d / 3 : 3.2 - (d - 5) / 2.5;
      const p = S.proj(nx * 12, 1 + ny * 12, hz - 3);
      for (const s of [-1, 1]) S.puff(p[0] + s * (7 + d), p[1] + 3 + d * 0.6, Math.max(0.8, r * 0.75), puffC, puffR);
    }
    if (hit >= 1 && hit <= 7) {
      const p = S.proj(tipP[0], tipP[1], 0);
      for (let k = 0; k < 3; k++) S.spark(Math.min(75, p[0] + (k - 1) * (4 + hit)), p[1] - (k === 1 ? 0 : hit), hit < 4 ? 1 : 0, dust);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return akaoni_club_iso;
},
function(){
const lamp_djinn_iso = (() => {
  // ランプの精ジン　12fps・48コマ（アイソメトリック立体）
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
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 69;
  K = 0.91;
  const gold = ramp("#f0ac2c", 0.55), goldHi = ramp("#ffd95c", 0.45), goldD = ramp("#c57c1c");
  const skin = ramp("#48a0ee", 0.5), smoke = ramp("#7cd0fc", 0.45), hair = ramp("#2a1c4c", 0.3);
  const white = flat("#ffffff"), dk = flat("#2a1c4c"), ruby = flat("#e0405c"), pink = flat("#ff9ab0");
  function build(f, S) {
    const T = f * Math.PI / 24, b = 1.6 * Math.sin(T * 2);
    // ランプ
    S.cyl(-2, 0, 0, 3, 11, 8, goldD);
    S.cyl(-2, 0, 3, 5, 5, 4, gold);
    S.ell(-2, 0, 10, 15, 12, 7, gold, (x, y, z) => (Math.abs(z - 10) < 1 ? goldHi : Math.hypot(x - 3, y - 11, z - 8) < 3 ? ruby : gold));
    S.cyl(-2, 0, 16, 18, 8, 6, goldHi);
    S.ell(-2, 0, 19, 4, 4, 2, gold); S.ell(-2, 0, 21.8, 2, 2, 2, goldHi);
    S.chain([[9, 0, 10], [18, 0, 11], [23, 0, 15], [26, 0, 19]], 3.6, 1.9, gold, null, 1.2);
    S.ell(26.4, 0, 20, 2.8, 2.8, 1.2, goldHi);
    const h = [];
    for (let a = 0; a <= 10; a++) { const q = Math.PI * 0.45 + a / 10 * Math.PI * 1.15; h.push([-18 + Math.cos(q) * 7, 0, 11 + Math.sin(q) * 7]); }
    S.chain(h, 1.9, 1.9, goldD, null, 1.2);
    // 煙の尾（注ぎ口から胴へうねる）
    const tail = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14, u = 1 - t;
      const w = Math.sin(t * 8 - T * 3) * 2.4 * Math.sin(t * Math.PI);
      tail.push([u * u * u * 26 + 3 * u * u * t * 30 + 3 * u * t * t * -10 + t * t * t * -1 + w,
        w * 0.4, u * u * u * 20 + 3 * u * u * t * 36 + 3 * u * t * t * 24 + t * t * t * (31 + b)]);
    }
    S.chain(tail, 1, 6, smoke, null, 1.3);
    // 胴と腕組み
    const z = 35 + b;
    S.cyl(-1, 0, z - 6, z + 6, 5.5, 9.5, skin);
    S.ell(-1, 0, z + 6, 10.5, 8, 5.5, skin);
    S.cyl(-1, 0, z - 6.5, z - 3, 6.2, 6.6, goldHi, (x, y) => (face(x, y, -1, 0, 0.3)[1] > 5 && Math.abs(face(x, y, -1, 0, 0.3)[0]) < 2 ? ruby : goldHi));
    for (const sg of [-1, 1]) S.chain([[-1 + sg * 10, 0, z + 7], [-1 + sg * 13, 3, z + 1]], 3.4, 3, skin);
    S.chain([[12, 3, z + 1], [0, 10, z + 3], [-6, 9, z + 4]], 2.9, 2.6, skin, null, 1.2);
    S.chain([[-14, 3, z + 1], [-4, 11, z + 0.5], [7, 9, z + 2]], 2.9, 2.6, skin, null, 1.2);
    S.ell(9, 3.6 + 3, z + 1.6, 3.2, 3.2, 3.2, goldHi); S.ell(-11.5, 5.5, z + 0.8, 3.2, 3.2, 3.2, goldHi);
    // 頭
    const hz = z + 16;
    S.ell(-1, 1, hz, 8.4, 8, 8, skin, (x, y, zz) => {
      const [u, w] = face(x, y, -1, 1, 0.35), v = zz - hz, au = Math.abs(u);
      if (w < 1) return skin;
      if (dseg(au, v, 1.5, 3.2, 5, 4.4) < 0.8) return dk;
      const wink = f >= 30 && f <= 35 && u > 0;
      if (au > 1.8 && au < 4.4 && v > -0.6 && v < 2.4) return wink ? (v > 0.4 && v < 1.4 ? dk : skin) : (v > 1.2 && au < 3 ? white : dk);
      if (au < 3.6 && v < -2.4 && v > -5) return v > -3.4 ? white : dk;
      if (au > 4.4 && au < 6.4 && v < -0.8 && v > -2.8) return pink;
      if (au < 1.6 && v <= -5) return dk;
      return skin;
    });
    for (const sg of [-1, 1]) {
      S.chain([[-1 + sg * 7.5, 1, hz], [-1 + sg * 12, 1, hz + 3]], 2, 0.6, skin);
      S.ell(-1 + sg * 9, 2.5, hz - 2.5, 1.2, 1.2, 1.6, goldHi);
    }
    S.cyl(-1, 0, hz + 7, hz + 9, 3.4, 3, goldHi);
    S.chain([[-1, 0, hz + 9], [-1, -1, hz + 13], [3, -3, hz + 14]], 2.8, 0.8, hair);
    // きらめき
    const k = f % 16;
    if (k < 8) { const p = S.proj(f % 48 < 24 ? -8 : 4, 11, 13); S.spark(p[0], p[1], k < 2 || k > 5 ? 1 : 2, WHITE, goldHi[4]); }
    S.spark(OX - 28, OY - 48 + Math.round(b), f % 24 < 12 ? 1 : 2, goldHi[3], goldHi[4]);
    S.spark(OX + 27, OY - 44 - Math.round(b), f % 24 < 12 ? 2 : 1, goldHi[3], goldHi[4]);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamp_djinn_iso;
},
function(){
const gassho_house_iso = (() => {
  // 合掌造りの家　12fps・48コマ（アイソメトリック立体）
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
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 57;
  K = 0.77;
  const thatch = ramp("#c08e46", 0.5), thatchD = ramp("#966034", 0.5), thatchL = ramp("#dcae66", 0.45);
  const wood = ramp("#8c5838", 0.5), beam = ramp("#4a2e30", 0.4), snow = tones(["#8ea4d0", "#a9c4e8", "#d8e6fa", "#f2f8ff", "#ffffff"]);
  const stone = ramp("#8c8a9c"), lamp = flat("#ffc23c"), lampHi = flat("#fff29a"), lampD = flat("#e8761c");
  function build(f, S) {
    const win = (u, v, cu, cv, hw, hh, i) => {
      const du = u - cu, dv = v - cv;
      if (Math.abs(du) > hw + 1.2 || Math.abs(dv) > hh + 1.2) return null;
      if (Math.abs(du) > hw || Math.abs(dv) > hh) return beam;
      if (Math.abs(du) < 0.5 || Math.abs(dv) < 0.5) return wood;
      const fl = (f + i * 7) % 24;
      return fl < 3 ? lampD : fl > 12 ? lampHi : lamp;
    };
    // 雪の地面と石積み
    S.box(0, 0, -1, 23, 17, 1.5, snow);
    S.box(0, 0, 1.5, 19, 13, 1.5, stone, (x, y, z) => (mod(x + y, 6) < 1 ? beam : stone));
    // 一階の木壁
    S.box(0, 0, 8, 17, 12, 5, wood, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        for (const [c, i] of [[-11, 8], [11, 9]]) { const w = win(x, z, c, 8, 3.6, 2.6, i); if (w) return w; }
        if (Math.abs(x) < 3.6 && z < 11) return Math.abs(x) < 0.6 ? beam : thatchD;
        return mod(x, 4) < 1 || z > 11.6 ? beam : wood;
      }
      if (nx > 0.5) {
        for (const [c, i] of [[-6, 4], [5, 7]]) { const w = win(y, z, c, 8, 2.8, 2.6, i); if (w) return w; }
        return mod(y, 4) < 1 || z > 11.6 ? beam : wood;
      }
      return wood;
    });
    // 妻面（障子窓が段々に並ぶ）
    S.fpr(-12, 12, [[-18, 12.5], [18, 12.5], [0, 43]], wood, (x, y, z, nx, ny) => {
      if (ny < 0.5) return wood;
      for (const [cx, cz, i] of [[0, 32, 0], [-6, 24, 1], [0, 24, 2], [6, 24, 3], [-10, 17, 4], [-3.4, 17, 5], [3.4, 17, 6], [10, 17, 7]]) {
        const w = win(x, z, cx, cz, 2, 2.2, i); if (w) return w;
      }
      if (Math.abs(z - 20.6) < 0.8 || Math.abs(z - 28) < 0.8 || Math.abs(z - 13.5) < 0.8 || (Math.abs(x) < 0.7 && z > 35)) return beam;
      return wood;
    });
    // 分厚い茅葺き屋根（左右の斜面）
    for (const sg of [-1, 1]) {
      const thatching = (x, y, z, nx, ny) => {
        if (ny > 0.5) return mod(x * 2 + z, 3) < 1 ? thatchD : thatchL;
        const h = mod(Math.floor(y * 1.3) * 13 + Math.floor(z * 0.6) * 7, 11);
        if (mod(z, 6) < 1.1) return thatchD;
        return h < 2 ? thatchD : h > 8 ? thatchL : thatch;
      };
      S.fpr(-15, 15, [[sg * 23, 11], [0, 48], [0, 41], [sg * 18.5, 11]], thatch, thatching);
      // 屋根の雪
      S.fpr(-15.6, 15.6, [[sg * 11, 30.8], [0, 48.5], [0, 51], [sg * 2, 50], [sg * 13, 32]], snow);
    }
    S.chain([[0, -15, 49.5], [0, 15, 49.5]], 2.6, 2.6, snow, null, 2);
    for (const [x, y] of [[-21, 10], [21, -8], [21, 9]]) S.ell(x, y, 1.5, 4.5, 4.5, 3, snow);
    // きらめき
    [[0, 15, 51], [10, 2, 34], [-10, 15, 33], [-21, 10, 4], [21, 9, 4], [0, -14, 51]].forEach((p, i) => {
      const q = (f + i * 8) % 48;
      if (q < 9) { const s = S.proj(...p); S.spark(s[0], s[1], q < 3 || q > 5 ? 1 : 2, WHITE, snow[1]); }
    });
    // 舞う雪
    [[10, 10, 0], [68, 12, 20], [6, 30, 30], [72, 32, 8], [16, 4, 40], [63, 3, 14]].forEach(([x, y, o]) => {
      const p = (f + o) % 48;
      const yy = OY - 56 + y + p / 4, xx = OX + Math.round((x - 40) * 0.9 + Math.sin(p * Math.PI / 12));
      S.spark(xx, yy, 1, snow[1]); S.px(xx, yy, WHITE);
    });
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gassho_house_iso;
},
function(){
const mushroom_cottage_iso = (() => {
  // キノコの家　12fps・48コマ（アイソメトリック立体）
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
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 41, OY = 61;
  K = 0.82;
  const red = ramp("#de3238", 0.5), dot = ramp("#fff2da", 0.35), wall = ramp("#eadcc0", 0.45), gill = ramp("#c8ac90");
  const wood = ramp("#a0602e", 0.5), woodD = ramp("#5a3020", 0.4), brick = ramp("#b06050"), stone = ramp("#b8b6c8");
  const grass = ramp("#4caa3c", 0.5), lit = flat("#ffcf3c"), litHi = flat("#fff6a8"), knob = flat("#ffe478");
  const smoke = C("#f4f2fa"), smokeR = C("#9a96a8");
  function build(f, S) {
    const T = f * Math.PI / 24, sw = Math.sin(T * 2);
    // 壁（扉と丸窓は壁面に貼る）
    S.cyl(0, 0, 0, 27, 15.5, 13, wall, (x, y, z) => {
      const a = Math.atan2(y, x), du = (a - 1.33) * 14.5, wu = (a - 0.12) * 14.5;
      const dr = z < 12 ? Math.abs(du) : Math.hypot(du, z - 12);
      if (dr < 7.4) return dr > 6 ? woodD : Math.hypot(du - 3, z - 8) < 1.3 ? knob : mod(du + 1.5, 3.4) < 0.9 ? woodD : wood;
      const w = Math.hypot(wu, z - 12);
      if (w < 6.8) return w > 4.8 ? woodD : Math.abs(wu) < 0.6 || Math.abs(z - 12) < 0.6 ? woodD : w < (f % 24 < 12 ? 2.8 : 3.6) ? litHi : lit;
      return z < 3 ? gill : wall;
    });
    // 傘の裏のひだと傘
    S.frus(0, 0, 25, 15, 15, 0, 0, 28, 21, 21, gill, (x, y) => (mod(Math.atan2(y, x) * 14, 2) < 0.6 ? wood : gill));
    const spots = [[0.9, 0.62, 6], [2.0, 0.2, 5], [-0.2, 0.25, 5.5], [0.6, 1.45, 6], [-1.3, 0.8, 5], [2.6, 0.8, 5], [1.45, 0.12, 3.6]].map(([a, e, r]) => [22 * Math.cos(e) * Math.cos(a), 22 * Math.cos(e) * Math.sin(a), 28 + 20 * Math.sin(e), r * 0.85]);
    S.ell(0, 0, 28, 22, 22, 20, red, (x, y, z) => {
      if (z < 27.5) return null;
      for (const s of spots) if (Math.hypot(x - s[0], y - s[1], z - s[2]) < s[3]) return dot;
      return red;
    });
    // 煙突
    S.box(10, -9, 44, 3.4, 3.4, 8, brick, (x, y, z) => (mod(z, 4) < 0.9 ? woodD : brick));
    S.box(10, -9, 53, 4.4, 4.4, 1.3, stone);
    // 踏み石と草
    S.cyl(5, 20, -1, 1.2, 5, 5, stone);
    for (const [x, y, s] of [[-14, 14, 1], [20, 9, 0.9], [22, -4, 0.7], [-19, 8, 0.7]]) {
      for (const [dx, h] of [[-3, 5], [0, 9], [3, 6]]) S.chain([[x + dx, y - dx * 0.6, 0], [x + dx * 1.3 + sw, y - dx * 0.8, h * s]], 2, 0.5, grass, null, 1);
    }
    // 窓明かり
    if (f % 24 >= 8 && f % 24 < 20) { const p = S.proj(15.5, 2, 12); S.px(p[0] + 7, p[1] - 4, lit[0]); S.px(p[0] + 8, p[1], lit[0]); S.px(p[0] + 7, p[1] + 4, lit[0]); }
    // 煙
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48, p = S.proj(10, -9, 55);
      if (t < 0.92) S.puff(p[0] + Math.round(t * 8 + Math.sin(t * 7) * 1.5), p[1] - 2 - Math.round(t * 7), 1.2 + 2 * Math.sin(t * 2.6), smoke, smokeR);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mushroom_cottage_iso;
}
]);
