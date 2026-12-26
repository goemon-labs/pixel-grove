window.pixelBatch("5231-iso",[
function(){
const sherwani_iso = (() => {
  // 金刺繍のシェルワニ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 61;
  const ivory = ramp("#f6e8c8", 0.4), shadeI = ramp("#e8c08a", 0.45), pants = ramp("#f6e2bc", 0.45), skin = ramp("#c98f57");
  const goldD = ramp("#cf8d1e"), goldM = ramp("#ffcb3d"), goldL = flat("#fff09a"), red = ramp("#d02432"), redD = ramp("#a3162a"), wood = ramp("#a0633a");
  function still(S) {}
  function move(t, S) {
    const beam = t / N * 62 - 6;
    const gold = (z) => { const d = Math.abs(z - beam); return d < 3 ? goldL : d < 6.5 ? goldM : goldD; };
    S.cyl(0, 0, 0, 1.6, 9, 8, wood);
    for (const s of [-1, 1]) {
      S.cyl(0, s * 4.5, 2, 16, 2.4, 3.4, pants);
      S.fr([1.6, s * 4.8, 1.6, 4.8, 3], [0.8, s * 4.8, 4.6, 3.2, 2.4], goldM, (x, y, z) => (z > 3.8 ? goldL : goldM), 10);
    }
    // 上着
    S.fr([0, 0, 12, 8.6, 11.6], [0, 0, 27, 5.4, 7.8], ivory, (x, y, z) => coat(x, y, z), 20);
    S.fr([0, 0, 27, 5.4, 7.8], [0, 0, 42, 6, 10], ivory, (x, y, z) => coat(x, y, z), 20);
    function coat(x, y, z) {
      if (z < 14.2) return gold(z);
      const a = Math.atan2(y, x);
      if (z > 15.5 && z < 24) {
        if (Math.abs(mod(a * 5 + 0.5 * Math.sin(z * 0.9), 1.6) - 0.8) < 0.16) return gold(z);
        if (mod(z, 4) < 1.2 && mod(a * 5, 1.6) < 0.35) return gold(z);
      }
      if (x > 0 && Math.abs(y) < 0.9) return mod(z, 4) < 2 ? gold(z) : shadeI;
      if (x > 0 && z > 27 && z < 38 && mod(z, 4) < 1.4 && Math.abs(Math.abs(y) - 3.6) < 1) return gold(z);
      if (z > 15 && z < 16.4 && mod(a * 24, 2) < 1) return gold(z);
      return ivory;
    }
    // 袖
    for (const s of [-1, 1]) {
      S.chain([[0, s * 10, 38], [0.6, s * 12.5, 30], [1.4, s * 13.4, 23]], 3.2, 2.5, ivory, (x, y, z) => (z < 25.4 || (z > 27 && z < 28) ? gold(z) : ivory));
      S.ell(1.6, s * 13.6, 20.4, 1.7, 1.6, 2.1, skin);
    }
    // 立ち襟と首
    S.cyl(0, 0, 41, 45, 4, 3.4, ivory, (x, y, z, nx, ny, nz) => (nz > 0.5 ? shadeI : z > 43.6 || z < 42 ? gold(z) : ivory));
    S.cyl(0, 0, 45, 47.5, 2.1, 2.1, skin);
    // 赤い肩掛け（右肩から前へ垂れる）
    const w = Math.sin(t / N * TAU);
    const band = (x, y, z) => (z < 17 ? gold(z) : mod(z, 8) < 1.5 ? gold(z) : mod(x * 2 + z, 7) < 1 ? redD : red);
    S.pop(true);
    S.chain([[-5, 8, 35], [-1.5, 9.4, 42], [2.4, 9.6, 39], [4.6, 9.8, 31], [5.8, 10.4 + w * 0.5, 23], [6.4 + w, 11.4 + w, 14]], 1.8, 2.2, red, band);
    S.pop(false);
    for (let i = -2; i <= 2; i += 2) S.line([6.8 + w, 11.4 + w + i, 12], [7 + w, 11.4 + w + i, 9.6], goldM[3], 3);
    for (const [y, z, k] of [[-5, 0, 0], [3, -3, 1], [-1, 4, 2]]) {
      const h = beam + z;
      if (h > 14 && h < 40 && t % 3 !== k) S.spark(h < 27 ? 9.4 : 6.6, y, h, 2, goldL[0]);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return sherwani_iso;
},
function(){
const kariginu_iso = (() => {
  // 公家の狩衣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 63;
  const moegi = ramp("#93cf52", 0.45), moegiD = ramp("#57a844"), pale = ramp("#d2ee8a"), purple = ramp("#a877d6"), purpleD = ramp("#7244a8");
  const white = ramp("#fff3dc", 0.4), black = ramp("#3a3648", 0.5), blackHi = ramp("#5b576b"), skin = ramp("#f6e2bc", 0.4), red = flat("#ec3d3c"), redD = flat("#d02432"), gold = flat("#ffcb3d"), ink0 = flat("#251728"), blush = flat("#ffa9c0");
  function still(S) {}
  function move(t, S) {
    const ph = t / N * TAU, fl = 3 * Math.sin(ph), fr = 3 * Math.sin(ph - 1.2);
    // 沓と指貫
    for (const s of [-1, 1]) {
      S.ell(3, s * 6, 2, 4.6, 3.2, 2.2, black);
      S.cyl(0, s * 5, 2, 17, 5.4, 4, purple, (x, y, z) => (mod(Math.atan2(y - s * 5, x) * 5, 1) < 0.22 ? purpleD : purple));
    }
    // 身頃（肩の開きから下の衣がのぞく）
    const body = (x, y, z) => {
      const ay = Math.abs(y);
      if (z > 29 && ay > 4.5 + (33 - z) * 0.3 && ay < 8 && x > 0) return ay > 6.6 ? redD : white;
      if (z < 21.5 && z > 19) return moegiD;
      return mod(x * 2 + z * 3 + y * 2, 17) < 1.4 ? pale : moegi;
    };
    S.fr([0, 0, 14, 7, 10], [0, 0, 35, 5, 8.4], moegi, body, 16);
    S.fr([5.8, -1.6, 13, 0.9, 1.5], [6, -1, 21, 0.9, 1.3], moegiD, null, 8);
    // 大きな袖
    for (const s of [-1, 1]) {
      const d = s < 0 ? fl : fr;
      S.turn(Rx(s * d * 0.035), [0, s * 7, 32]);
      const sleeve = (x, y, z) => {
        const ay = Math.abs(y);
        if (ay > 19.4) return moegiD;
        if (ay > 17.6) return mod(z + x, 4) < 2.4 ? red : white;
        if (z < 15.6) return pale;
        return mod(x * 2 + z * 3 + y * 2, 17) < 1.4 ? pale : moegi;
      };
      const Y = (v) => s * v;
      prism([[-5, Y(7), 34], [5, Y(7), 34], [4, Y(20), 27], [-4, Y(20), 27]].map(p => p), [[-4, Y(7), 22], [4, Y(7), 22], [4.4, Y(21), 14], [-4.4, Y(21), 14]], moegi, sleeve);
      S.chain([[1, Y(20), 16], [2.5, Y(19.5), 9 + d]], 0.9, 0.9, redD);
      S.ell(2.5, Y(19.5), 8 + d, 1.3, 1.3, 1.4, gold);
      S.end();
    }
    // 丸い襟
    S.cyl(0, 0, 35, 37, 6, 4.4, moegiD, (x, y, z) => (x > 0 && Math.abs(y) < 1.6 ? white : moegiD));
    // 顔と烏帽子
    S.pop(true);
    S.ell(0.5, 0, 42.5, 5.8, 5.8, 5.6, skin);
    S.pop(false);
    const blink = t > 44;
    // 顔の向きは手前寄りの斜め前
    const eye = (x, y, z) => S.dot(x, y, z, ink0[0], 6);
    for (const [x, y] of [[3.3, 5.1], [5.8, 1.7]]) {
      eye(x, y, 41.8); if (!blink) eye(x, y, 42.8);
      S.dot(x, y, 44.8, wood0, 6); S.dot(x + 0.6, y - 0.6, 44.8, wood0, 6);
    }
    S.dot(1.6, 5.8, 40.2, blush[0], 6); S.dot(6.4, -0.2, 40.2, blush[0], 6);
    S.dot(4.9, 3.4, 39.2, redD[0], 6); S.dot(5.5, 2.8, 39.2, redD[0], 6);
    S.fr([-1.6, 0, 47, 5.8, 6], [-3.8, 0, 56, 3, 3.4], black, (x, y, z) => (mod(z, 4) < 1 ? blackHi : black), 12);
    S.ell(-3.6, 0, 55.6, 3.2, 3.6, 2.4, black);
    S.line([3.6, 5, 39.6], [5.6, 1.6, 36.4], ink0[0], 4);
  }
  const wood0 = ink("#4a2418");

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return kariginu_iso;
},
function(){
const sheepskin_boots_iso = (() => {
  // もこもこムートンブーツ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 52;
  const suede = ramp("#a0633a", 0.45), suedeL = ramp("#c98f57"), suedeD = ramp("#73402a"), sole = ramp("#e8c08a"), soleD = ramp("#4a2418");
  const wool = ramp("#fff3dc", 0.34), woolD = ramp("#f6e2bc", 0.4), floor = ramp("#b4b5c6"), stitch = flat("#f6e2bc");
  function still(S) {
    S.cyl(0, 0, 0, 1.4, 20, 20, floor, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 16 ? wool : floor));
  }
  function move(t, S) {
    const ph = t / N * TAU * 2;
    const lift = [Math.max(0, 6 * Math.sin(ph)), Math.max(0, -6 * Math.sin(ph))];
    const boot = (y, up, back) => {
      const z = 1.4 + up, jig = 0.9 * Math.sin(t / N * TAU * 4 + (back ? 2 : 0));
      const nap = back ? suedeD : suede;
      const fur = (x, yy, zz) => (mod(Math.floor(x) * 7 + Math.floor(yy) * 5 + Math.floor(zz - up) * 3, 23) === 0 ? (back ? suede : suedeL) : nap);
      S.fr([0.5, y, z, 12, 7.2], [0.5, y, z + 3, 12, 7.2], sole, (x, yy, zz) => (zz < z + 1 ? soleD : sole), 16);
      S.ell(5, y, z + 6, 7.4, 6.6, 5.4, nap, fur);
      S.fr([-2.4, y, z + 3, 7.2, 6.6], [-3.4, y, z + 23, 6.6, 6.4], nap, fur, 16);
      // 縫い目
      for (let k = 0; k < 6; k++) S.dot(3 - k * 0.2, y + 6.4, z + 7 + k * 2.6, stitch[0], 6);
      for (let a = -1.2; a <= 1.2; a += 0.3) S.dot(5 + 6.8 * Math.cos(a) * 0.55, y + 6.6 * Math.cos(a) * 0.8, z + 10.5 - Math.abs(a), stitch[0], 5);
      // 羊毛の縁
      const top = z + 23;
      S.cyl(-3.4, y, top - 1, top + 2, 7.4, 7.4, woolD);
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU, j = i % 2 ? jig : -jig;
        S.ell(-3.4 + 6 * Math.cos(a), y + 6 * Math.sin(a), top + 0.8 + j * 0.8, 3, 3, 3, i % 3 ? wool : woolD);
      }
      S.ell(-3.4, y, top + 2 - jig * 0.6, 4, 4, 2.6, woolD);
    };
    boot(-8.5, lift[0], true);
    boot(8.5, lift[1], false);
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(ph + i * Math.PI);
      if (lift[i] === 0 && s > -0.55 && s <= 0.1) {
        const y = i ? 8.5 : -8.5;
        for (const [dx, dy] of [[15, -3], [16, 3], [-13, 8], [-12, -8], [8, 9]]) { S.dot(dx, y + dy, 3, floor[0], 8); S.dot(dx + 1, y + dy, 4, floor[1], 8); }
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return sheepskin_boots_iso;
},
function(){
const tepache_iso = (() => {
  // パイナップルのテパチェ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 39, OY = 60;
  const clay = ramp("#b4481c"), clayL = ramp("#f47a24"), clayD = ramp("#73402a"), hole = flat("#4a2418"), band = ramp("#e8c08a");
  const juice = ramp("#ffcb3d"), juiceD = ramp("#cf8d1e"), foam = ramp("#fff09a"), ice = ramp("#eaf8ff", 0.35), glass = ramp("#bfeaff", 0.35);
  const skin = ramp("#cf8d1e"), cross = ramp("#73402a"), leaf = ramp("#57a844"), leafD = ramp("#2f7a3f"), tray = ramp("#a0633a");
  const cW = ink("#ffffff"), cP = ink("#fff09a"), cO = ink("#ffcb3d"), cM = ink("#cf8d1e"), cN = ink("#8a5412");
  function still(S) {
    S.cyl(0, 0, 0, 2, 19, 19, tray, (x, y, z, nx, ny, nz) => (nz > 0.5 && mod(Math.floor(x - y), 7) === 0 ? clayD : tray));
    // パイナップル
    const px0 = 9, py0 = -10;
    S.ell(px0, py0, 11, 7, 7, 9.5, skin, (x, y, z) => {
      const a = Math.atan2(y - py0, x - px0) * 7, v = z * 0.75;
      const p = mod(a + v, 3), q = mod(a - v, 3);
      return p < 0.6 || q < 0.6 ? cross : p > 1.4 && p < 2.2 && q > 1.4 && q < 2.2 ? juice : skin;
    });
    for (const [dx, dy, h, m] of [[-6, 0, 27, leafD], [5, -3, 27, leafD], [0, -6, 28, leaf], [1, 5, 27, leaf], [0, 0, 32, leaf], [-3, 3, 29, leaf], [4, 2, 25, leafD]]) {
      S.chain([[px0, py0, 19], [px0 + dx * 0.5, py0 + dy * 0.5, 19 + (h - 19) * 0.6], [px0 + dx, py0 + dy, h]], 1.7, 0.8, m);
    }
  }
  function move(t, S) {
    const ph = t / N * TAU;
    const gx = -3, gy = 9;
    // グラス
    S.fr([gx, gy, 2, 6.4, 6.4], [gx, gy, 22, 8.6, 8.6], juice, (x, y, z, nx, ny, nz) => {
      if (z < 4) return glass;
      const a = Math.atan2(y - gy, x - gx);
      if (z > 21.6) {
        const r = Math.hypot(x - gx, y - gy);
        return r > 7.2 ? glass : mod(x * 2 + y * 3 + Math.floor(t / 4), 7) < 2 ? cream : foam;
      }
      if (a > 1.9 && a < 2.15) return ice;
      return z > 18.5 ? foam : z < 7 ? juiceD : juice;
    }, 24);
    // 回る氷
    for (let i = 0; i < 2; i++) {
      const a = ph + i * Math.PI;
      S.turn(Rz(a * 0.5 + i), [gx + 3.4 * Math.cos(a), gy + 3.4 * Math.sin(a), 22]);
      const x = gx + 3.4 * Math.cos(a), y = gy + 3.4 * Math.sin(a);
      S.box(x - 2.2, x + 2.2, y - 2.2, y + 2.2, 20, 24 + i * 0.6, ice);
      S.end();
    }
    for (let i = 0; i < 8; i++) {
      const z = 6 + mod(t + i * 7, 16) * 0.8, a = 0.2 + (i * 7 % 11) / 11 * 1.3;
      const x = gx + 8 * Math.cos(a), y = gy + 8 * Math.sin(a);
      S.dot(x, y, z, cW, 3);
      if (i % 3 === 0) { S.dot(x + 1, y, z, cP, 3); S.dot(x, y, z + 1, cP, 3); }
    }
    // 素焼きの壺（傾けて注ぐ）
    const c = [-4, -7, 33];
    S.ell(c[0], c[1], c[2], 9.5, 9.5, 9, clay, (x, y, z) => {
      const v = (z - c[2]) + (y - c[1]) * 0.45;
      return v > -1.4 && v < 1.4 ? (mod(Math.atan2(y - c[1], x - c[0]) * 6, 2) < 1 ? band : clayD) : v > 4 ? clayL : clay;
    });
    S.chain([[-4, -3, 36], [-3.4, 2, 35.5], [-3.2, 5.5, 33]], 4.6, 2.6, clay);
    S.chain([[-3.2, 5.5, 33], [-3.1, 6.8, 31.6]], 3.4, 3.4, clayL);
    S.ell(-3, 8, 30.6, 1.6, 1.2, 1.6, hole);
    S.chain([[-4, -12, 37], [-4, -11.5, 44], [-4, -6, 44], [-4, -5, 41]], 1.7, 1.7, clayD);
    // 注ぐ流れと跳ね
    for (let i = 0; i <= 22; i++) {
      const u = i / 22, x = -3 - u * 0.2, y = 8 + 2.4 * u * (2 - u), z = 30 - u * u * 8;
      const bright = mod(i - t, 5) < 2;
      S.dot(x, y, z, bright ? cP : cO, 4); S.dot(x + 1, y, z, cO, 4); S.dot(x, y + 1, z, cM, 4); S.dot(x + 1, y - 1, z, bright ? cO : cM, 4);
    }
    for (let i = 0; i < 6; i++) {
      const a = mod(t + i * 5, 12), r = 1.5 + a * 0.45;
      S.dot(-3 + r * Math.cos(i * 1.1), 10 + r * Math.sin(i * 1.1), 23 + a * (12 - a) / 8, i % 2 ? cP : cO, 6);
    }
  }
  const cream = ramp("#fff3dc", 0.35);

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return tepache_iso;
},
function(){
const mint_julep_iso = (() => {
  // ミントジュレップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 60;
  const silver = ramp("#b4b5c6"), silverL = ramp("#dfe2ec"), silverD = ramp("#858398"), frost = flat("#ffffff"), frost2 = flat("#bfeaff");
  const iceW = ramp("#eef8ff", 0.36), iceB = ramp("#bfeaff", 0.4), leafA = ramp("#57a844"), leafB = ramp("#93cf52"), leafC = ramp("#2f7a3f"), red = ramp("#ec3d3c"), white = ramp("#ffffff", 0.3), coaster = ramp("#a0633a"), stem = ramp("#2f7a3f");
  function still(S) {
    S.cyl(0, 0, 0, 2, 17, 17, coaster, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 14.5 ? silverD : coaster));
    S.cyl(0, 0, 2, 5, 11.6, 11, silver);
    S.fr([0, 0, 5, 10, 10], [0, 0, 29, 13.6, 13.6], silver, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (a > 1.95 && a < 2.2) return frost;
      if (z > 8 && z < 24) {
        const h = mod(Math.floor(a * 14) * 29 + Math.floor(z) * 13 + Math.floor(a * 14) * Math.floor(z), 17);
        if (h === 0) return frost; if (h === 5) return frost2;
      }
      return z < 7 ? silverL : silver;
    }, 24);
    S.cyl(0, 0, 29, 32, 14.6, 14.6, silverL);
  }
  function move(t, S) {
    const ph = t / N * TAU, sway = 1.6 * Math.sin(ph * 2);
    // 砕き氷の山
    S.ell(0, 0, 30, 13, 13, 9, iceB, (x, y, z) => (z < 31.5 ? null : mod(Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2), 3) ? iceW : iceB));
    const ice = [[9, 0, 34], [0, 9, 34], [6, 6, 36], [-6, 6, 35], [8, -6, 34], [2, 2, 39], [-3, -3, 40], [4, -3, 38], [-8, -1, 36], [-1, 6, 38]];
    ice.forEach(([x, y, z], i) => {
      S.turn(Rz(i * 0.9), [x, y, z]);
      S.box(x - 2, x + 2, y - 2, y + 2, z - 1.6, z + 1.8, i % 2 ? iceB : iceW);
      S.end();
    });
    // ストロー（先がくるりと回る）
    const top = [-9 + 3.4 * Math.cos(ph), 8 + 3.4 * Math.sin(ph), 49];
    S.pop(true);
    S.chain([[-2, 4, 36], top], 1.6, 1.6, red, (x, y, z) => (mod(z, 5) < 2.5 ? white : red));
    S.pop(false);
    // ミントの束
    const leaf = (x, y, z, a, tilt, len, m) => {
      S.turn(mulM(Rz(a), Ry(-tilt)), [x, y, z]);
      S.ell(x + len / 2, y, z, len / 2, len * 0.3, 1.3, m, (lx, ly) => (Math.abs(ly - y) < 0.6 ? leafC : m));
      S.end();
    };
    S.chain([[1, -2, 36], [3, -3, 41 + sway * 0.3]], 1, 1, stem);
    S.pop(true);
    const lift = sway * 0.06;
    leaf(3, -3, 40, -0.8, 0.25 + lift, 13, leafB);
    leaf(3, -3, 40, 2.9, 0.3 - lift, 10, leafA);
    leaf(3, -3, 41, 1.0, 0.45 + lift, 12, leafA);
    leaf(3, -3, 42, -2.2, 0.6 - lift, 9, leafB);
    leaf(3, -3, 39, 0.1, 0.1 + lift, 12, leafC);
    S.pop(false);
    const gl = [[11, 6, 16], [6, 12, 22], [2, -1, 41], [12, 3, 9], [9, 10, 26], [-2, 12, 34]];
    const i = Math.floor(t / 8);
    S.spark(gl[i][0], gl[i][1], gl[i][2], [1, 1, 2, 3, 3, 2, 1, 1][t % 8], ink("#bfeaff"));
  }
  function mulM(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return mint_julep_iso;
},
function(){
const falooda_iso = (() => {
  // バラ色のファルーダ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 63;
  const glass = ramp("#bfeaff", 0.35), glassD = ramp("#66bdea"), milk = ramp("#ffa9c0", 0.4), milkL = ramp("#ffd9e2", 0.35), rose = ramp("#b8386c"), roseM = ramp("#ee6f98");
  const noodle = ramp("#f6e2bc", 0.4), seed = flat("#3a3648"), cream = ramp("#fff3dc", 0.34), creamD = ramp("#f6e2bc", 0.4), cherry = ramp("#d02432"), wafer = ramp("#e8c08a"), waferD = ramp("#cf8d1e"), green = flat("#57a844"), white = flat("#ffffff");
  function still(S) {
    S.cyl(0, 0, 0, 2.5, 13, 11, glass);
    S.cyl(0, 0, 2.5, 9, 3, 2.6, glass, (x, y) => (Math.atan2(y, x) > 1.8 && Math.atan2(y, x) < 2.6 ? milkL : glass));
    S.cyl(0, 0, 9, 11.5, 3, 8, glassD);
  }
  function move(t, S) {
    const ph = t / N * TAU;
    S.fr([0, 0, 11.5, 8, 8], [0, 0, 18, 12.4, 12.4], rose, null, 24);
    S.fr([0, 0, 18, 12.4, 12.4], [0, 0, 36, 14, 14], milk, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return milkL;
      const a = Math.atan2(y, x);
      if (a > 1.95 && a < 2.14) return white;
      if (z > 33) return milkL;
      for (let i = 0; i < 3; i++) if (Math.abs(z - (19.5 + i * 3.4) - 1.2 * Math.sin(a * 7 + i * 1.7 + ph)) < 0.75) return i % 2 ? noodle : cream;
      return z < 21 ? rose : z < 24.5 ? roseM : milk;
    }, 24);
    // 沈む黒い小粒
    for (let i = 0; i < 20; i++) {
      const z = 31 - mod(i * 5 + Math.floor(t * (i % 2 ? 1 : 0.5)), 24) * 0.65;
      const a = -0.4 + mod(i * 11, 23) / 23 * 2.3 + 0.07 * Math.sin(ph * 2 + i);
      const r = z > 18 ? 12.4 + (z - 18) * 0.09 : 8 + (z - 11.5) * 0.68;
      S.dot(r * Math.cos(a), r * Math.sin(a), z, seed[0], 2);
      if (i % 3 === 0) S.dot(r * Math.cos(a) + 0.8, r * Math.sin(a) - 0.8, z, seed[0], 2);
    }
    S.cyl(0, 0, 36, 38, 14.8, 14.8, glass, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 13.4 ? milkL : glass));
    // ウエハース
    S.turn(Ry(-0.4), [-7, -6, 36]);
    S.box(-9, -5, -7.4, -5, 34, 49, wafer, (x, y, z) => (mod(z, 4) < 1 || mod(x, 2.6) < 0.8 ? waferD : wafer));
    S.end();
    // とろける氷菓
    const melt = 3 + 3 * Math.sin(ph - 1);
    S.pop(true);
    S.ell(1, 1, 43, 9.6, 9.6, 8, cream, (x, y, z) => (mod(Math.floor(x) * 7 + Math.floor(y) * 5 + Math.floor(z) * 3, 29) === 0 ? milk : cream));
    S.cyl(1, 1, 38, 40, 11.4, 9.4, creamD);
    for (const [a, len] of [[0.25, 4 + melt], [1.55, 10 - melt], [2.5, 5]]) {
      S.chain([[1 + 12 * Math.cos(a), 1 + 12 * Math.sin(a), 38], [1 + 14.8 * Math.cos(a), 1 + 14.8 * Math.sin(a), 36.5], [1 + 14 * Math.cos(a), 1 + 14 * Math.sin(a), 37 - len]], 1.6, 1.4, cream);
    }
    // 薔薇シロップとさくらんぼ
    S.ell(1, 1, 49.6, 5.6, 5.6, 2.6, rose);
    S.chain([[5, 3, 49.5], [7.4, 4.4, 46]], 1.3, 1, rose);
    S.ell(0.5, 0.5, 53, 2.8, 2.8, 2.8, cherry);
    S.pop(false);
    S.line([0.5, 0.5, 55.5], [2.5, -1.5, 57], green[0], 6);
    S.dot(1, 2.4, 54, white[0], 6);
    const dy = t % 24;
    if (dy < 9) S.dot(1 + 14.6 * Math.cos(0.25), 1 + 14.6 * Math.sin(0.25), 31 - melt - dy * 1.2, cream[2], 6);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return falooda_iso;
},
function(){
const pulque_jar_iso = (() => {
  // 竜舌蘭の白酒プルケ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 57;
  const clay = ramp("#b4481c"), clayL = ramp("#f47a24"), clayD = ramp("#73402a"), teal = ramp("#35a39a"), tealD = ramp("#1f6a6c"), cream = ramp("#fff3dc", 0.34), gold = ramp("#ffcb3d");
  const milk = ramp("#ffffff", 0.26), milkS = ramp("#dfe2ec", 0.4), hole = flat("#4a2418"), mat0 = ramp("#e8c08a"), matD = ramp("#c98f57");
  const cW = ink("#ffffff"), c5 = ink("#dfe2ec"), c3 = ink("#858398");
  function still(S) {
    S.box(-16, 16, -16, 16, 0, 1.6, mat0, (x, y, z, nx, ny, nz) => (nz > 0.5 && (mod(Math.floor(x), 6) === 0 || mod(Math.floor(y), 6) === 0) ? matD : mat0));
  }
  function move(t, S) {
    // 彩色した水差し（傾けて注ぐ）
    const c = [-3, -8, 29];
    const paint = (x, y, z) => {
      const v = (z - c[2]) + (y - c[1]) * 0.45, a = Math.atan2(y - c[1], x - c[0]) * 7;
      if (v > -4.5 && v < 3) {
        if (v < -3.4 || v > 1.9) return cream;
        return Math.abs(mod(a, 3) - 1.5) + Math.abs(v + 0.8) * 0.5 < 1.1 ? gold : mod(a, 6) < 3 ? teal : tealD;
      }
      return v > 6 ? clayL : clay;
    };
    S.ell(c[0], c[1], c[2], 10, 10, 10.5, clay, paint);
    S.chain([[-3, -5, 36], [-3, 1, 37], [-3, 4, 35]], 4.6, 3, clay);
    S.chain([[-3, 4, 35], [-3, 6, 33.6]], 3.8, 3.8, clayL);
    S.ell(-3, 7.4, 32.6, 1.8, 1.4, 1.8, hole);
    S.chain([[-3, -15, 34], [-3, -14.5, 43], [-3, -7, 44], [-3, -6, 39]], 1.8, 1.8, clayD);
    // 杯
    const bx = 0, by = 9;
    S.cyl(bx, by, 1.6, 4, 7, 7, clayD);
    S.fr([bx, by, 4, 8, 8], [bx, by, 14, 13, 13], clay, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - bx, y - by) > 11.2 ? clayL : Math.hypot(x - bx + 1, y - by + 1) > 8.5 ? milkS : milk;
      const a = Math.atan2(y - by, x - bx) * 8;
      if (z > 11.6 || (z > 6.4 && z < 7.6)) return teal;
      if (z > 7.6 && z < 11.6) return Math.abs(mod(a, 2.4) - 1.2) * 1.6 + Math.abs(z - 9.6) < 1.8 ? gold : mod(a, 2.4) < 0.5 ? cream : clay;
      return clay;
    }, 24);
    // 浮く泡
    for (const [ux, uy, off] of [[-5, 1, 0], [6, -1, 16], [1, 6, 32]]) {
      const k = mod(t + off, 48), x = bx + ux, y = by + uy;
      if (k < 10) S.dot(x, y, 14.4, c3, 2);
      else if (k < 30) {
        const r = k < 18 ? 1.6 : 2.6;
        S.ell(x, y, 13.6 + r * 0.6, r, r, r, milk);
        S.dot(x - r * 0.3, y + r * 0.3, 13.8 + r * 1.6, cW, 6);
        for (let a = -0.2; a < 2.9; a += 0.45) S.dot(x + r * 0.9 * Math.cos(a - 0.6), y - r * 0.9 * Math.cos(a - 0.6), 13.4 + r * 0.6 - r * 0.7 * Math.sin(a), c3, 6);
      } else if (k < 34) {
        const d = (k - 29) * 0.8;
        for (const [ox, oy, oz] of [[-d, d, 1], [d, -d, 1], [0, 0, d + 1]]) S.dot(x + ox, y + oy, 14 + oz, cW, 4);
      }
    }
    // 糸を引くとろみ酒
    for (let z = 32; z >= 14; z--) {
      const u = (32 - z) / 18, x = -3 + u * 1, y = 8 + u * 1.6;
      const w = mod(z + t * 2, 12), thick = w < 2 ? 2 : w < 5 ? 1 : 0;
      for (let i = -thick - 1; i <= thick + 1; i++) S.dot(x + i * 0.55, y - i * 0.55, z, Math.abs(i) === thick + 1 ? c3 : i > 0 ? c5 : cW, 5);
    }
    for (let i = -4; i <= 4; i++) S.dot(-2 + i, 9.6 - i, 14.6 + (Math.abs(i) < 3 && mod(t + i * 2, 6) < 3 ? 1 : 0), Math.abs(i) > 2 ? c5 : cW, 4);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return pulque_jar_iso;
},
function(){
const birch_forest_iso = (() => {
  // 白樺林の朝もや　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 55;
  K = 0.9;
  const grass = ramp("#57a844"), grassL = ramp("#93cf52"), grassD = ramp("#2f7a3f"), soil = ramp("#73402a"), path = ramp("#e8c08a"), pathD = ramp("#c98f57");
  const bark = ramp("#eef0f4", 0.38), mark = flat("#3a3648"), leafA = ramp("#93cf52"), leafB = ramp("#57a844"), leafC = ramp("#d2ee8a", 0.42), shadow = ramp("#1d4a38", 0.4);
  const mist = ink("#ffffff"), mist2 = ink("#dfe2ec"), sun = ramp("#fff09a", 0.25);
  const trees = [[-12, -10, 39], [-2, -13, 34], [-12, 3, 36], [6, -10, 40], [12, 7, 25], [-9, 13, 24]];
  function still(S) {}
  function move(t, S) {
    const ph = t / N * TAU, sh = Math.sin(ph) * 5;
    const bu = -20 + t * 40 / N, bv = 3 * Math.sin(ph);
    S.box(-18, 18, -18, 18, 0, 5, soil, (x, y, z, nx, ny, nz) => {
      if (z < 3.6) return mod(Math.floor(x + y) * 3 + Math.floor(z) * 5, 11) === 0 ? pathD : soil;
      if (nz < 0.5) return grassD;
      // 小鳥の影
      const du = (x - y) * 0.7 - bu, dv = (x + y) * 0.7 - bv;
      const wing = Math.sin(t * 1.3) * 1.5;
      if (Math.abs(du) < 1.6 && Math.abs(dv) < 2.4 || (Math.abs(du) < 5 && Math.abs(dv + Math.abs(du) * wing * 0.35) < 1.1)) return shadow;
      const v = x + y * 0.6 - sh, lit = (v > -8 && v < -3) || (v > 7 && v < 10);
      if (Math.abs(y - 2 - Math.sin(x * 0.22) * 4) < 3.4) return lit ? sun : mod(Math.floor(x) * 5 + Math.floor(y) * 3, 7) === 0 ? pathD : path;
      if (lit) return grassL;
      const h = mod(Math.floor(x) * 5 + Math.floor(y) * 3, 11);
      return h === 0 ? grassL : h < 3 ? grassD : grass;
    });
    trees.forEach(([x, y, h], i) => {
      S.cyl(x, y, 5, h, 2.1, 1.5, bark, (lx, ly, lz) => {
        const k = mod(Math.floor(lz) + i * 2, 6);
        if (k === 0 && mod(Math.atan2(ly - y, lx - x) * 2 + i + Math.floor(lz / 6), 3) < 1.7) return mark;
        const v = lx + ly * 0.6 - sh + lz * 0.3;
        return mod(v, 15) < 2.5 && lz < 24 ? sun : bark;
      });
      const s = Math.sin(ph + i * 1.3) * 0.8;
      const fol = (m) => (lx, ly, lz) => {
        const k = mod(Math.floor(lx - s) * 7 + Math.floor(ly) * 5 + Math.floor(lz) * 3, 13);
        return k < 2 ? leafC : k < 4 ? leafB : m;
      };
      S.ell(x + s, y, h + 1, 5.8, 5.8, 4.4, leafA, fol(leafA));
      S.ell(x - 3 + s, y + 2, h - 3, 3.6, 3.6, 2.8, leafB, fol(leafB));
      S.ell(x + 3 + s * 0.6, y - 1, h - 2, 3.2, 3.2, 2.6, leafB, fol(leafA));
    });
    for (const [x, y] of [[13, 13], [3, 14], [15, -2], [-3, 8], [8, -3], [-14, -3], [16, 4]]) {
      S.chain([[x, y, 5], [x + 0.6, y - 0.4, 7.4]], 0.8, 0.8, grassD);
      S.dot(x, y, 8.4, ink(x % 2 ? "#ffcb3d" : "#93cf52"), 2);
    }
    // 朝もや（流れる点描の帯）
    for (let k = 0; k < 3; k++) {
      const base = [-6, 3, 12][k], z = 8 + k * 1.5;
      for (let u = -16; u <= 16; u++) {
        const flow = mod(u + Math.floor(t * 24 / N) + k * 7, 24);
        if (flow > 15) continue;
        const x = base + Math.sin((u + k * 4) * 0.4) * 1.5, y = u;
        for (let d = -1; d <= 1; d++) if (mod(u + d, 2) === 0) S.dot(x, y, z + d, d ? mist2 : mist, 1);
      }
    }
    // 渡る小鳥
    const bx = bu * 0.7, by = -bu * 0.7, up = [3, 1, -1, 1][Math.floor(t / 3) % 4];
    for (let i = -3; i <= 3; i++) S.dot(bx + i * 0.6, by - i * 0.6, 27 + bv + Math.abs(i) * up * 0.45, mark[0], 14);
    S.dot(bx, by, 26 + bv, mark[0], 14); S.dot(bx + 0.6, by + 0.6, 27 + bv, mark[0], 14);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return birch_forest_iso;
},
function(){
const ukiyo_great_wave_iso = (() => {
  // 逆巻く版画風の大波　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49;
  K = 0.92;
  const deep = ramp("#18294f", 0.3), navy = ramp("#24508f"), blue = ramp("#2f83c6"), light = ramp("#66bdea"), pale = ramp("#bfeaff", 0.3);
  const foam = ramp("#ffffff", 0.24), sand = ramp("#f6e2bc", 0.4), wood = ramp("#c98f57"), woodD = ramp("#73402a"), skin = flat("#e8c08a"), robe = ramp("#24508f"), snow = flat("#ffffff"), fuji = ramp("#5b6c9c");
  const cW = ink("#ffffff"), cE = ink("#bfeaff");
  function still(S) {}
  function move(t, S) {
    const ph = t / N * TAU, h = 2 * Math.sin(ph), w = 1.6 * Math.cos(ph);
    const env = (y) => Math.exp(-Math.pow((y - 2) / 15, 2) * 1.4);
    const sea = (x, y) => {
      let z = 6 + Math.sin(x * 0.5 + y * 0.3 - ph * 2) * 0.9;
      const d = x + 9 - w * 0.5;
      z += (22 + h) * env(y) * Math.exp(-d * d / (d < 0 ? 40 : 11));
      const f = x - 13 - 1.5 * Math.sin(ph);
      z += 4 * Math.exp(-f * f / 8) * (0.6 + 0.4 * Math.sin(y * 0.4 + ph));
      return z;
    };
    S.field(-18, 18, -18, 18, 0, 36, sea, navy, (x, y, z) => {
      const top = sea(x, y), d = x + 9 - w * 0.5;
      if (z > top - 1.8 && (top > 20 + 1.6 * Math.sin(y * 1.3) || (x > 9 && top > 9))) return foam;
      const v = mod(Math.floor(Math.hypot(x - 1, z - 14) - t / 4), 6);
      if (z > top - 1 && top < 14 && v === 0) return pale;
      return v === 0 ? light : v === 1 ? blue : v < 4 ? navy : deep;
    });
    // 覆いかぶさる波頭と爪
    S.pop(true);
    for (const [y, k] of [[-9, 0], [-4, 1], [1, 2], [6, 3], [11, 4]]) {
      const top = 6 + (22 + h) * env(y), c = -9 + w * 0.5;
      const curl = [[c - 1, y, top - 1], [c + 4, y, top + 1.4], [c + 8 + w, y, top - 1], [c + 9.5 + w, y, top - 5 + Math.sin(ph * 2 + k)]];
      S.chain(curl, 2.8, 1.5, foam, (lx, ly, lz) => (lz < top - 2.6 && mod(Math.floor(lx + lz), 3) === 0 ? pale : foam));
      S.chain([[c + 8 + w, y + 2, top - 1.4], [c + 11 + w, y + 2.5, top - 4 + Math.sin(ph * 2 + k + 1)]], 1.3, 0.7, pale);
    }
    S.pop(false);
    // 小舟
    const bh = 1.6 * Math.sin(ph - 1.4), bz = 7 + bh;
    S.pop(true);
    prism([[5, -8, bz - 1], [10, -8, bz - 1], [10, 10, bz - 1], [5, 10, bz - 1]], [[4, -13, bz + 4], [11, -13, bz + 4], [11, 14, bz + 4.6], [4, 14, bz + 4.6]], wood,
      (x, y, z, nx, ny, nz) => (nz > 0.8 ? woodD : z > bz + 2.6 ? sand : mod(Math.floor(y), 5) === 0 ? woodD : wood));
    for (let i = 0; i < 4; i++) {
      const y = -7 + i * 5, bob = 0.6 * Math.sin(ph * 2 + i);
      S.ell(7.5, y, bz + 5 + bob, 2, 2, 2.2, i % 2 ? robe : blue);
      S.ell(8.2, y, bz + 7.6 + bob, 1.5, 1.5, 1.5, skin);
    }
    S.pop(false);
    // 遠くの山
    S.cyl(-12, -13, 5, 17, 8, 1.6, fuji, (x, y, z) => (z > 12.5 + Math.sin(x * 2 + y) ? snow : fuji));
    // 飛沫の玉
    [[0, -6, 33], [3, 2, 30], [-2, 8, 30], [6, -2, 24], [1, 13, 22], [-6, -10, 28], [8, 6, 20], [4, -12, 24]].forEach(([x, y, z], i) => {
      const k = mod(t + i * 11, 24);
      if (k > 19) return;
      const px = x + k / 6, pz = z - (k - 8) * (k - 8) / 14 + h;
      S.dot(px, y, pz, cW, 8); S.dot(px, y, pz - 1, cE, 8);
      if (i % 2 === 0) { S.dot(px + 1, y, pz, cW, 8); S.dot(px + 1, y, pz - 1, ink("#24508f"), 8); }
    });
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return ukiyo_great_wave_iso;
},
function(){
const wisteria_tunnel_iso = (() => {
  // 藤の花のトンネル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 54;
  K = 0.91;
  const grass = ramp("#57a844"), grassD = ramp("#2f7a3f"), soil = ramp("#73402a"), stone = ramp("#e8c08a"), stoneL = ramp("#f6e2bc", 0.4), petal = flat("#a877d6");
  const vio = ramp("#7244a8"), lav = ramp("#a877d6"), lilac = ramp("#d9b8f2", 0.4), white = ramp("#f6eefc", 0.34), deep = ramp("#43256b"), wood = ramp("#a0633a"), leafA = ramp("#57a844"), leafB = ramp("#93cf52");
  const glow = flat("#fff09a"), core = flat("#ffffff"), rim = flat("#d2ee8a");
  function still(S) {
    S.box(-20, 18, -16, 16, 0, 4, soil, (x, y, z, nx, ny, nz) => {
      if (z < 2.8) return soil;
      if (nz < 0.5) return grassD;
      if (Math.abs(y) < 6) return mod(Math.floor(x / 4) + Math.floor((y + 12) / 4), 2) ? (mod(Math.floor(x) * 7 + Math.floor(y) * 3, 13) === 0 ? petal : stone) : stoneL;
      const h = mod(Math.floor(x) * 5 + Math.floor(y) * 3, 9);
      return h < 2 ? grassD : h === 5 && Math.abs(y) < 9 ? petal : grass;
    });
    // 出口の光
    S.spr(-19, -17.6, [[-8, 4], [8, 4], [8, 16], [5, 22], [0, 24], [-5, 22], [-8, 16]], glow, (x, y, z) => {
      const d = Math.hypot(y, (z - 12) * 0.8);
      return d < 5 ? core : d < 8.5 ? glow : rim;
    });
    for (const x of [-16, -2, 12]) {
      for (const y of [-11, 11]) S.box(x - 1.2, x + 1.2, y - 1.2, y + 1.2, 4, 31, wood);
      S.box(x - 1.2, x + 1.2, -14, 14, 31, 33.4, wood);
    }
    for (const y of [-11, 0, 11]) S.box(-19, 14, y - 0.9, y + 0.9, 33.4, 35, wood);
  }
  function move(t, S) {
    const ph = t / N * TAU;
    // 花房
    const cluster = (x, y, len, i, pale) => {
      const sway = Math.sin(ph + i * 0.35) * len * 0.14;
      const n = Math.round(len / 2.4);
      for (let k = 0; k <= n; k++) {
        const u = k / n, r = 2.8 * (1 - u * 0.65);
        const cx = x + sway * u * u * 0.7, cy = y - sway * u * u * 0.7;
        S.ell(cx, cy, 33 - len * u, r, r, r * 1.15, u > 0.8 ? (pale ? lav : deep) : pale ? lilac : lav, (lx, ly, lz) => {
          const h = mod(Math.floor(lx - cx + 8) + Math.floor(lz) * 2 + i * 3, 4);
          return h === 0 ? (pale ? white : lilac) : h === 3 ? (pale ? lav : vio) : u > 0.8 ? (pale ? lav : deep) : pale ? lilac : lav;
        });
      }
    };
    [[-16, -8, 14], [-9, -11, 18], [-2, -7, 12], [5, -12, 17], [12, -8, 13], [-13, -3, 7], [-5, -2, 6], [3, -3, 7], [10, -2, 6],
      [-10, 4, 7], [2, 4, 6], [-16, 9, 14], [-8, 12, 19], [6, 11, 16], [13, 10, 12], [13, 2, 7]].forEach(([x, y, l], i) => cluster(x, y, l, i, i % 3 === 0));
    // 上の葉むら
    for (const [x, y] of [[-17, -9], [-9, -13], [-1, -10], [7, -13], [13, -11], [-14, 11], [-3, 13], [9, 12], [-15, 0], [-6, 1], [4, -1]]) {
      S.ell(x, y, 35.4, 4.4, 4.4, 2, leafA, (lx, ly, lz) => {
        const h = mod(Math.floor(lx) * 5 + Math.floor(ly) * 7, 13);
        return h < 2 ? leafB : h === 5 ? lilac : h === 6 ? lav : leafA;
      });
    }
    // 出口のまたたきと舞う花びら
    const tw = [[2, 14], [-4, 9], [5, 19], [-2, 17], [4, 8], [-5, 13]];
    const i = Math.floor(t / 8);
    S.spark(-17, tw[i][0], tw[i][1], [1, 1, 2, 3, 3, 2, 1, 1][t % 8], ink("#fff09a"));
    for (let k = 0; k < 7; k++) {
      const u = mod(t + k * 7, 48);
      const x = -10 + (k * 17) % 26 + Math.sin(u * 0.3 + k) * 1.5, y = -7 + (k * 11) % 15, z = 26 - u * 0.45;
      if (z < 4) continue;
      S.dot(x, y, z, lilac[2], 4); S.dot(x + 1, y, z, lav[2], 4);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return wisteria_tunnel_iso;
}
]);
