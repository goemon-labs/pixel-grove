window.pixelBatch("4691-iso",[
function(){
const go_kart_ride_iso = (() => {
  // 遊園地ゴーカート　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 58, EDGE = 5;
  const red = ramp("#e83438", 0.5), white = ramp("#f4f7ff", 0.35), blue = ramp("#3064d4"), tire = ramp("#34304c", 0.55), hub = ramp("#bcc8e0", 0.45);
  const seat = ramp("#4c4870"), helmet = ramp("#ffc81c"), skin = ramp("#ffd0a8", 0.4), pole = ramp("#d8e0f0"), road = ramp("#8890b0", 0.4), lamp = ramp("#ffe466", 0.3), black = flat("#251728");
  const stripes = [ramp("#2c68dc", 0.4), ramp("#f4f7ff", 0.35), ramp("#e83438", 0.4)];

  function still(S) {
    S.ell(0, 0, -1, 27, 17, 1, road);
  }

  function move(f, a, S) {
    const sh = f % 4 < 2 ? 0 : 1;
    // 旗
    S.chain([[-17, 6, 10 + sh], [-19, 6, 42 + sh]], 0.9, 0.9, pole);
    S.ball(-19, 6, 43 + sh, 1.6, helmet);
    S.sheet(-19, -1, 29 + sh, 41 + sh, x => 6 + 2.4 * Math.sin((x + 19) * 0.55 - a * 4) * Math.min(1, (x + 19) / 6), stripes[0], (x, y, z) => stripes[z > 37 + sh ? 0 : z > 33 + sh ? 1 : 2]);
    const wheel = (x, y, r) => {
      const s = y > 0 ? 1 : -1;
      S.at(aim(0, 1, 0), [x, y, r]);
      S.cyl(x, y, r - 3.2, r + 3.2, r, r, tire, (lx, ly, lz, nx, ny, nz) => {
        if (Math.abs(nz) < 0.5) return tire;
        const d = Math.hypot(lx - x, ly - y);
        if (d < 1.3) return red;
        if (d > r * 0.52) return tire;
        const t = Math.atan2(ly - y, lx - x) - f / N * TAU * 8;
        return Math.cos(t * 3) > 0.6 ? seat : hub;
      });
      S.at();
    };
    wheel(-13, -11, 8.5);
    wheel(14, -10, 7);
    const z = sh;
    // 車体
    S.prism(1, -8, 8, [[-21, 4 + z], [23, 4 + z], [23, 8 + z], [13, 13 + z], [-21, 13 + z]], red, (x, y, lz, nx, ny, nz) => {
      if (ny > 0.5 && lz > 6 + z && lz < 9 + z && x > -5 && x < 11) return white;
      if (nz > 0.5 && x > 8 && Math.abs(y) < 2) return white;
      return red;
    });
    S.ball(21.5, 0, 8 + z, 2.4, white);
    S.box(22.5, 5, 7 + z, 1, 1.6, 1.4, lamp);
    S.box(-21, 0, 8 + z, 2, 6, 2.6, hub);
    // 座席・運転手・ハンドル
    S.box(-11, 0, 20 + z, 2.4, 6, 8, seat);
    S.cyl(-5, 0, 12 + z, 23 + z, 6, 4.6, blue);
    for (const s of [-1, 1]) {
      S.chain([[-4, s * 5, 21 + z], [3, s * 5, 18 + z], [8, s * 3, 20 + z]], 2.2, 1.9, blue);
      S.ball(8.5, s * 3, 20 + z, 2.2, helmet);
    }
    S.chain([[12, 0, 12 + z], [9, 0, 19 + z]], 1.2, 1.2, hub);
    for (let i = 0; i < 16; i++) {
      const t = i / 16 * TAU;
      S.ball(9 - 1.2 * Math.sin(t), Math.cos(t) * 4.6, 20 + z + Math.sin(t) * 3.6, 1.1, tire);
    }
    const hz = 29 + z;
    S.ball(-4, 0, hz, 7.4, helmet, (x, y, lz) => {
      const dx = x + 4, dz = lz - hz;
      if (dx * 0.8 + y * 0.45 > 3 && dz < 2.5) {
        if (Math.abs(y - dx * 0.4 + 0.8) < 2.8 && Math.abs(Math.abs(y - dx * 0.4 + 0.8) - 1.9) < 0.9 && dz > -1.6 && dz < 1.6) return black;
        return skin;
      }
      return Math.abs(y) < 1.3 && dz > 1 ? red : helmet;
    });
    wheel(-13, 11.5, 8.5);
    wheel(14, 10.5, 7);
    // 排気
    for (let k = 0; k < 3; k++) {
      const p = (f / 16 + k / 3) % 1;
      S.ball(-24 - p * 2, 3 - p * 3, 8 + p * 16, 1.4 + p * 1.8, p < 0.6 ? white : hub);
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
return go_kart_ride_iso;
},
function(){
const bidet_toilet_seat_iso = (() => {
  // 温水洗浄便座　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 63, EDGE = 5;
  const porc = ramp("#e4eaf8", 0.42), shadeP = ramp("#c4cce4", 0.42), water = ramp("#62b8f0", 0.4), mat = ramp("#8890b0", 0.4);
  const warm = flat("#ffb45c"), warm2 = flat("#ffe4a0"), panel = ramp("#eef2fc", 0.42), screen = ramp("#34304c", 0.4);
  const btns = [ramp("#3c8cf4"), ramp("#ff9c32"), ramp("#e83438")], leds = [flat("#98f4b4"), flat("#34cc74")];

  function still(S) {
    S.ell(-1, 1, -1, 24, 17, 1, mat);
    S.box(-16, -2, 16, 5.5, 13, 16, porc);
    S.box(-16, -2, 33, 6.5, 14, 1.4, porc);
    S.ball(-16, 4, 35.5, 1.8, btns[0]);
    S.cyl(2, -2, 0, 9, 8.5, 6.5, shadeP);
    S.cyl(3, -2, 7, 19, 8, 14.5, porc);
  }

  function move(f, a, S) {
    let o = 1;
    if (f >= 30 && f < 36) o = 1 - (f - 30) / 6;
    else if (f >= 36 && f < 40) o = 0;
    else if (f >= 40) o = (f - 40) / 8;
    // 便座（内側に水面。ふたが開くと縁の下が温かく光る）
    S.cyl(3, -2, 19, 21.6, 15, 15, porc, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return porc;
      const d = Math.hypot(x - 3, y + 2);
      if (d > 10) return porc;
      if (o > 0.6 && d > 8.2) return (Math.floor(Math.atan2(y + 2, x - 3) * 5 + f / 3) & 1) ? warm : warm2;
      return Math.hypot(x - 1, y + 4) < 6.5 ? water : shadeP;
    });
    // ふた
    const t = -o * 1.75, c = [-10 + Math.cos(t) * 11.6, -2, 23 - Math.sin(t) * 11.6];
    S.at(Ry(t), c);
    S.cyl(c[0], c[1], c[2] - 1.3, c[2] + 1.3, 11.4, 11.4, porc, (x, y, z, nx, ny, nz) =>
      nz < -0.5 && Math.hypot(x - c[0], y - c[1]) < 8.4 ? shadeP : porc);
    S.at();
    if (o >= 1) {
      // 水の弧
      for (let i = 0; i <= 36; i++) {
        const u = i / 36, x = -4 + 14 * u, y = -3 + 2 * u, z = 22 + 52 * u * (1 - u) * 0.95;
        const b = (i + 96 - f * 2) % 8;
        S.dot(x, y, z, b < 3 ? "#ffffff" : "#62c4ff");
        S.dot(x, y, z, "#2c90e0", 0, 1);
      }
      for (let k = 0; k < 4; k++) S.dot(10 + k * 1.6, -1 - k, 22 + (f + k * 3) % 6, "#a0e0ff");
    }
    if (o > 0.6) {
      for (let k = 0; k < 4; k++) {
        const p = (f / 24 + k / 4) % 1;
        const x = 14 - k * 3, y = -12 + k * 1.5, z = 23 + p * 10;
        S.dot(x, y, z, p < 0.5 ? "#ffb45c" : "#ffd890");
        S.dot(x, y, z, p < 0.5 ? "#ffd890" : "#ffe4a0", 0, -1);
      }
    }
    // 操作盤
    S.box(-2, 13.5, 16, 3, 3, 2, shadeP);
    S.box(3, 17.5, 17.5, 11, 4, 3, panel);
    S.box(-3, 17.5, 20.8, 3.4, 2.6, 0.5, screen);
    S.box(-3, 17.5, 21.4, 2, 1.4, 0.4, leds[f % 12 < 6 ? 0 : 1]);
    for (let i = 0; i < 3; i++) S.cyl(3 + i * 4.2, 17.5, 20.5, 22, 1.5, 1.5, btns[i]);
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
return bidet_toilet_seat_iso;
},
function(){
const soy_milk_iso = (() => {
  // できたて豆乳　12fps・48コマ（2:1アイソメ立体）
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
  const milk = ramp("#f4e2b8", 0.35), skinM = ramp("#dcbc88", 0.35), glass = ramp("#bcdcf0", 0.35), capC = ramp("#3064d4"), label = ramp("#4cae5c"), cream = ramp("#fff4d8", 0.35);
  const bowl = ramp("#e4eaf8", 0.45), line = ramp("#3c84ec"), pod = ramp("#60b844"), bean = ramp("#f0c85c", 0.45), board = ramp("#a86c38");
  const bx = -9, by = 7, cx = 8, cy = -8;

  function still(S) {
    S.prism(2, -4, -1, [[-20, -6], [-6, -21], [14, -21], [22, -12], [22, 8], [10, 20], [-12, 20], [-20, 12]], board);
    // ガラス瓶
    S.cyl(bx, by, -1, 27, 9, 9, milk, (x, y, z) => {
      const s = (x - bx) - (y - by), d = (x - bx) + (y - by);
      if (d > 0 && s < -7.5 && s > -10) return cream;
      if (z > 24) return glass;
      if (z > 7 && z < 17) {
        if (d > 0 && Math.hypot(s * 0.8, z - 12) < 3.2) return Math.abs(s - (z - 12)) < 0.8 ? skinM : cream;
        return label;
      }
      return milk;
    });
    S.ell(bx, by, 27, 9, 9, 5.5, glass, (x, y, z) => (z < 29 ? milk : glass));
    S.cyl(bx, by, 29, 37, 4.2, 4.2, glass, (x, y, z) => (z < 33 ? milk : glass));
    S.cyl(bx, by, 37, 42, 5, 5, capC, (x, y, z, nx, ny, nz) => (nz < 0.5 && Math.floor(Math.atan2(y - by, x - bx) * 5 + 40) % 2 ? line : capC));
    S.line([bx - 3, by + 9, 3], [bx - 3, by + 9, 24], "#ffffff", 3);
    // 椀の高台と胴
    S.cyl(cx, cy, -1, 1, 7, 7, bowl);
    S.cyl(cx, cy, 1, 11, 8, 12.5, bowl, (x, y, z) => (z > 6 && z < 8.2 ? line : bowl));
    // さや豆と丸い豆
    for (const pts of [[[6, 12, 0], [12, 10, 0], [18, 5, 0]], [[-1, 17, 0], [6, 17, 0], [13, 14, 0]]]) {
      S.chain(pts, 1.8, 1.8, pod);
      for (let i = 0; i < 3; i++) S.ball(pts[i][0], pts[i][1], 0.8, 3, pod);
    }
    for (const [x, y] of [[18, 12], [15, 17], [21, 0], [-6, 18]]) {
      S.ball(x, y, 1, 2.3, bean);
      S.line([x - 0.5, y + 0.5, 3.6], [x + 0.5, y - 0.5, 3.6], "#fff8d0", 3);
    }
  }

  function move(f, a, S) {
    // 表面の膜
    S.cyl(cx, cy, 11, 13, 13, 13, bowl, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return bowl;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > 10.8) return bowl;
      const w = (dx + dy) * 0.9 + 1.4 * Math.sin((dx - dy) * 0.45 + a * 2);
      if (d < 8.5 && (w + 40) % 6 < 1.3) return skinM;
      return d < 8.5 && (w + 40) % 6 < 2.6 ? cream : milk;
    });
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 15; j++) {
        const u = 8 + k * 7 + Math.round(2 * Math.sin(j * 0.5 - a * 2 + k * 2));
        const x = u / 2 + 1, y = -u / 2 + 1, z = 16 + j + (k % 2) * 2;
        if ((j + 48 - f + k * 5) % 16 < 10) { S.dot(x, y, z, "#ffffff"); S.dot(x, y, z, "#b4c4e0", 1, 0); }
      }
    }
    if (f % 24 < 9) S.spark(-15, 2, 42, 2, "#fff09a");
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
return soy_milk_iso;
},
function(){
const tapestry_wall_iso = (() => {
  // 織りのタペストリー　12fps・48コマ（2:1アイソメ立体）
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
  const wood = ramp("#a9562a"), gold = ramp("#ffcb3d"), red = flat("#b81830"), redL = flat("#d8303c"), redD = flat("#8c0c28"), back = flat("#5c1428");
  const navy = flat("#2c448c"), navyD = flat("#1c2450"), border = flat("#ffcb3d"), borderD = flat("#cf8d1e"), cream = flat("#fff0cc"), leafA = flat("#348c38"), leafB = flat("#a0dc5c"), leafC = flat("#1c5c2c"), eye = flat("#251728");
  const tass = ramp("#d02432", 0.45);
  const deer = [
    "c.c........", "c.c.c......", ".ccc.......", "..cc.......", ".cccc......",
    "cKcc.......", ".cccc......", "...ccc.....", "...cccccccc", "...ccccccccc",
    "...cccccccc.", "....cc...cc.", "....c.c..c.c", "....c.c..c.c", "...cc....cc."
  ];

  function weave(u, v) {
    if (u < 3 || u > 40 || v < 3 || v > 35) return (u + v) % 4 < 2 ? navy : navyD;
    if (u === 3 || u === 40 || v === 3 || v === 35) return border;
    if (u < 7 || u > 36 || v < 7 || v > 31) return (u + v) % 6 < 3 && (u - v + 60) % 6 < 3 ? cream : navy;
    const tu = u - 29, tv = v - 17;
    if (tu * tu / 46 + tv * tv / 80 <= 1) return (u * 3 + v * 5) % 7 < 2 ? leafB : (tu + tv > 2 ? leafC : leafA);
    if (tu >= -1 && tu <= 1 && v > 23 && v < 31) return border;
    if (v >= 30) return u % 4 < 2 ? border : borderD;
    const r = deer[v - 14];
    if (r && u >= 9 && r[u - 9] === "c") return cream;
    if (r && u >= 9 && r[u - 9] === "K") return eye;
    return (u + v) % 2 && v % 6 === 0 ? redL : red;
  }

  function still(S) {
    S.path([[-21, 0, 48], [0, 0, 58], [21, 0, 48]], "#8a5412", 2);
    S.ball(0, 0, 58, 2, gold);
  }

  function move(f, a, S) {
    const top = 46, bot = 8;
    const wave = (x, z) => {
      const v = (top - z) / (top - bot);
      return 3 * Math.sin((top - z) * 0.2 - a + x * 0.06) * v;
    };
    S.sheet(-20, 20, bot, top, (x, z) => wave(x, z) - 1.8, back);
    S.sheet(-20, 20, bot, top, wave, red, (x, y, z) => {
      const u = Math.max(0, Math.min(43, Math.floor((x + 20) / 40 * 44))), v = Math.max(0, Math.min(38, Math.floor(top - z + 0.5)));
      let c = weave(u, v);
      const s = Math.cos((top - z) * 0.2 - a + x * 0.06) * v / 38;
      if (c === red && s > 0.55) c = redL;
      if (c === red && s < -0.45) c = redD;
      return c;
    });
    // 房
    for (let i = 0; i < 8; i++) {
      const x = -17.5 + i * 5, y = wave(x, bot), sw = 1.6 * Math.sin(a * 2 - i * 0.7);
      S.line([x, y, bot], [x + sw * 0.5, y, bot - 2.5], "#cf8d1e", 2);
      S.ball(x + sw * 0.5, y, bot - 3, 1.5, gold);
      S.cyl(x + sw, y, bot - 9, bot - 3.6, 2.1, 0.8, tass);
    }
    // 棒
    S.at(Ry(Math.PI / 2), [0, 0, 47]);
    S.cyl(0, 0, 25, 69, 2.2, 2.2, wood);
    S.at();
    for (const x of [-23, 23]) S.ball(x, 0, 47, 3.4, gold);
    for (const x of [-16, -5, 6, 17]) S.box(x, 0, 45.5, 1.5, 2.8, 4, tass);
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
return tapestry_wall_iso;
},
function(){
const hockey_goalie_mask_iso = (() => {
  // アイスホッケー守護者の面　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 71, EDGE = 6;
  const shell = ramp("#dce4f4", 0.45), blue = ramp("#2c68dc", 0.45), bolt = ramp("#14308c", 0.35), strap = ramp("#54628c"), dark = flat("#1c1830");
  const wire = ramp("#aab4d0", 0.55), puckC = ramp("#3c3858", 0.55), white = flat("#ffffff"), iris = flat("#2c90e0"), pupil = flat("#100c1c"), brow = flat("#8c5c4c"), skin = flat("#ffd0a8");
  const YAW = Rz(-0.5);
  // 青い稲妻（正面から見た形）
  const zig = [
    [[3, 22], [12, 20], [9, 14], [16, 14], [5, 4], [8, 11], [2, 11]],
    [[20, 1], [16, -8], [19, -9], [9, -21], [12, -12], [9, -11], [16, 0]]
  ];
  function inside(p, x, z) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
    }
    return hit;
  }

  function still(S) {}

  function move(f, a, S) {
    const k = f >= 16 && f < 22 ? -1.2 : 0, zc = 27;
    const c = [-5 + k * 0.5, 0 + k, zc];
    const blink = f >= 40 && f < 42;
    S.at(YAW, c);
    const half = z => 18.5 + Math.min(0, z - zc + 5) * 0.68;
    const cut = (x, z) => Math.abs(x - c[0]) > half(z);
    S.ell(c[0], c[1] - 3.5, zc, 18, 11, 26, strap, (x, y, z) => (cut(x, z) ? null : strap));
    S.ell(c[0], c[1], zc, 18, 11.5, 26, shell, (x, y, z) => {
      const u = x - c[0], v = z - zc, au = Math.abs(u);
      if (cut(x, z)) return null;
      if (y - c[1] < -1 || au > half(z) - 1.3) return strap;
      if (u * u / 169 + (v + 2) * (v + 2) / 156 <= 1) {
        for (const s of [-5.6, 5.6]) {
          const du = u - s, dv = v - 1;
          if (blink && Math.abs(du) < 2.4 && Math.abs(dv) < 0.6) return skin;
          if (!blink && Math.abs(du) < 2.3 && Math.abs(dv) < 2.3) return Math.abs(du) < 1.2 && dv < 1.2 ? (Math.abs(du) < 0.6 && dv < 0.3 ? pupil : iris) : white;
          if (Math.abs(du) < 2.8 && Math.abs(v - 5 - du * (s < 0 ? -0.3 : 0.3)) < 0.7) return brow;
        }
        return dark;
      }
      for (const p of zig) if (inside(p, au, v)) return blue;
      for (const [bu, bv] of [[15, 12], [6, -20]]) if (Math.hypot(au - bu, v - bv) < 1.6) return bolt;
      return shell;
    });
    // 耳当てとのど当て
    for (const s of [-18, 18]) S.ell(c[0] + s, c[1] - 1, zc - 1, 2.6, 4, 6, blue, (x, y, z) => (Math.abs(z - zc + 1) < 1.5 ? wire : blue));
    S.prism(1, c[1] + 3, c[1] + 6, [[c[0] - 9, 7], [c[0] + 9, 7], [c[0] + 4, -2], [c[0] - 4, -2]], blue, (x, y, z) => (Math.abs(z - 3) < 0.8 ? shell : blue));
    // 金属の格子
    const face = (u, v) => [c[0] + u, c[1] + 11 * Math.sqrt(Math.max(0, 1 - u * u / 324 - v * v / 676)) + 2.2, zc + v];
    const bar = pts => S.chain(pts, 0.9, 0.9, wire, null, 0.9);
    for (const u of [-9, 0, 9]) bar([face(u, 9), face(u, 2), face(u * 0.95, -7), face(u * 0.85, -15)]);
    for (const [v, w] of [[-10, 11], [-2, 13]]) bar([face(-w, v), face(-w / 2, v), face(0, v), face(w / 2, v), face(w, v)]);
    const rim = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20 * TAU;
      rim.push(face(13.4 * Math.cos(t), -2 + 12.8 * Math.sin(t)));
    }
    S.chain(rim, 1.2, 1.2, wire, null, 1);
    S.at();
    // 飛んでくる円盤と火花（s：画面の横、z：高さ）
    let s, z;
    if (f < 16) { s = 29 - f * 0.6; z = 52 - f * 1.5; }
    else { const u = (f - 16) / 32; s = 19.4 + 9 * Math.sin(u * Math.PI); z = 28 - 24 * Math.sin(u * Math.PI) + 24 * u; }
    const x = s / 2 + 6, y = -s / 2 + 8;
    S.at(aim(0.4, 0.5, 0.75), [x, y, z]);
    S.cyl(x, y, z - 1.7, z + 1.7, 5.6, 5.6, puckC);
    S.at();
    if (f < 16) for (let j = 0; j < 6; j++) S.dot(x + 1.5 + j * 0.7, y - 1.5 - j * 0.7, z + 5 + j * 1.6, j % 2 ? "#a0d4ff" : "#3c8cf4");
    if (f >= 16 && f < 22) {
      const r = 3 + (f - 16) * 1.3;
      S.spark(15, -3, 29, 4, "#ffc020");
      for (let j = 0; j < 8; j++) {
        const t = j * TAU / 8 + 0.4;
        S.dot(15, -3, 29, "#ffb020", Math.round(r * Math.cos(t)), Math.round(r * Math.sin(t)));
        S.dot(15, -3, 29, "#ff7a20", Math.round((r + 1.5) * Math.cos(t)), Math.round((r + 1.5) * Math.sin(t)));
      }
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
return hockey_goalie_mask_iso;
},
function(){
const gashadokuro_iso = (() => {
  // がしゃどくろ　12fps・48コマ（2:1アイソメ立体）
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
  const bone = ramp("#e4dccc", 0.55), tooth = ramp("#fffcf0", 0.35), seam = flat("#6c6488"), dark = flat("#1c1030");
  const fire = [flat("#3c8cf4"), flat("#62d4ff"), flat("#c0f8ff")];
  // s：画面の横方向、d：手前方向
  const P = (s, d, z) => [(s + 1) * 0.89 + d * 0.45, -(s + 1) * 0.45 + d * 0.89, z];
  const YAW = Rz(-0.47);

  function still(S) {
    for (let z = 1; z < 24; z += 4.4) S.ell(...P(0, -3, z), 3.4, 3.4, 2.2, bone);
    for (let i = 0; i < 3; i++) {
      const z = 17 - i * 6, w = 14 - i * 2;
      for (const s of [-1, 1]) {
        S.chain([P(s * 2, -5, z + 2), P(s * w * 0.8, -3, z + 1), P(s * w, 3, z - 1), P(s * w * 0.6, 8, z - 3), P(s * 2.5, 8, z - 3)], 1.6, 1.3, bone);
      }
    }
  }

  function move(f, a, S) {
    const lean = 1.5 * Math.sin(a), chat = f % 24 < 12 ? (f % 4 < 2 ? 4 : 1) : 2;
    const reach = 1.5 + 1.5 * Math.sin(a * 2);
    for (const s of [-1, 1]) {
      const hand = P(s * 18.5, 8 + reach * 0.6, 14 + lean);
      S.chain([P(s * 8, -2, 21), P(s * 20.5, -1, 27 + lean)], 2.4, 2, bone);
      S.ball(...P(s * 20.5, -1, 27 + lean), 3, bone);
      S.chain([P(s * 20.5, -1, 27 + lean), hand], 2, 1.8, bone);
      S.ell(...hand, 3.8, 3.8, 3, bone);
      for (let k = 0; k < 4; k++) {
        const e = k - 1.5;
        S.chain([P(s * 18.5 + e * 2.2, 11 + reach, 13 + lean), P(s * 18.5 + e * 2.8, 12.5 + reach, 9 + lean), P(s * 18.5 + e * 2.7, 13 + reach * 1.2, 5 + lean - reach * 0.5)], 1.2, 0.8, bone);
      }
    }
    const c = P(0, 3, 40 + lean), fl = Math.floor(f / 3) % 2;
    S.at(YAW, c);
    // 下あご
    const jz = c[2] - 14 - chat;
    S.ell(c[0], c[1] + 5, jz, 11, 9, 4.4, bone, (x, y, z) => {
      if (y > c[1] + 8 && z > jz + 0.8) return ((x - c[0] + 41) % 3.4) < 0.8 ? seam : tooth;
      return z > jz + 3.2 ? dark : bone;
    });
    S.ell(c[0], c[1] + 2, c[2] - 11, 9, 8, 4, dark);
    // 頭蓋
    S.ell(c[0], c[1] + 3.5, c[2] - 8, 11, 10, 5.4, bone, (x, y, z) => {
      if (z < c[2] - 9.4 && y > c[1] + 8) return ((x - c[0] + 41) % 3.4) < 0.8 ? seam : tooth;
      return z < c[2] - 12 ? null : bone;
    });
    S.ell(c[0], c[1], c[2] + 1, 16, 14, 13, bone, (x, y, z) => {
      const u = x - c[0], v = z - c[2], front = y - c[1] > 4;
      if (front) {
        for (const s of [-7, 7]) {
          const d = (u - s) * (u - s) / 30 + (v + 1) * (v + 1) / 27;
          if (d < 1) {
            const e = Math.hypot(u - s * 0.92, v + 1.6);
            return e < 1.1 ? fire[2] : e < 2.4 + fl * 0.4 ? fire[1] : dark;
          }
          if (d < 1.35) return seam;
        }
        if (v < -4.5 && v > -8.5 && Math.abs(u) < (-v - 3.6) * 0.6) return dark;
      }
      if (v > 7 && Math.abs(u - 2 - Math.abs(((v + 20) % 5) - 2.5) + 1) < 0.6) return seam;
      return bone;
    });
    S.at();
    // 鬼火
    [[-20, -6, 38.5], [20, -8, 41], [-20.5, 2, 24], [22, 0, 23]].forEach(([s, d, z0], i) => {
      const z = z0 + 2 * Math.sin(a * 2 + i * 1.6), w = Math.sin(a * 4 + i);
      const p = P(s, d, z), tip = P(s + w * 1.5, d, z + 9);
      S.ball(...p, 3.2, fire[0]);
      S.chain([P(s, d, z + 2), tip], 2.6, 0.6, fire[1], null, 1);
      S.ball(p[0] + 1.6, p[1] + 1.6, p[2] + 1, 2, fire[2]);
      S.dot(p[0] + 3, p[1] + 3, p[2] + 2, "#ffffff");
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
return gashadokuro_iso;
},
function(){
const monpe_iso = (() => {
  // もんぺ　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 64, EDGE = 6;
  const cloth = ramp("#34488c", 0.5), band = ramp("#283870", 0.5), white = ramp("#e8eefc", 0.35), faint = ramp("#98a8d8", 0.35), red = ramp("#e83438", 0.5), dark = ramp("#1c244c", 0.4);
  const YAW = Rz(-0.42);

  function still(S) {}

  function move(f, a, S) {
    const puff = Math.sin(a * 2), sw = 1.4 * Math.sin(a);
    S.at(YAW, [0, 0, 0]);
    const kasuri = (u, z, plain) => {
      const row = Math.floor((z + 3) / 7.5), pu = ((u + (row % 2) * 4 + 80) % 8) - 4, pz = ((z + 3) % 7.5) - 3.75;
      if (Math.abs(pu) < 0.8 && Math.abs(pz) < 2.2 || Math.abs(pz) < 0.8 && Math.abs(pu) < 2.2) return Math.abs(pu) < 0.8 && Math.abs(pz) < 0.8 && row % 2 ? faint : white;
      return plain;
    };
    for (const s of [-1, 1]) {
      const cx = s * 9.5 + sw * 0.6;
      S.ell(cx, 0, 23, 8.8 + puff * 0.8, 8.2 + puff * 0.6, 18, cloth, (x, y, z) => {
        if (z < 8) return null;
        return z < 13 && ((x - cx + 40) % 4) < 0.9 ? band : kasuri(x - cx, z, cloth);
      });
      // 裾口
      S.cyl(s * 10 + sw, 0, 1, 8.5, 4.8, 5.6, band, (x, y, z) => (Math.floor(Math.atan2(y, x - s * 10 - sw) * 5 + 40) % 2 && z < 7 ? dark : band));
    }
    const hip = (x, y, z) => {
      const rx = 17.5 - (z - 30) * 0.22, u = x / rx, v = y / 9;
      return u * u + v * v - 1;
    };
    S.solid(hip, [-18, -9, 30], [18, 9, 45], cloth, (x, y, z) => {
      if (z < 39) return Math.abs(x) < 0.6 && z < 36 && y > 0 ? dark : kasuri(x, z, cloth);
      return ((x + 40) % 5) < 0.9 ? dark : cloth;
    });
    S.cyl(0, 0, 45, 45.5, 8, 8, dark);
    const belt = (x, y, z) => {
      const u = x / 15.6, v = y / 9.4;
      return u * u + v * v - 1;
    };
    S.solid(belt, [-16, -10, 41], [16, 10, 47], band, (x, y, z, nx, ny, nz) => {
      if (nz > 0.7) return x * x / 150 + y * y / 40 < 1 ? dark : band;
      return Math.abs(z - 44) < 0.6 && ((x + 40) % 4) < 2.5 ? white : band;
    });
    // 結んだ紐
    const t = 1.6 * Math.sin(a * 2 - 1);
    S.chain([[-1, 10, 43], [-4 + t, 12, 34], [-6 + t * 1.5, 12, 27]], 1.3, 1.6, red);
    S.chain([[1, 10, 43], [4 + t, 12, 35], [5 + t * 1.5, 12, 29]], 1.3, 1.6, red);
    for (const s of [-1, 1]) {
      S.ell(s * 5, 10.5, 45, 4.4, 1.8, 3, red, (x, y, z) => (Math.hypot(x - s * 5.4, (z - 45) * 1.5) < 1.6 ? dark : red));
    }
    S.ball(0, 11.5, 44, 2.7, red);
    S.at();
    if (f % 24 < 9) S.spark(-18, 16, 28, 2, "#a0b0e0");
    if ((f + 12) % 24 < 9) S.spark(15, -16, 40, 2, "#a0b0e0");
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
return monpe_iso;
},
function(){
const harpy_eagle_iso = (() => {
  // オウギワシ　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 68, EDGE = 5;
  const darkF = ramp("#3c3850", 0.55), midF = ramp("#58546c", 0.5), pale = ramp("#dcdce6", 0.45), greyF = ramp("#a8a8bc", 0.45), crest = ramp("#8c88a4", 0.5);
  const yel = ramp("#ffc820"), beak = ramp("#34304c", 0.45), wood = ramp("#8a4c24"), leafC = ramp("#3c9444"), eye = flat("#8c4410"), pupil = flat("#14101c"), white = flat("#ffffff");
  const YAW = Rz(-0.3);

  function still(S) {
    S.at(YAW, [0, 0, 0]);
    S.chain([[-21, 0, 5], [0, 0, 6], [21, 0, 5]], 3, 2.6, wood);
    S.chain([[16, 0, 6], [22, -3, 10]], 1.5, 1, wood);
    S.ell(23, -3, 11, 3.6, 3.6, 2, leafC);
    S.ell(-22, 2, 8, 3.6, 3.6, 2, leafC);
    for (const s of [-1, 1]) {
      S.chain([[s * 6, 1, 16], [s * 6.5, 2, 10]], 2.8, 2.5, yel);
      for (const d of [-3.2, 0, 3.2]) {
        S.chain([[s * 6.5, 2, 10], [s * 6.5 + d, 5, 8.5]], 1.6, 1.4, yel);
        S.chain([[s * 6.5 + d, 5.6, 8], [s * 6.5 + d, 5.8, 5.4]], 1, 0.6, beak);
      }
    }
    S.at();
  }

  function move(f, a, S) {
    const flap = Math.sin(a * 2);
    S.at(YAW, [0, 0, 0]);
    // 尾
    S.prism(1, -6.5, -4, [[-6, 21], [6, 21], [8.5, 1], [-8.5, 1]], darkF, (x, y, z) => (Math.abs(z - 7) < 1.2 || Math.abs(z - 13) < 1 ? greyF : darkF));
    // 翼（肩を中心にした扇形。外縁は羽先のぎざぎざ、面には羽の筋）
    for (const s of [-1, 1]) {
      const mid = 0.1 + flap * 0.5;
      S.prism(1, -5, -2.4, [[s * 6, 6], [s * 28, 6], [s * 28, 54], [s * 6, 54]], darkF, (x, y, z) => {
        const u = x * s - 6, v = z - 29, r = Math.hypot(u, v), d = Math.atan2(v, u) - mid;
        const k = ((d * 4.6 + 20) % 1);
        if (Math.abs(d) > 0.78 || r > 17 + d * 2 + 5 * Math.sin(k * Math.PI)) return null;
        if (r < 10 + Math.sin(d * 14)) return d > -0.1 ? crest : midF;
        return k < 0.16 ? beak : k < 0.6 ? midF : darkF;
      });
    }
    S.ell(0, 0, 25, 11.5, 9, 13, pale, (x, y, z) => {
      if (z > 27 + x * x * 0.035) return darkF;
      if (z < 25 && ((Math.floor(x / 5 + 20) + Math.floor(z / 4)) & 1) && ((x + 40) % 5) < 1.8 && ((z + 40) % 4) < 1.6) return greyF;
      return pale;
    });
    // 冠羽
    const open = 0.75 + 0.25 * Math.sin(a * 2 + 1);
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) * 0.38 * open, l = 14.5 - Math.abs(i - 3) * 0.3 + (Math.abs(i - 3) === 2 ? 1.5 : 0);
      S.chain([[Math.sin(t) * 6, 0, 41 + Math.cos(t) * 6], [Math.sin(t) * l, -1.5, 41 + Math.cos(t) * l]], 2.2, 1, i % 2 ? darkF : crest);
    }
    const blink = f >= 36 && f < 39;
    S.ell(0, 2, 40, 9.6, 8.4, 8.6, greyF, (x, y, z) => {
      const u = x, v = z - 40;
      if (y > 5) {
        const au = Math.abs(u);
        if (au > 2 && au < 6.4 && Math.abs(v - 3.6 + (au - 4) * -0.35) < 0.8) return darkF;
        if (au > 2.2 && au < 6 && v > -0.8 && v < 2.6) {
          if (blink) return v < 0.4 ? darkF : greyF;
          const d = au - 3.9;
          return Math.abs(d) < 1 && v < 1.6 ? (d < -0.3 && v > 0.6 ? white : pupil) : eye;
        }
        if (u * u / 45 + (v + 1) * (v + 1) / 30 < 1) return pale;
      }
      return greyF;
    });
    // くちばし
    S.ell(0, 10.2, 39.2, 2.6, 2.6, 2.2, greyF);
    S.chain([[0, 11, 38.5], [0, 13, 36.6], [0, 12.6, 33.8]], 2.6, 1, beak, null, 0.8);
    S.dot(-0.8, 13.6, 39.2, "#c4c0d4");
    S.at();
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
return harpy_eagle_iso;
},
function(){
const samgyetang_iso = (() => {
  // サムゲタン　12fps・48コマ（2:1アイソメ立体）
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
  const pot = ramp("#454158", 0.6), inner = ramp("#585474", 0.5), soup = ramp("#f6e8c4", 0.3), soup2 = ramp("#e4cc98", 0.3), shineS = ramp("#fffdf0", 0.2);
  const meat = ramp("#f0c468", 0.45), crisp = ramp("#fff0b8", 0.35), bone = ramp("#fffcf0", 0.3), date = ramp("#c42430", 0.45), gin = ramp("#e8cc90", 0.45), leek = ramp("#60b844"), tray = ramp("#a9562a");

  function still(S) {
    S.cyl(0, 0, -4, 0, 22, 22, tray, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs((x - y + 60) % 9 - 4.5) < 0.6 ? pot : tray));
    S.cyl(0, 0, 0, 3, 13, 16, pot);
    S.box(-15, 15, 12, 2.4, 2.4, 1.6, pot);
    S.box(15, -15, 12, 2.4, 2.4, 1.6, pot);
  }

  function move(f, a, S) {
    S.cyl(0, 0, 3, 15, 16, 21.5, pot, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return pot;
      if (r > 19) return inner;
      if (Math.hypot(x + 2.4, y + 2.4) > 18.6) return pot;
      for (let i = 0; i < 6; i++) {
        const p = (f / 12 + i * 0.31) % 1;
        const bx = [-9, -11, 5, 15, 12, 1][i], by = [9, 1, 14, -2, 8, 16][i];
        const d = Math.hypot(x - bx, y - by);
        if (p < 0.7 && Math.abs(d - 1 - p * 2.6) < 0.6) return shineS;
      }
      return Math.sin((x - y) * 0.45 + a * 3) * Math.sin((x + y) * 0.4) > 0.5 ? soup2 : soup;
    });
    // 丸ごとの若鶏
    const bob = f % 12 < 6 ? 0 : 0.8;
    S.ell(-3, -3, 17 + bob, 12, 9, 6.6, meat, (x, y, z, nx, ny, nz) => (nz > 0.82 && x < -2 ? crisp : meat));
    S.ball(-13, -3, 16.5 + bob, 4.6, meat);
    for (const [y, ey] of [[-7, 4], [3, -7]]) {
      S.chain([[4, y, 17 + bob], [9, (y + ey) / 2, 19 + bob], [13, ey, 20 + bob]], 3.8, 1.8, meat);
      S.ball(14.2, ey + (ey > 0 ? 0.8 : -0.8), 20.6 + bob, 1.8, bone);
    }
    S.chain([[-9, 4, 16 + bob], [0, 7, 16 + bob]], 2.6, 2.2, meat);
    for (const [x, y, z] of [[-11, 8, 16], [8, 9, 16 - bob], [12, -11, 16]]) {
      S.ell(x, y, z, 3, 3, 2.3, date);
      S.dot(x, y, z + 3, "#ff9c8c", -1, 0);
    }
    S.chain([[-2, 13, 15.6], [5, 14, 16]], 1.7, 1.2, gin);
    S.chain([[2, 13.6, 16], [5, 17, 15.6]], 1, 0.7, gin);
    for (const [x, y] of [[-8, 12], [13, 4], [2, -13], [-4, -3]]) {
      const z = x === -4 ? 24 + bob : 15.8;
      S.box(x, y, z, 1.4, 1.4, 0.7, leek);
    }
    // 湯気
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 12; j++) {
        const u = -18 + k * 12 + Math.round(2.4 * Math.sin(j * 0.45 - a * 2 + k * 2.2));
        const x = u / 2 - 7, y = -u / 2 - 7, z = 22 + j + (k % 2) * 3;
        if ((j + 48 - f + k * 7) % 24 < 14) { S.dot(x, y, z, "#ffffff"); S.dot(x, y, z, "#b4c4e0", 1, 0); }
      }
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
return samgyetang_iso;
},
function(){
const beignet_iso = (() => {
  // 粉砂糖のベニエ　12fps・48コマ（2:1アイソメ立体）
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

  const OY = 58, EDGE = 4;
  const plate = ramp("#dce4f4", 0.4), ring = ramp("#8ca0d0", 0.4), gold = ramp("#e8a234"), deepG = ramp("#bc6c18"), lightG = ramp("#ffcc64", 0.45);
  const sugar = ramp("#fdfaff", 0.28), sugar2 = ramp("#e4dcf0", 0.3), steel = ramp("#aab4d0"), meshD = ramp("#54628c"), wood = ramp("#a9562a");

  function still(S) {
    S.cyl(0, 0, -4, -1, 19, 23.5, plate, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.5 && r > 19.5 && r < 21 ? ring : plate;
    });
    const puff = (cx, cy, cz, turn) => {
      const c = Math.cos(turn), s = Math.sin(turn);
      const fn = (x, y, z) => {
        const u = ((x - cx) * c + (y - cy) * s) / 10.4, v = (-(x - cx) * s + (y - cy) * c) / 10.4, w = (z - cz) / 6.2;
        const q = Math.pow(Math.abs(u), 3.6) + Math.pow(Math.abs(v), 3.6);
        return Math.pow(q, 0.62) + w * w - 1;
      };
      S.solid(fn, [cx - 14, cy - 14, cz - 6.2], [cx + 14, cy + 14, cz + 6.2], gold, (x, y, z) => {
        const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c, h = z - cz;
        const edge = 3.9 + 1.1 * Math.sin(u * 0.9) + 0.8 * Math.sin(v * 1.3);
        const speck = (Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 13 + 997) % 19;
        if (h > edge) return speck === 0 ? lightG : speck % 6 === 1 ? sugar2 : sugar;
        if (h > edge - 1.2) return sugar2;
        if (speck === 3) return sugar;
        return h < -2.6 ? deepG : h > 0 ? lightG : gold;
      });
    };
    puff(7, -8, 5.4, 0.15);
    puff(-8, 7, 5.4, -0.2);
    puff(-1, -1, 15.6, 0.55);
    for (const [x, y] of [[14, 8], [8, 15], [17, 3], [-17, -5], [3, 19]]) S.ell(x, y, -0.5, 1.6, 1.6, 0.9, sugar);
  }

  function move(f, a, S) {
    // 茶こしから降る粉砂糖
    const sh = 2 * Math.sin(a * 4);
    const x = -1 + sh * 0.5, y = -1 - sh * 0.5, z = 36;
    S.chain([[x + 7, y - 7, z + 1], [x + 13, y - 13, z + 2]], 1.8, 2.2, wood);
    S.ell(x, y, z, 8, 8, 4.4, steel, (lx, ly, lz) => {
      if (lz > z + 0.2) return null;
      return ((Math.floor((lx - ly) * 0.8) + Math.floor(lz * 0.9)) & 1) ? meshD : steel;
    });
    S.cyl(x, y, z, z + 1.6, 8.8, 8.8, steel, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && Math.hypot(lx - x, ly - y) < 7.2 ? sugar : steel));
    for (let i = 0; i < 26; i++) {
      const p = (f / 24 + (i * 0.618) % 1) % 1;
      const u = Math.round(((i * 37) % 23 - 11) * (0.7 + p * 0.8) + Math.sin(p * 9 + i) + sh * (1 - p));
      const d = (i * 11) % 7 - 1;
      const px0 = u / 2 + d, py0 = -u / 2 + d, pz = 31 - p * p * 5 - p * 5;
      S.dot(px0, py0, pz, "#ffffff");
      if (i % 3 === 0) S.dot(px0, py0, pz, "#b4c4e0", 0, -1);
    }
    if (f % 16 < 7) S.spark(-16, 10, 24, 2, "#fff09a");
    if ((f + 8) % 16 < 7) S.spark(16, -12, 26, 2, "#fff09a");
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
return beignet_iso;
}
]);
