window.pixelBatch("4681-iso",[
function(){
const magnet_tiles_iso = (() => {
  // 磁石タイルの城　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 62, EDGE = 4;
  const R = [ramp("#e8404a", 0.45), ramp("#ff8a80", 0.4), ramp("#a81c34", 0.45)];
  const B = [ramp("#3c84ec", 0.45), ramp("#84c0ff", 0.4), ramp("#2050b0", 0.45)];
  const Y = [ramp("#ffc81c", 0.45), ramp("#ffe670", 0.35), ramp("#c88408", 0.45)];
  const mag = ramp("#e8ecf8", 0.4), door = ramp("#5a3008", 0.3);
  const H = 6.5;

  function face(c, cx, cy, cz) {
    return (x, y, z, nx, ny, nz) => {
      const u = nz > 0.5 ? x - cx : nx > 0.5 ? y - cy : x - cx;
      const v = nz > 0.5 ? y - cy : z - cz;
      const au = Math.abs(u), av = Math.abs(v);
      if ((au < 1.2 && av > H - 2) || (av < 1.2 && au > H - 2)) return mag;
      if (au > H - 1.4 || av > H - 1.4) return c[2];
      if (Math.abs(u - v + 4) < 0.9 || Math.abs(u - v + 1.5) < 0.5) return c[1];
      return c[0];
    };
  }
  function cube(S, x, y, z, c, ox, oz) {
    S.box(x + ox, y, z + oz + H, H, H, H - 0.1, c[0], face(c, x + ox, y, z + oz + H));
  }
  function roof(S, x, y, z, h, c, ox, oz) {
    S.pyr(x + ox, y, z + oz, h, H, c[0], (lx, ly, lz) => {
      const k = (lz - z - oz) / h, w = H * (1 - k);
      const du = Math.abs(lx - x - ox), dv = Math.abs(ly - y), t = Math.min(du, dv);
      if (lz - z - oz < 1.2) return c[2];
      if (w - t < 1.1) return c[2];
      if (t < 1.1 && k < 0.22) return mag;
      return k > 0.3 && k < 0.55 && t < w * 0.4 ? c[1] : c[0];
    });
  }

  function still(S) {
    cube(S, -4, -4, 0, B, 0, 0);
    cube(S, -4, 9, 0, Y, 0, 0);
    cube(S, 9, -4, 0, B, 0, 0);
    S.box(9, 2.6, 4, 2.6, 0.4, 4, door);
  }

  function move(f, a, S) {
    const pieces = [
      [0, -4, 9, 13, R], [1, 9, -4, 13, R], [0, -4, -4, 13, B],
      [2, -4, 9, 26, Y], [2, 9, -4, 26, Y], [0, -4, -4, 26, R], [2, -4, -4, 39, B]
    ];
    pieces.forEach(([k, x, y, z, c], i) => {
      let oz = 0, ox = 0, snap = false;
      if (f >= 20) {
        const off = 20 + (6 - i), on = 29 + i * 2.5;
        if (f >= off && f < on - 3) return;
        if (f >= on - 3 && f < on) { oz = (on - f) * 1.6; ox = -(on - f) * 0.3; }
        else if (f >= on && f < on + 2) snap = true;
      }
      if (k === 2) roof(S, x, y, z, i === 6 ? 13 : 11, c, ox, oz);
      else cube(S, x, y, z, c, ox, oz);
      if (snap) S.spark(x + 6, y + 6, z + 3, 2, "#fff09a");
    });
    if (f < 20) {
      if (f % 10 < 6) S.spark(-16, 10, f >= 10 ? 34 : 42, 2, "#ffe466");
      if ((f + 5) % 10 < 6) S.spark(12, -18, f >= 10 ? 32 : 38, 2, "#80c0ff");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnet_tiles_iso;
},
function(){
const tarai_bune_iso = (() => {
  // たらい舟　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 51, EDGE = 6;
  const sea = ramp("#3096d4", 0.5), deep = ramp("#1c6cac", 0.5), foam = ramp("#e8fbff", 0.2);
  const wood = ramp("#c07a30"), seam = ramp("#7c441e"), inner = ramp("#8a4c24"), bed = ramp("#a8662c"), hoop = ramp("#f0c850", 0.5);
  const blue = ramp("#3454a0"), white = ramp("#e8eefc", 0.35), skin = ramp("#ffd4b0", 0.35), red = ramp("#d02432"), black = flat("#251728"), blush = ramp("#ff9a8a", 0.3);

  function still(S) {}

  function move(f, a, S) {
    const rock = 1.6 * Math.sin(a), bob = Math.sin(a * 2);
    const cx = rock * 0.7, cy = -rock * 0.7, cz = Math.round(bob);
    S.cyl(0, 0, -4, 0, 24, 24.5, sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return deep;
      const r = Math.hypot(x - cx, y - cy), t = Math.atan2(y, x);
      for (let k = 0; k < 2; k++) {
        const p = (f / 24 + k * 0.5) % 1;
        if (Math.abs(r - 19 - p * 4.5) < 0.6 && Math.sin(t * 5 + k) > -0.3) return foam;
      }
      return r > 21 ? deep : sea;
    });
    // 桶（胴は板目と竹のたが、口の中は一段低く見せる）
    const Rt = 19;
    S.cyl(cx, cy, 0, 13 + cz, 15.5, Rt, wood, (x, y, z, nx, ny, nz) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (nz > 0.5) {
        if (r > Rt - 2.2) return hoop;
        const qx = dx - 7, qy = dy - 7;
        if (Math.hypot(qx, qy) < Rt - 2.5) return Math.abs((qx - qy + 60) % 6 - 3) < 0.6 ? inner : bed;
        return ((Math.atan2(dy, dx) * 4.6 + 40) % 1) < 0.14 ? seam : inner;
      }
      if (Math.abs(z - 3.5) < 1.1 || Math.abs(z - cz - 10) < 1.1) return hoop;
      return ((Math.atan2(dy, dx) * 4.6 + 0.35 * Math.sin(a) + 40) % 1) < 0.14 ? seam : wood;
    });
    // 漕ぎ手（左手前を向いて座る）
    const lean = 1.2 * Math.sin(a * 2 - 0.5);
    const x = cx - 3 + lean * 0.7, y = cy - 2 - lean * 0.7, z = 13 + cz;
    S.cyl(x, y, z - 1, z + 11, 7, 4.4, blue, (lx, ly, lz) => {
      if (lz < z + 3) return red;
      const d = (lx - x) - (ly - y) * 0.5;
      return ly - y > 1 && Math.abs(Math.abs(d) - (lz - z - 4) * 0.45) < 0.8 ? white : blue;
    });
    const hz = z + 17;
    S.ball(x, y, hz, 7.2, skin, (lx, ly, lz) => {
      const dx = lx - x, dy = ly - y, dz = lz - hz;
      if (dz > 3.2 || dx * 0.42 + dy * 0.9 < -1.5) return dz > 1 ? white : ramp0;
      const s = dx * 0.9 - dy * 0.42;
      if (Math.abs(Math.abs(s) - 2.7) < 0.9 && dz > -1.6 && dz < 1.3) return black;
      if (Math.abs(Math.abs(s) - 4.4) < 1 && dz > -3.2 && dz < -1.4) return blush;
      if (Math.abs(s) < 1 && dz > -4.2 && dz < -3) return red;
      return skin;
    });
    S.ell(x, y, hz + 6, 6, 6, 3.2, white, (lx, ly, lz) => (Math.abs(lz - hz - 5) < 0.7 ? blue : white));
    S.spark(x + 2.4, y + 7.4, hz + 0.6, 0, "#ffffff");
    // 櫂
    const sw = Math.sin(a * 2);
    const tip = [cx + 22 + sw * 2, cy + 6 - sw * 6, 0 + Math.cos(a * 2)];
    const hand = [x + 8, y + 3, z + 10];
    S.chain([[x + 4, y + 1, z + 9], hand], 2.3, 1.9, blue);
    S.chain([[x + 3, y + 1, z + 12], tip], 1.3, 1.3, seam, null, 1);
    S.ball(hand[0], hand[1], hand[2], 2.4, skin);
    S.ell(tip[0], tip[1], tip[2] + 2, 2.4, 3.4, 4, wood);
    for (let i = 0; i < 5; i++) S.dot(tip[0] - 3 + i * 1.6, tip[1] + 2 - i, 2 + Math.abs(Math.sin(a * 2 + i)) * 3, "#ffffff");
  }
  const ramp0 = ramp("#3a2420", 0.4);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarai_bune_iso;
},
function(){
const cave_dwelling_rock_iso = (() => {
  // 奇岩の洞窟住居　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 59, EDGE = 6;
  const rock = ramp("#e0c8a8", 0.5), band = ramp("#c4a488", 0.5), cap = ramp("#8a6050"), ground = ramp("#c4a070"), frameC = ramp("#6c4448"), grass = ramp("#6c9c40");
  const glow = [flat("#ffd04a"), flat("#ff9c32"), flat("#ffe890")], door = ramp("#8a4a28"), gold = flat("#ffcb3d");
  const bird = ramp("#dce4f4", 0.45), wing = ramp("#9ca4c4", 0.45);

  // ang: 窓の向き、wins: [向き, 高さ, 幅, 丈, 番号]
  function cone(S, f, cx, cy, h, r0, r1, wins) {
    S.cyl(cx, cy, 0, h, r0, r1, rock, (x, y, z) => {
      const t = Math.atan2(y - cy, x - cx), r = r0 + (r1 - r0) * z / h;
      for (const [ang, wz, w, wh, i] of wins) {
        const u = (t - ang) * r, v = z - wz;
        const arch = v > wh ? wh + w - Math.abs(u) * 1.0 - v : 1;
        if (Math.abs(u) < w + 1 && v > -wh - 1 && v < wh + w + 1) {
          if (Math.abs(u) < w && v > -wh && v < wh + 1.5 && arch > 0) {
            if (i < 0) return Math.abs(u - 1) < 0.8 && Math.abs(v) < 0.8 ? gold : door;
            const l = (f + i * 11) % N;
            return Math.abs(u) < 0.5 ? frameC : glow[l < 30 ? 0 : l < 36 ? 1 : 2];
          }
          if (Math.abs(u) < w + 1 && v < wh + 2.4 && v > -wh - 1) return frameC;
        }
      }
      return (z + 1.6 * Math.sin(t * 5) + 90) % 9 < 1.6 ? band : rock;
    });
  }

  function still(S) {
    S.cyl(0, 0, -3, 0, 22, 23, ground);
    for (const [x, y] of [[-4, 20], [18, 8], [19, -6], [-18, 9], [8, 18]]) {
      S.ball(x, y, 1, 1.8, grass);
      S.ball(x + 1.5, y - 1.5, 0.5, 1.4, grass);
    }
  }

  function move(f, a, S) {
    cone(S, f, 9, -13, 30, 9.5, 3.5, [[1.15, 14, 2, 2, 3]]);
    S.cyl(9, -13, 29, 38, 6.2, 0.4, cap);
    cone(S, f, -3, -1, 40, 15, 5, [[0.95, 29, 2.6, 2.4, 0], [1.6, 17, 2.1, 2, 1], [0.15, 18, 2.1, 2, 2], [0.85, 5, 3.4, 4.5, -1]]);
    S.cyl(-3, -1, 39, 50, 8.6, 0.4, cap);
    cone(S, f, -7, 14, 22, 8.5, 3, [[1.0, 9, 1.8, 2, 4]]);
    S.cyl(-7, 14, 21, 29, 5.4, 0.3, cap);
    const fly = (u, z, up) => {
      const x = u / 2 + 8, y = -u / 2 + 8;
      S.ell(x, y, z, 2.8, 2.8, 2, bird);
      S.ball(x + 2.6, y - 1, z + 1.8, 1.6, bird);
      S.chain([[x, y, z + 1], [x - 2, y + 2, z + (up ? 6 : -4)]], 1.6, 0.6, wing);
      S.dot(x + 4.5, y - 1.5, z + 1.5, "#ff9c32");
      S.dot(x + 3, y, z + 2.5, "#251728");
    };
    fly(Math.round(-23 + 3 * Math.sin(a)), Math.round(40 - 3 * Math.cos(a)), f % 12 < 6);
    fly(Math.round(20 - 3 * Math.sin(a)), Math.round(48 - 2 * Math.sin(a * 2)), (f + 6) % 12 < 6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cave_dwelling_rock_iso;
},
function(){
const dragon_blood_tree_iso = (() => {
  // 竜血樹　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 66, EDGE = 6;
  const bark = ramp("#a08470"), crease = ramp("#705848"), soil = ramp("#c89858"), leaf = ramp("#2c7c40"), leafHi = ramp("#68b84c"), leafLo = ramp("#1a5438");
  leaf[4] = leaf[3]; leafHi[4] = leafHi[3];
  const sap = ramp("#d81c30", 0.4), sapHi = flat("#ff9a8a");
  const hubs = [];
  for (let i = 0; i < 7; i++) {
    const t = i * TAU / 7 + 0.5;
    hubs.push([Math.cos(t) * 9, Math.sin(t) * 9, t]);
  }

  function still(S) {
    S.cyl(0, 0, -3, 0, 15, 16, soil);
    S.cyl(0, 0, 0, 22, 7.5, 4.8, bark, (x, y, z) => {
      const t = Math.atan2(y, x);
      if (z > 7 && z < 15 && Math.hypot((t - 0.95) * 6, (z - 11) * 0.55) < 2) return sap;
      return ((t * 3.2 + Math.sin(z * 0.35) * 0.5 + 40) % 1) < 0.16 ? crease : bark;
    });
    for (let i = 0; i < 5; i++) {
      const t = i * TAU / 5 + 0.2;
      S.chain([[Math.cos(t) * 5, Math.sin(t) * 5, 4], [Math.cos(t) * 10, Math.sin(t) * 10, 0]], 2.6, 1.4, bark);
    }
  }

  function move(f, a, S) {
    const sw = Math.round(Math.sin(a));
    for (const [hx, hy, t] of hubs) {
      S.chain([[0, 0, 19], [hx, hy, 30]], 3, 2.1, bark);
      for (const d of [-0.42, 0.42]) S.chain([[hx, hy, 30], [Math.cos(t + d) * 17 + sw * 0.5, Math.sin(t + d) * 17 - sw * 0.5, 41]], 1.8, 1.1, bark);
    }
    const cx = sw * 0.7, cy = -sw * 0.7;
    S.ell(cx, cy, 39.5, 22.5, 22.5, 11, leaf, (x, y, z) => {
      const t = Math.atan2(y - cy, x - cx);
      if (z < 40.5 + 1.8 * Math.abs(Math.sin(t * 9))) return null;
      if (z < 43) return leafLo;
      // 葉の房（互い違いに並ぶ山形の明るい葉）
      const q = x - cx + y - cy + 60, row = Math.floor(q / 7), pv = q % 7 - 3.5;
      const across = x - cx - y + cy + (row % 2) * 4 + 64, pu = across % 8 - 4;
      const pick = (row * 7 + Math.floor(across / 8) * 11 + Math.floor(across / 8) * row) % 5;
      if (pick === 0) return leaf;
      if (pick === 1) return pv > -1 && Math.abs(pu) < 3 ? leafLo : leaf;
      if (pv < 1.5 && Math.abs(Math.abs(pu) - (pv + 3.5) * 0.7) < 1) return leafHi;
      return pv > 1.5 && Math.abs(pu) < 2.5 ? leafLo : leaf;
    });
    // 傷から落ちる樹液と地面の血だまり
    const p = f % 24, wx = 4.2, wy = 5.6;
    if (p < 8) S.chain([[wx, wy, 9], [wx + 0.3, wy + 0.3, 9 - p * 0.4]], 1.1, 1.3, sap);
    else if (p < 20) {
      const z = 8 - (p - 8) * (p - 8) / 18;
      S.ball(wx + 0.5, wy + 0.5, z, 1.5, sap);
      S.dot(wx + 0.5, wy + 0.5, z + 2, "#ff9a8a");
    }
    S.ell(5.5, 7, 0.2, p >= 18 ? 4.2 : 3, p >= 18 ? 4.2 : 3, 0.7, sap);
    S.dot(4, 8, 1.4, "#ff9a8a");
    if (p >= 19 && p < 23) { S.dot(3, 14, 3, "#f04040"); S.dot(12, 6, 3, "#f04040"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragon_blood_tree_iso;
},
function(){
const electric_eel_iso = (() => {
  // デンキウナギ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 56, EDGE = 9;
  const body = ramp("#4c6c5c"), orange = ramp("#f08c28", 0.45), fin = ramp("#3c6464"), white = flat("#ffffff"), black = flat("#14101c"), spot = ramp("#94ac88", 0.4);

  function still(S) {}

  function move(f, a, S) {
    const at = u => [16 - 34 * u, (7 + 6 * u) * Math.sin(u * TAU * 1.15 - a + 0.5), 14 + 3 * Math.sin(u * TAU * 1.15 - a + 2)];
    const rad = u => (u < 0.55 ? 6.6 - u * 2 : Math.max(1.3, 5.5 - (u - 0.55) * 10));
    for (let i = 1; i <= 38; i++) {
      const u = i / 38, p = at(u), r = rad(u);
      S.ell(p[0], p[1], p[2] - r * 0.85, 1.8, 1.8, r * 0.45 + 0.6 + 0.6 * Math.sin(i * 0.9 - a * 3), fin);
      S.ball(p[0], p[1], p[2], r, body, (x, y, z) => {
        if (u < 0.34 && z - p[2] < -r * 0.05) return orange;
        return u > 0.2 && z - p[2] > r * 0.55 && i % 5 === 0 ? spot : body;
      });
    }
    const h = at(0);
    S.ell(h[0] + 2, h[1], h[2], 7.4, 6.4, 6, body, (x, y, z) => (z - h[2] < -0.5 ? orange : body));
    S.ell(h[0] + 8, h[1], h[2] - 3.2, 3.4, 4, 1.7, body);
    for (const [ex, ey] of [[h[0] + 3.5, h[1] + 6.2], [h[0] + 9, h[1] - 1.5]]) {
      S.ball(ex, ey, h[2] + 2.6, 2.2, white);
      S.ball(ex + 0.7, ey + 1, h[2] + 2.6, 1.3, black);
      S.dot(ex + 1.6, ey + 1.6, h[2] + 4, "#ffffff");
    }
    S.path([[h[0] + 3, h[1] + 7, h[2] - 2.4], [h[0] + 9, h[1] + 3, h[2] - 3], [h[0] + 11, h[1] - 1, h[2] - 2]], "#14101c", 4);
    // 体のまわりの火花
    const step = Math.floor(f / 3);
    for (let k = 0; k < 5; k++) {
      const u = ((k * 0.21 + step * 0.13) % 1) * 0.86 + 0.07, p = at(u), r = rad(u);
      const s = (k + step) % 2 ? -1 : 1, z = p[2] + s * (r + 1.5);
      const pts = [[p[0], p[1], z], [p[0] + 2.5, p[1] - 1.5, z + s * 2.5], [p[0] - 0.5, p[1] + 1, z + s * 4.5], [p[0] + 2.5, p[1] - 1, z + s * 8]];
      S.path(pts, "#ffe440", 6);
      S.path(pts.map(q => [q[0] + 0.5, q[1] - 0.5, q[2]]), "#ffb020", 5.5);
      S.dot(pts[1][0], pts[1][1], pts[1][2], "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_eel_iso;
},
function(){
const wiener_schnitzel_iso = (() => {
  // ウィーン風カツレツ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 51, EDGE = 3;
  const plate = ramp("#dce4f4", 0.4), gold = ramp("#e8a030"), crisp = ramp("#c87820"), crumb = ramp("#ffd468", 0.45);
  const rind = ramp("#ffd818", 0.4), pith = ramp("#fffbd0", 0.3), flesh = ramp("#ffe850", 0.35), herb = ramp("#4ca448"), blue = ramp("#7c94c8");

  function still(S) {
    S.cyl(0, 0, -3, 0, 18, 23.5, plate);
    S.cyl(0, 0, 0, 1, 24, 24, plate, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.5 && r > 19.5 && r < 21 ? blue : plate;
    });
  }

  function lemonFace(cx, cy, r, z0) {
    return (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return rind;
      const d = Math.hypot(x - cx, y - cy), t = Math.atan2(y - cy, x - cx);
      if (d > r - 1.1) return rind;
      if (d > r - 2.3 || d < 0.9 || Math.abs(((t * 6 / TAU + 6.3) % 1) - 0.5) > 0.4) return pith;
      return flesh;
    };
  }

  function move(f, a, S) {
    const w = Math.floor(f / 6) % 2;
    const breading = (x, y, z) => {
      const k = Math.sin(x * 0.62 + y * 0.3) * Math.sin(y * 0.8 - x * 0.2 + w * 0.6);
      return k > 0.42 ? crumb : k < -0.45 ? crisp : gold;
    };
    [[-12, 5, 14, 11, 0], [2, -2, 17, 13, 1], [14, -8, 11.5, 10, 2], [-3, 9, 12, 9, 3]].forEach(([x, y, rx, ry, i]) => {
      const wob = 0.5 * Math.sin(a * 2 + i * 1.8);
      S.ell(x, y, 2.6 + wob * 0.5, rx + wob, ry - wob * 0.5, 3 + wob * 0.5, gold, breading);
    });
    S.cyl(-8, 5, 5, 7.6, 7.5, 7.5, rind, lemonFace(-8, 5, 7.5));
    for (const [x, y] of [[6, 6], [11, 1], [-2, -7]]) {
      S.ell(x, y, 6, 2, 1.3, 0.8, herb);
      S.ball(x + 1.5, y - 1.5, 6.4, 1, herb);
    }
    // しぼる半切りレモン
    const sq = f % 24 < 8 ? 1 : 0;
    const n = [0.45, 0.8, -0.35], l = Math.hypot(n[0], n[1], n[2]);
    const c = [5, -14, 27 - sq];
    S.at(aim(n[0], n[1], n[2]), c);
    S.ell(c[0], c[1], c[2], 9 + sq * 0.6, 9 + sq * 0.6, 10 - sq, rind, (x, y, z) => (z > c[2] ? null : rind));
    S.cyl(c[0], c[1], c[2] - 1, c[2] + 0.4, 9 + sq * 0.6, 9 + sq * 0.6, rind, lemonFace(c[0], c[1], 9 + sq * 0.6));
    S.at();
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 4 + n[0] / l * 5, y = -13 + n[1] / l * 6, z = 21 - p * p * 14;
      S.ball(x, y, z, 1.3, flesh);
      S.dot(x, y, z + 2, "#ffffff");
    }
    if (f % 16 < 7) S.spark(18, -15, 12, 2, "#ffe084");
    if ((f + 8) % 16 < 7) S.spark(-18, 12, 14, 2, "#ffe084");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wiener_schnitzel_iso;
},
function(){
const juggler_street_iso = (() => {
  // 大道芸のジャグラー　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 84, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 65, EDGE = 5;
  const skin = ramp("#ffd0a8", 0.4), shirt = ramp("#e8ecf8", 0.4), red = ramp("#e8343c", 0.45), yel = ramp("#ffc830", 0.45);
  const pants = ramp("#3c4894"), shoe = ramp("#8c4a30"), hat = ramp("#248060"), belt = ramp("#6c3020"), black = flat("#251728"), blush = ramp("#ff8d8a", 0.3), pave = ramp("#9ca4c4", 0.45);
  const clubC = [ramp("#e8343c"), ramp("#3c84ec"), ramp("#40bc50")], clubH = ramp("#f4f7ff", 0.35);
  // s：画面の横方向、d：手前方向
  const at = (s, d, z) => [s * 0.707 + d * 0.707, -s * 0.707 + d * 0.707, z];

  function still(S) {
    S.cyl(0, 0, -3, 0, 16, 17, pave, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x / 7) + Math.floor(y / 7)) & 1) ? shirt : pave));
    for (const s of [-1, 1]) {
      S.chain([at(s * 3.5, 0, 14), at(s * 6, 0, 3)], 3.4, 2.8, pants);
      const p = at(s * 7, 1.6, 2);
      S.ell(p[0], p[1], p[2], 4.2, 4.2, 2.4, shoe);
    }
  }

  function move(f, a, S) {
    const bob = Math.sin(a * 3) * 0.8;
    S.cyl(0, 0, 13, 28 + bob, 7.2, 8.4, shirt, (x, y, z) => {
      if (z < 16) return Math.abs(x - y) < 2 && x + y > 0 ? yel : belt;
      const s = (x - y) * 0.707, d = (x + y) * 0.707;
      if (d > 0 && Math.abs(s) < Math.max(0, z - 20) * 0.45 + 0.8) return shirt;
      return ((Math.floor(Math.atan2(y, x) * 4.2 + 40)) & 1) ? red : yel;
    });
    S.ell(0, 0, 28 + bob, 8, 8, 3, shirt, (x, y, z) => (x + y > 6 ? shirt : red));
    const hz = 36 + bob;
    S.ball(0, 0, hz, 8.4, skin, (x, y, z) => {
      const s = (x - y) * 0.707, d = (x + y) * 0.707, dz = z - hz;
      if (d < -1.5 && dz > -4) return belt;
      if (d > 3) {
        if (Math.abs(Math.abs(s) - 3) < 0.9 && dz > -1.2 && dz < 2) return black;
        if (Math.abs(Math.abs(s) - 5.2) < 1 && dz > -3.4 && dz < -1.4) return blush;
        if (Math.abs(s) < 2.2 && dz > -4.6 && dz < -3.4) return red;
      }
      return skin;
    });
    const nose = at(0, 8.6, hz - 1);
    S.ball(nose[0], nose[1], nose[2], 1.4, blush);
    S.cyl(0, 0, hz + 5, hz + 6.6, 10, 10, hat);
    S.cyl(0, 0, hz + 6.6, hz + 14, 6.6, 5.6, hat, (x, y, z) => (z < hz + 9 ? yel : hat));
    for (const s of [-1, 1]) {
      const hy = 22 + 2.5 * Math.sin(a * 3 + (s > 0 ? Math.PI : 0));
      S.chain([at(s * 8, 0, 26 + bob), at(s * 14, 1, 20), at(s * 18, 3, hy)], 2.9, 2.1, shirt);
      const h = at(s * 19, 4, hy);
      S.ball(h[0], h[1], h[2], 3, skin);
    }
    clubC.forEach((c, i) => {
      const t = (f / N + i / 3 + 0.08) % 1;
      const back = t >= 0.75, u = back ? (t - 0.75) * 4 : t / 0.75;
      const s = back ? 19 - 38 * u : -19 + 38 * u;
      const z = back ? 18 - 6 * Math.sin(u * Math.PI) : 22 + 33 * Math.sin(u * Math.PI);
      const d = back ? -12 : 7;
      const r = t * TAU * 3 - 0.8, ds = Math.cos(r), dz = -Math.sin(r);
      const P = k => at(s + ds * k, d, z + dz * k);
      S.chain([P(-6), P(-1)], 1.1, 1.3, clubH);
      S.chain([P(-1), P(5.5)], 2.1, 3, c, null, 1.2);
      const m = P(2.2), e = P(-6.4);
      S.ball(m[0], m[1], m[2], 2.8, clubH);
      S.ball(e[0], e[1], e[2], 1.7, c);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return juggler_street_iso;
},
function(){
const moon_phase_model_iso = (() => {
  // 月の満ち欠け模型　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 56, EDGE = 5;
  const wood = ramp("#a9562a"), brass = ramp("#e8a828"), disc = ramp("#3448a0"), ring = ramp("#8c9cd8"), moon = ramp("#f4e8bc", 0.35), night = ramp("#3c3858", 0.45), lamp = ramp("#ffd84c", 0.25);

  function still(S) {
    S.cyl(0, 0, -5, -2, 17, 17, wood);
    S.cyl(0, 0, -2, 1, 14, 12, wood);
    S.cyl(0, 0, 1, 14, 3, 2.4, brass);
    S.cyl(0, 0, 14, 17, 19, 19, disc, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return z > 15.8 ? brass : disc;
      return r > 17.3 || Math.abs(r - 11.5) < 0.6 ? ring : disc;
    });
    S.cyl(0, 0, 17, 22, 4.4, 2.6, brass);
  }

  function move(f, a, S) {
    const glow = Math.floor(f / 4) % 2;
    S.ball(0, 0, 27.5, 6.6, lamp);
    S.dot(-2, 3, 32, "#ffffff", 0, 0);
    S.dot(-2, 3, 32, "#ffffff", 1, 0);
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + 0.39;
      for (let r = 9; r < 11 + glow; r++) S.dot(Math.cos(t) * r * 0.72, -Math.cos(t) * r * 0.72, 27.5 + Math.sin(t) * r, "#ffcb3d");
    }
    for (let i = 0; i < 8; i++) {
      const t = a + i * TAU / 8 + Math.PI / 4;
      const x = Math.cos(t) * 21, y = Math.sin(t) * 21, z = 23;
      S.chain([[Math.cos(t) * 5, Math.sin(t) * 5, 17.5], [x * 0.92, y * 0.92, 17.5], [x, y, 19]], 0.9, 0.9, brass);
      S.cyl(x, y, 16, 20, 1.6, 1.1, brass);
      // 中央の灯りを向く半分だけが明るい
      S.ball(x, y, z, 4.6, moon, (lx, ly) => ((lx - x) * Math.cos(t) + (ly - y) * Math.sin(t) < 0.2 ? moon : night));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moon_phase_model_iso;
},
function(){
const blood_collection_tubes_iso = (() => {
  // 採血管スタンド　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 59, EDGE = 4;
  const stand = ramp("#dce4f4", 0.45), blue = ramp("#3c8cf4"), glass = ramp("#c4e4f8", 0.4), blood = ramp("#b01c34", 0.45), label = ramp("#fffdf4", 0.3), ink2 = ramp("#4c5878"), hole = ramp("#68749c", 0.4);
  const caps = [ramp("#c8289c", 0.45), ramp("#20b060", 0.45), ramp("#2c6ce0", 0.45), ramp("#c8289c", 0.45)];
  const xs = [-15, -5, 5, 15];

  function still(S) {
    S.box(0, 0, 2, 22, 7.5, 2, stand);
    for (const x of [-21, 21]) S.box(x, 0, 11, 1.5, 7.5, 7, stand);
  }

  function tube(S, x, z, c, ang, slosh) {
    S.at(Ry(ang), [x, 0, z + 18]);
    const level = z + 16 + slosh * 2;
    S.cyl(x, 0, z + 6, z + 31, 3.5, 3.5, glass, (lx, ly, lz) => {
      if (lz > z + 20.5 && lz < z + 27 && ly > 0.5) return (Math.abs(lz - z - 22.5) < 0.6 || Math.abs(lz - z - 25) < 0.6) && lx - x < 1.5 ? ink2 : label;
      if (lx - x < -1.4 && lx - x > -2.6) return label;
      return lz < level ? blood : glass;
    });
    S.ell(x, 0, z + 6, 3.5, 3.5, 2.6, blood);
    S.cyl(x, 0, z + 30, z + 37, 4.4, 4.4, c);
    S.cyl(x, 0, z + 37, z + 38, 3.2, 3.2, c);
    S.at();
  }

  function move(f, a, S) {
    let lift = 0, ang = 0;
    if (f >= 6 && f < 14) lift = (f - 6) / 8;
    else if (f >= 14 && f < 38) { lift = 1; ang = 0.55 * Math.sin((f - 14) / 24 * TAU * 2); }
    else if (f >= 38 && f < 46) lift = 1 - (f - 38) / 8;
    [0, 2, 3].forEach(i => tube(S, xs[i], 0, caps[i], 0, 0));
    tube(S, xs[1], lift * 12, caps[1], ang, Math.sin(a * 6) * lift);
    // 穴のあいた中段の板と前の帯
    S.box(0, 0, 14, 20, 7.5, 1.6, stand, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) for (const h of xs) if (Math.hypot(x - h, y) < 5) return hole;
      return ny > 0.5 ? blue : stand;
    });
    if (f >= 16 && f < 36 && f % 8 < 5) { S.spark(-16, 6, 48, 2, "#98f4b4"); S.spark(8, -6, 52, 1, "#98f4b4"); }
    else if (f % 24 < 8) S.spark(20, -12, 30, 2, "#a0d4ff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blood_collection_tubes_iso;
},
function(){
const cochlea_inner_ear_iso = (() => {
  // 内耳のうずまき管　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、当たった面の向きで上面・左面・右面の明暗を描き分ける。
  // +X＝右手前、+Y＝左手前、+Z＝上。動かない部品は最初の1回だけ描いて使い回す。
  const size = 82, N = 48, TAU = Math.PI * 2, OX = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int16Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int16Array(len);
  let baked = false, prims = [], over = [], M = null, T = null, ids = 0, stillIds = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.52, D = [40, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const inks = {};
  function ink(h) { return inks[h] || (inks[h] = pack(rgb(h))); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function aim(x, y, z) { // 部品の+Z軸を指定の向きへ倒す回転
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = 1 / (1 + z + 1e-6);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(x, y, z) {
    const l = (-0.25 * x + 0.5 * y + 0.8 * z) / 0.973;
    return l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  function world(x, y, z) {
    if (!M) return [x, y, z];
    return [M[0] * x + M[1] * y + M[2] * z + T[0], M[3] * x + M[4] * y + M[5] * z + T[1], M[6] * x + M[7] * y + M[8] * z + T[2]];
  }
  function add(p, lo, hi) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world(i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]);
      const u = OX + w[0] - w[1], v = OY + (w[0] + w[1]) * 0.5 - w[2];
      if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v;
    }
    p.M = M; p.T = T; p.id = ++ids; p.b = [a, b, c, d];
    prims.push(p);
  }
  function planes(list, lo, hi, mat, pat) { add({ k: 0, pl: list, mat, pat }, lo, hi); }

  const S = {
    at(m, pivot, move) { // pivot を中心に回して move だけずらす。引数なしで解除
      if (!m) { M = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      M = m;
      T = [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]));
    },
    box(x, y, z, hx, hy, hz, mat, pat) {
      planes([1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z],
        [x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], mat, pat);
    },
    prism(axis, a0, a1, pts, mat, pat) { // 凸多角形を axis 方向に押し出す（0:x軸 1:y軸 2:z軸）
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2, list = [], lo = [0, 0, 0], hi = [0, 0, 0];
      let mu = 0, mv = 0;
      for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b);
        if (l < 1e-6) continue;
        a /= l; b /= l;
        if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
        const pl = [0, 0, 0, a * p[0] + b * p[1]];
        pl[i] = a; pl[j] = b;
        list.push(...pl);
      }
      const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
      top[axis] = 1; bot[axis] = -1;
      list.push(...top, ...bot);
      lo[axis] = a0; hi[axis] = a1;
      lo[i] = Math.min(...pts.map(p => p[0])); hi[i] = Math.max(...pts.map(p => p[0]));
      lo[j] = Math.min(...pts.map(p => p[1])); hi[j] = Math.max(...pts.map(p => p[1]));
      planes(list, lo, hi, mat, pat);
    },
    pyr(x, y, z, h, r, mat, pat) { // 四角すい
      const l = Math.hypot(h, r), a = h / l, b = r / l, d = a * r + b * z;
      planes([a, 0, b, d + a * x, -a, 0, b, d - a * x, 0, a, b, d + a * y, 0, -a, b, d - a * y, 0, 0, -1, -z],
        [x - r, y - r, z], [x + r, y + r, z + h], mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [x - r, y - r, z0], [x + r, y + r, z1]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = r * 1.415;
        b[0] = OX + x - y - w; b[2] = OX + x - y + w;
        b[1] = OY + (x + y) * 0.5 - z1 - r1 * 0.71; b[3] = OY + (x + y) * 0.5 - z0 + r0 * 0.71;
      }
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [x - rx, y - ry, z - rz], [x + rx, y + ry, z + rz]);
      if (!M) {
        const b = prims[prims.length - 1].b, w = Math.hypot(rx, ry), h = Math.hypot(rx / 2, ry / 2, rz);
        const u = OX + x - y, v = OY + (x + y) * 0.5 - z;
        b[0] = u - w; b[2] = u + w; b[1] = v - h; b[3] = v + h;
      }
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点の列に沿って球を並べる（腕・枝・ひも）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
      }
    },
    sheet(x0, x1, z0, z1, wave, mat, pat) { // y＝wave(x,z) の波打つ布
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
        const y = wave(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * j / 8);
        lo = Math.min(lo, y); hi = Math.max(hi, y);
      }
      add({ k: 4, q: [x0, x1, z0, z1], wave, mat, pat }, [x0, lo - 1, z0], [x1, hi + 1, z1]);
    },
    solid(fn, lo, hi, mat, pat) { // fn(x,y,z)<=0 が中身の自由な立体（回転は水平のみ）
      add({ k: 5, fn, z0: lo[2], z1: hi[2], mat, pat }, lo, hi);
    },
    line(a, b, color, bias) { // 奥行きを考えた1ドットの線
      prims.push({ k: 3, a: world(a[0], a[1], a[2]), b: world(b[0], b[1], b[2]), c: ink(color), bias: bias === undefined ? 1.5 : bias, id: ++ids });
    },
    path(pts, color, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], color, bias); },
    dot(x, y, z, color, du, dv) { // 手前に重ねる粒
      const w = world(x, y, z);
      over.push(Math.floor(OX + w[0] - w[1]) + (du || 0), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]) + (dv || 0), ink(color));
    },
    spark(x, y, z, r, color) {
      S.dot(x, y, z, "#ffffff");
      for (let k = 1; k <= r; k++) { S.dot(x, y, z, color, k, 0); S.dot(x, y, z, color, -k, 0); S.dot(x, y, z, color, 0, k); S.dot(x, y, z, color, 0, -k); }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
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
      if (Math.abs(A) < 1e-9 || (D < 0 && A > 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const flare = A < 0; // 視線より急に広がる皿型は、解の外側が中身になる
      if (flare ? D < 0 || zb >= sb || zb <= sa : sb >= zb && zb >= Math.max(sa, za)) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (flare ? sa < za : sb >= zb || sb < Math.max(sa, za)) return false;
        s = flare ? sa : sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 4) {
      const q = p.q, w = p.wave;
      for (let i = 0; i < 5; i++) s = w(X0 + s, s) - Y0;
      const x = X0 + s;
      if (x < q[0] || x > q[1] || s < q[2] || s > q[3] || Math.abs(Y0 + s - w(x, s)) > 0.7) return false;
      const a = w(x + 0.5, s) - w(x - 0.5, s), b = w(x, s + 0.5) - w(x, s - 0.5), l = Math.hypot(a, 1, b);
      hnx = -a / l; hny = 1 / l; hnz = -b / l;
    } else {
      const f = p.fn, top = (p.z1 - oz) / dz, bot = (p.z0 - oz) / dz;
      let found = false;
      for (s = top; s >= bot; s -= 0.8) if (f(ox + s * dx, oy + s * dy, oz + s * dz) <= 0) { found = true; break; }
      if (!found) return false;
      if (s === top) { hnx = 0; hny = 0; hnz = 1; }
      else {
        let lo = s, hi = s + 0.8;
        for (let i = 0; i < 3; i++) { const md = (lo + hi) / 2; if (f(ox + md * dx, oy + md * dy, oz + md * dz) <= 0) lo = md; else hi = md; }
        s = lo;
        const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
        const a = f(x + 0.3, y, z) - f(x - 0.3, y, z), b = f(x, y + 0.3, z) - f(x, y - 0.3, z), c = f(x, y, z + 0.3) - f(x, y, z - 0.3);
        const l = Math.hypot(a, b, c) || 1;
        hnx = a / l; hny = b / l; hnz = c / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function stroke(p) {
    const a = p.a, b = p.b;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - b[1] - a[0] + a[1]), Math.abs((b[0] + b[1] - a[0] - a[1]) / 2 - b[2] + a[2]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const u = Math.floor(OX + x - y), v = Math.floor(OY + (x + y) * 0.5 - z);
      if (u < 2 || v < 2 || u > size - 3 || v > size - 3) continue;
      const j = v * size + u, d = x + y + z + p.bias;
      if (d <= dep[j]) continue;
      col[j] = p.c; lin[j] = p.c; dep[j] = d; oid[j] = p.id;
    }
  }

  function paint() {
    for (const p of prims) {
      if (p.k === 3) { stroke(p); continue; }
      const b = p.b, m = p.M;
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[2]));
      const ya = Math.max(2, Math.floor(b[1])), yb = Math.min(size - 3, Math.ceil(b[3]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          if (m) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  function compose() {
    for (let i = 0; i < len; i++) {
      const c = col[i];
      if (c) {
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : c;
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (let k = 0; k < over.length; k += 3) {
      const x = over[k], y = over[k + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = over[k + 2];
    }
  }

  const OY = 63, EDGE = 5;
  const pink = ramp("#e47c94", 0.5), pale = ramp("#f89cac", 0.45), deepP = ramp("#c45c7c", 0.45);
  const sp = u => {
    const r = 16 - 14 * u, t = Math.PI * 0.95 + u * TAU * 2.35;
    return [8 + r * Math.cos(t), u * 9, 17 - r * Math.sin(t)];
  };
  const wid = u => 5.8 * (1 - u * 0.6);

  function ringOf(S, fn) {
    for (let i = 0; i < 40; i++) {
      const p = fn(i / 40 * TAU);
      S.ball(p[0], p[1], p[2], 2.3, pink);
    }
  }

  function still(S) {
    ringOf(S, t => [-13 + 8 * Math.cos(t), 0, 36 + 10 * Math.sin(t)]);
    ringOf(S, t => [-14 + 9.5 * Math.cos(t), -1 + 9.5 * Math.sin(t), 26]);
    ringOf(S, t => [-4, -4 + 9 * Math.cos(t), 33 + 8.5 * Math.sin(t)]);
    S.ball(-8, 0, 22, 8, pink);
    S.chain([[-8, 0, 20], [-8, 0, 8], [sp(0)[0], 0, sp(0)[2]]], 5.6, 5.8, pink);
    S.ell(8, -3, 17, 18, 5, 18, deepP);
    for (let i = 0; i <= 120; i++) {
      const u = i / 120, p = sp(u);
      S.ball(p[0], p[1], p[2], wid(u), u * 2.35 % 1 < 0.5 ? pink : pale);
    }
    // 渦の溝
    const g = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120, r = 16 - 14 * u - wid(u) * 0.85, t = Math.PI * 0.95 + u * TAU * 2.35;
      if (r > 0.4) g.push([8 + r * Math.cos(t), u * 9 + wid(u) * 0.55, 17 - r * Math.sin(t)]);
    }
    S.path(g, "#7c2448", 2.5);
  }

  function move(f, a, S) {
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      for (let j = 3; j >= 0; j--) {
        const q = u - j * 0.022;
        if (q < 0) continue;
        const p = sp(q), o = wid(q) * 0.66, c = [p[0] + o, p[1] + o, p[2] + o];
        if (j) S.ball(c[0], c[1], c[2], 1.4, flat(j === 1 ? "#ffe466" : "#ffb45c"));
        else { S.ball(c[0], c[1], c[2], 2.3, flat("#fff6c0")); S.spark(c[0], c[1], c[2], 3, "#fff09a"); }
      }
    }
    // 入ってくる音の波
    for (let k = 0; k < 3; k++) {
      const on = Math.floor(f / 4) % 3 === k, u = -30 + k * 4, x = u / 2 + 6, y = -u / 2 + 6;
      const pts = [[x, y, 18], [x + 1.5, y - 1.5, 14], [x + 1.5, y - 1.5, 9], [x, y, 5]];
      S.path(pts, on ? "#3fa8ff" : "#7890c0", 4);
      S.path(pts.map(p => [p[0] + 0.5, p[1] - 0.5, p[2]]), on ? "#a0e0ff" : "#90a8d0", 4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (!baked) {
      prims = []; ids = 0; M = null;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      paint();
      bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
      stillIds = ids; baked = true;
    }
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    prims = []; over = []; ids = stillIds; M = null;
    move(f, f * TAU / N, S);
    paint();
    compose();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cochlea_inner_ear_iso;
}
]);
