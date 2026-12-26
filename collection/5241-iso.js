window.pixelBatch("5241-iso",[
function(){
const castle_town_view_iso = (() => {
  // 城下町の夕景遠望　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 51;
  K = 0.86;
  const hill = ramp("#2f7a3f"), hillD = ramp("#1d4a38"), soil = ramp("#73402a"), road = ramp("#c98f57"), stone = ramp("#858398"), stoneD = ramp("#5b576b");
  const wall = ramp("#fff3dc", 0.4), wallS = ramp("#f6e2bc"), roof = ramp("#5b576b"), tile = ramp("#d02432"), tileD = ramp("#a3162a"), dark = flat("#73402a"), lit = flat("#ffcb3d"), litT = flat("#fff09a"), gold = ramp("#ffcb3d"), pole = ramp("#4a2418"), flagR = ramp("#ec3d3c"), white = flat("#fff3dc");
  const sunC = ramp("#ffcb3d", 0.2), cloud = ramp("#ffa9c0", 0.3), cloudD = ramp("#ee6f98"), bird = ink("#3a3648");
  const lights = [], houses = [];
  [[13, -12, 8, 7, 0], [14, 0, 8, 8, 1], [13, 12, 8, 7, 0], [3, 8, 7, 7, 1], [2, 16, 6, 5, 0], [4, -16, 7, 6, 1]].forEach((h) => houses.push(h));
  for (const [x, y, w, d] of houses) lights.push([x + d / 2 - 0.5, y, 7.2]);
  lights.push([-2.3, -6, 21], [-2.3, 0, 21], [-3.5, -5, 30], [-3.5, -1, 30], [-4.7, -3, 38.6], [-2.3, -3, 21]);
  function still(S) {
    S.box(-19, 19, -20, 20, 0, 4, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x - 8 - Math.sin(y * 0.3) * 1.5) < 2 ? road : mod(Math.floor(x) * 5 + Math.floor(y) * 3, 11) < 2 ? hillD : hill) : z > 3 ? hillD : soil));
    // 丘と石垣
    S.fr([-8, -3, 4, 12, 15], [-8, -3, 12, 9, 11], hill, (x, y, z) => (mod(Math.floor(x) * 5 + Math.floor(y) * 3 + Math.floor(z), 7) < 2 ? hillD : hill), 14);
    S.fr([-8, -3, 12, 8.4, 10], [-8, -3, 17, 7, 8.6], stone, (x, y, z) => (mod(Math.floor(z), 2) === 0 || mod(x + y + (Math.floor(z / 2) % 2) * 2, 4) < 1 ? stoneD : stone), 4, 0);
    // 天守
    const tier = (z, hx, hy, h) => {
      S.box(-8 - hx, -8 + hx, -3 - hy, -3 + hy, z, z + h, wall);
      S.fr([-8, -3, z + h, (hx + 1.8) * 1.414, (hy + 1.8) * 1.414], [-8, -3, z + h + 2.4, (hx - 1.2) * 1.414, (hy - 1.2) * 1.414], roof, (x, y, z2, nx, ny, nz) => (z2 < z + h + 0.8 ? stoneD : mod(x + y, 3) < 1 ? stone : roof), 4, 0);
    };
    tier(17, 5.6, 7, 6.6);
    tier(26, 4.4, 5.4, 6.4);
    tier(35, 3.2, 3.8, 5.6);
    S.fr([-8, -3, 42.6, 4.6, 5.6], [-8, -3, 47.6, 0.4, 2.6], roof, null, 4, 0);
    S.ell(-8, -5.4, 48.2, 1, 1, 1.4, gold); S.ell(-8, -0.6, 48.2, 1, 1, 1.4, gold);
    // 町並み
    for (const [x, y, w, d, c] of houses) {
      S.box(x - d / 2, x + d / 2, y - w / 2, y + w / 2, 4, 10, wallS);
      S.spr(x - d / 2 - 1.4, x + d / 2 + 1.4, [[y - w / 2 - 1.6, 9.6], [y + w / 2 + 1.6, 9.6], [y, 15.2]], c ? tile : tileD, (lx, ly, lz) => (mod(lz, 2) < 0.8 ? tileD : c ? tile : flagR));
    }
    S.cyl(-13, 9, 4, 30, 0.9, 0.9, pole);
    S.ell(-13, 9, 31, 1.3, 1.3, 1.3, gold);
  }
  function move(t, S) {
    const ph = t / N * TAU;
    // 旗
    for (let i = 0; i < 10; i++) {
      const w = Math.sin(i * 0.8 - ph * 3) * i / 6;
      S.box(-13.4 + w, -12.4 + w, 9.8 + i, 10.8 + i, 23, 29, flagR, (x, y, z) => (Math.abs(z - 26) < 0.9 ? white : i % 4 < 2 ? flagR : tile));
    }
    // 順にともる窓
    const order = [6, 1, 9, 0, 11, 7, 3, 10, 2, 8, 4, 5];
    const on = new Array(lights.length).fill(false);
    order.forEach((idx, n) => { if (n < 3 || t >= 2 + n * 3) on[idx] = true; });
    lights.forEach(([x, y, z], i) => {
      if (i < houses.length) {
        const d = houses[i][3];
        S.box(houses[i][0] + d / 2, houses[i][0] + d / 2 + 0.5, y - 1.5, y + 1.5, 5.4, 8.6, on[i] ? lit : dark, (lx, ly, lz) => (on[i] ? (lz > 7.4 ? litT : lit) : dark));
      } else {
        S.box(x - 0.2, x + 0.3, y - 0.9, y + 0.9, z - 1.5, z + 1.3, on[i] ? (i % 2 ? lit : litT) : dark);
      }
    });
    // 夕日・雲・帰る鳥
    S.ell(-6, -19, 33, 4.6, 4.6, 4.6, sunC);
    for (const [x, y, z, k] of [[-10, 17, 42, 1], [-2, -17, 36, -1]]) {
      const s = 1.6 * Math.sin(ph) * k;
      S.ell(x + s, y - s, z, 2.6, 5.5, 1.6, cloud); S.ell(x + s, y - s + 1, z + 1.3, 2, 3, 1.6, cloud); S.ell(x + s, y - s - 4, z - 0.4, 2, 3, 1.2, cloudD);
    }
    for (let k = 0; k < 3; k++) {
      const x = -2 + k * 3 + 2 * Math.sin(ph), y = 4 + k * 4, z = 36 - k * 3, up = Math.floor(t / 4 + k) % 2 ? 1 : 0;
      S.dot(x, y, z, bird, 20); S.dot(x - 0.6, y + 0.6, z + up, bird, 20); S.dot(x + 0.6, y - 0.6, z + up, bird, 20);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return castle_town_view_iso;
},
function(){
const cone_hills_iso = (() => {
  // 円錐丘の群れる大地　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 48;
  K = 0.85;
  const grass = ramp("#57a844"), grassL = ramp("#93cf52"), grassD = ramp("#2f7a3f"), soil = ramp("#73402a"), rock = ramp("#4a2418");
  const brown = ramp("#a0633a"), tan = ramp("#c98f57"), goldH = ramp("#ffcb3d"), goldD = ramp("#cf8d1e"), bush = ramp("#57a844"), cloud = ramp("#ffffff", 0.28);
  const hills = [[-12, -11, 7, 17], [3, -13, 7.6, 19], [-5, -2, 9, 24], [-13, 10, 6.6, 15], [12, -4, 6.8, 14], [2, 11, 7.6, 16], [13, 10, 6.2, 13]];
  function still(S) {}
  function move(t, S) {
    const lit = Math.floor(t * 7 / N), rank = [1, 4, 3, 0, 6, 2, 5];
    const offs = [mod(t * 1.5, 72) - 36, mod(t * 1.5 + 36, 72) - 36];
    const dim = (x, y) => offs.some((c) => Math.hypot((x - y) * 0.7 - c, (x + y) * 0.3) < 8);
    S.box(-20, 20, -20, 20, 0, 7, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 5 ? grassD : z < 2.5 && mod(Math.floor(x + y), 7) < 2 ? rock : mod(Math.floor(x - y) + Math.floor(z) * 3, 13) === 0 ? tan : soil;
      const h = mod(Math.floor(x) * 7 + Math.floor(y) * 13, 29);
      const c = h < 3 ? grassL : h < 11 ? grass : grass;
      return dim(x, y) ? grassD : h < 3 ? grassL : h < 5 ? grassD : c;
    });
    hills.forEach(([x, y, r, h], i) => {
      const on = rank[i] === lit;
      const mat = (lx, ly, lz) => {
        const shaded = dim(lx, ly);
        const k = mod(Math.floor(lx) * 3 + Math.floor(ly) * 5 + Math.floor(lz) * 7, 9);
        if (lz < 9) return shaded ? grassD : k < 3 ? grassL : grass;
        if (shaded) return on ? goldD : soil;
        return on ? (k === 0 ? goldD : goldH) : k === 0 ? tan : brown;
      };
      S.cyl(x, y, 7, 7 + h * 0.55, r, r * 0.56, brown, mat);
      S.cyl(x, y, 7 + h * 0.55, 7 + h * 0.82, r * 0.56, r * 0.28, brown, mat);
      S.ell(x, y, 7 + h * 0.82, r * 0.29, r * 0.29, h * 0.14, brown, mat);
    });
    for (const [x, y] of [[-3, 17], [16, 2], [8, 17], [-18, -1], [9, 3]]) S.ell(x, y, 8, 2.2, 2.2, 2, bush);
    for (const [x, y, z, k] of [[-13, 4, 35, 1], [6, -16, 37, -1]]) {
      const s = 2.4 * Math.sin(t / N * TAU) * k;
      S.ell(x + s, y - s, z, 3.4, 6, 2, cloud); S.ell(x + s, y - s + 2, z + 1.6, 2.6, 3.2, 2.6, cloud); S.ell(x + s, y - s - 2.5, z + 1, 2.2, 2.6, 2, cloud);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return cone_hills_iso;
},
function(){
const wave_sandstone_iso = (() => {
  // 波打つ縞の砂岩谷　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 50;
  K = 0.9;
  const cols = ["#fff3dc", "#ffab48", "#f47a24", "#e8c08a", "#b4481c", "#ffab48", "#f6e2bc", "#f47a24", "#73402a", "#ffab48"].map((c) => ramp(c, 0.45));
  const lighter = ["#ffffff", "#ffd27a", "#ff9c48", "#fff09a", "#e0682c", "#ffd27a", "#ffffff", "#ff9c48", "#a0633a", "#ffd27a"].map((c) => ramp(c, 0.3));
  const sand = ramp("#e8c08a", 0.4), sandD = ramp("#c98f57");
  const cw = ink("#fff3dc"), cy = ink("#e8c08a"), co = ink("#ffcb3d"), cx = ink("#c98f57"), cz = ink("#73402a");
  const back = (x, y) => {
    const edge = -4 + 5 * Math.sin(x * 0.2 + 0.5);
    if (y < edge) return 33 + 2.5 * Math.sin(x * 0.3) - Math.max(0, x - 6) * 1.1 - Math.max(0, y - edge + 3) * 1.4;
    if (x < -13 + 3 * Math.sin(y * 0.35)) return 30 + 2 * Math.sin(y * 0.4);
    return 0;
  };
  const front = (x, y) => (y > 11 + 3 * Math.sin(x * 0.22 + 2) ? 12 + 3 * Math.sin(x * 0.3 + 1) - Math.max(0, x - 8) * 0.6 : 0);
  function still(S) {
    S.box(-19, 19, -19, 19, 0, 4, sandD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (mod(Math.floor(x + 3 * Math.sin(y * 0.3)), 7) === 0 || mod(Math.floor(x) * 5 + Math.floor(y) * 7, 13) === 0 ? sandD : sand) : mod(z + Math.sin(x * 0.4 + y * 0.4), 2) < 1 ? sandD : cols[4]));
  }
  function move(t, S) {
    const beam = t / N * 72 - 18;
    const strata = (x, y, z) => {
      const v = z + 3.4 * Math.sin((x + y) * 0.2) + 1.6 * Math.sin(x * 0.4 - y * 0.3);
      const k = mod(Math.floor(v / 2.7), cols.length);
      const d = Math.abs(x + z * 0.4 - beam - 6);
      return d < 4.5 && (d < 3 || mod(Math.floor(x) + Math.floor(z), 2) === 0) ? lighter[k] : cols[k];
    };
    S.field(-19, 19, -19, 19, 4, 38, back, sand, strata);
    S.field(-19, 19, -19, 19, 4, 18, front, sand, strata);
    // さらさら落ちる砂
    const x0 = -1, y0 = -4 + 5 * Math.sin(x0 * 0.2 + 0.5) + 1.6;
    for (let z = 30; z >= 6; z--) {
      const v = mod(z + t * 2, 8), y = y0 + (30 - z) * 0.05;
      S.dot(x0, y, z, v < 2 ? cw : v < 5 ? cy : co, 8);
      S.dot(x0 - 1, y, z, cz, 8);
      if (v > 3) S.dot(x0 + 1, y, z, cx, 8);
      S.dot(x0 + 2, y, z, cz, 8);
    }
    S.cyl(x0, y0 + 2.5, 4, 8, 5, 0.6, sand);
    for (let i = 0; i < 6; i++) {
      const k = mod(t + i * 4, 12), dir = i % 2 ? 1 : -1;
      S.dot(x0 + dir * (2 + k * 0.6), y0 + 3 - dir * (k * 0.4), 5 + k * (12 - k) / 9, k % 3 ? cw : co, 10);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return wave_sandstone_iso;
},
function(){
const sinking_platform_iso = (() => {
  // 乗ると沈む石の足場　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 45;
  const water = ramp("#2f83c6"), deep = ramp("#24508f"), ripple = ramp("#66bdea"), bright = ramp("#bfeaff", 0.3);
  const stone = ramp("#858398"), stoneD = ramp("#5b576b"), top = ramp("#b4b5c6"), moss = ramp("#57a844"), mossL = ramp("#93cf52"), mossD = ramp("#2f7a3f");
  const cW = ink("#ffffff"), cE = ink("#bfeaff"), cD = ink("#66bdea");
  function still(S) {}
  function move(t, S) {
    let d = 0;
    if (t >= 8 && t < 16) d = (1 - Math.pow(1 - (t - 7) / 8, 2)) * 8;
    else if (t >= 16 && t < 24) d = 8 + (t === 17 || t === 18 ? -1 : 0);
    else if (t >= 24 && t < 44) d = 8 * (1 + Math.cos((t - 23) / 21 * Math.PI)) / 2;
    const dz = -d + (t < 8 ? 0.7 * Math.sin(t / 8 * Math.PI) : 0);
    const zw = 8;
    S.cyl(0, 0, 0, zw, 24, 24, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > zw - 1.5 ? ripple : deep;
      const r = Math.hypot(x, y);
      if (r > 22.5) return ripple;
      for (let k = 0; k < 3; k++) {
        const u = t - 10 - k * 7;
        if (u >= 0 && u < 24 && Math.abs(r - (14 + u * 0.42)) < 0.8 && (u <= 14 || mod(Math.atan2(y, x) * 8, 2) < 1.3)) return u < 9 ? bright : ripple;
      }
      if (Math.abs(r - 16) < 0.6 && mod(Math.atan2(y, x) * 6 + t * TAU / 16, 2) < 1.2) return ripple;
      const v = mod(x + 3 * Math.sin(y * 0.8 + t / N * TAU) + y * 5, 17);
      return v < 2.5 && mod(y, 3) < 1 ? ripple : r < 15 && d > 1 ? deep : water;
    });
    // 苔むした丸い石板
    const z1 = 20 + dz, patch = [[-6, -7, 5.4], [3, -10, 4.6], [9, 2, 4], [-9, 5, 3.6], [2, 7, 4.2]];
    S.pop(true);
    S.cyl(0, 0, zw - 1, z1 - 2, 13, 13, stone, (x, y, z) => {
      if (z < zw + 0.9) return bright;
      const a = Math.atan2(y, x);
      if (mod(a * 6 + (z - z1 > -6 ? 0.5 : 0), 2.4) < 0.18 || Math.abs(z - z1 + 6) < 0.5) return stoneD;
      for (const [mx, my, mr] of patch) if (Math.hypot(x - mx * 1.2, y - my * 1.2) < mr && z > z1 - 5 - mod(Math.floor(a * 9) * 7, 5)) return mossD;
      return stone;
    });
    S.cyl(0, 0, z1 - 2, z1, 13, 12, top, (x, y, z, nx, ny, nz) => {
      for (let i = 0; i < patch.length; i++) {
        const [mx, my, mr] = patch[i];
        if (Math.hypot(x - mx, y - my) < mr + mod(Math.floor(x) * 7 + Math.floor(y) * 3, 5) * 0.25 - 0.5) return mod(Math.floor(x + y) + i, 5) === 0 ? mossL : moss;
      }
      if (Math.abs(x - y * 0.5 - 2) < 0.6 && y > -2 && y < 5) return stoneD;
      return Math.hypot(x, y) > 10.8 ? top : stone;
    });
    S.pop(false);
    // しぶきと泡
    if (t >= 11 && t < 22) {
      const u = t - 11;
      for (const [a, v] of [[2.3, 0.45], [-0.75, 0.45], [1.4, 0.3], [0.2, 0.3]]) {
        const r = 14 + u * 0.6, x = r * Math.cos(a), y = r * Math.sin(a), z = zw + u * (11 - u) * v;
        S.dot(x, y, z, cW, 6); S.dot(x, y, z - 1, cE, 6); S.dot(x + 1, y - 1, z, cD, 6);
      }
    }
    if (t >= 22 && t < 42) {
      for (const [x, y, o] of [[-10, 17, 0], [18, -8, 7], [8, 17, 12]]) {
        const k = (t + o) % 10;
        if (k < 6) { S.dot(x, y, zw + 1 + (k >> 1), cE, 2); if (k > 2) S.dot(x + 1, y, zw + 1 + (k >> 1), cW, 2); }
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return sinking_platform_iso;
},
function(){
const thunder_cloud_floor_iso = (() => {
  // 帯電した雷雲の床　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 45;
  K = 0.89;
  const dark = ramp("#35354f", 0.4), mid = ramp("#4d4f70"), grey = ramp("#686c90"), pale = ramp("#8f95b8"), hotM = ramp("#8d8cb0"), hotP = ramp("#c8cbe4"), small = ramp("#565878");
  const cW = ink("#ffffff"), cP = ink("#fff09a"), cO = ink("#ffcb3d"), cN = ink("#cf8d1e");
  function still(S) {}
  function move(t, S) {
    const ph = t / N * TAU, puff = Math.sin(ph * 2), burst = t % 16, hot = burst >= 9 && burst < 14;
    const lumps = [[-13, -7, 7.6], [-5, -13, 8], [-13, 5, 7.4], [-6, -3, 9], [3, -10, 7.6], [-3, 11, 8], [6, 1, 9], [12, -7, 6.8], [6, 12, 7.4], [14, 6, 7], [-14, 14, 5]];
    lumps.forEach(([x, y, r], i) => {
      const g = puff * (i % 2 ? 0.8 : -0.5);
      S.ell(x, y, 16, r + g, r + g, r * 0.72 + g * 0.6, mid, (lx, ly, lz) => (lz > 20 ? (hot ? hotM : grey) : lz < 14 ? dark : mid));
    });
    // 平たい上面
    S.cyl(0, 0, 19, 22, 15, 14, hot ? hotM : grey);
    // 縁と上面のもくもく
    for (let i = 0; i < 13; i++) {
      const a = i / 13 * TAU, g = Math.sin(ph * 2 + i * 2.1) * 0.7;
      S.ell(14.2 * Math.cos(a), 14.2 * Math.sin(a), 20.4 + g * 0.6, 4.6 + g, 4.6 + g, 3 + g * 0.5, hot ? hotM : grey);
    }
    for (const [x, y, r] of [[-7, -6, 5], [5, -7, 4.4], [-6, 6, 4.2], [6, 4, 5.4]]) {
      S.ell(x, y, 21.6 + puff * 0.4, r, r, 2.4, hot ? hotP : pale);
    }
    // 内部を走る稲妻
    const zig = (pts, seed, c, glow) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const j = ((seed * 7 + i * 5) % 7) - 3, m = [(a[0] + b[0]) / 2 + j * 0.6, (a[1] + b[1]) / 2 - j * 0.6, (a[2] + b[2]) / 2 + j * 0.5];
        for (const [p, q] of [[a, m], [m, b]]) {
          if (glow) S.line([p[0], p[1], p[2] - 1], [q[0], q[1], q[2] - 1], glow, 14);
          S.line(p, q, c, 14);
        }
      }
    };
    const s = Math.floor(t / 4);
    zig([[-9, 17, 16], [-1, 17, 18], [6, 16, 15], [11, 12, 17], [16, 6, 15]], s, cO, hot ? cN : null);
    zig([[16, 6, 17], [17, -1, 16], [15, -7, 18]], s + 3, cO, hot ? cN : null);
    if (s % 2 === 0) zig([[0, 17, 18], [1, 18, 13], [4, 17, 10]], s + 1, cN, null);
    else zig([[15, 9, 17], [16, 9, 13], [14, 11, 10]], s + 2, cN, null);
    // 表面への放電
    if (hot) {
      const n = Math.floor(t / 16);
      [[[-8, 4], [8, -5]], [[-1, -8], [9, 6]], [[-9, -4], [2, 8]]][n].forEach(([x, y], i) => {
        const len = burst < 11 ? 12 : 16;
        let p = [x, y, 22.6];
        for (let k = 1; k <= 4; k++) {
          const j = ((k + i + burst) % 2 ? 1.8 : -1.8) * (k < 4 ? 1 : 0.4);
          const q = [x + j, y - j, 22.6 + len * k / 4];
          S.line([p[0] + 0.6, p[1] - 0.6, p[2]], [q[0] + 0.6, q[1] - 0.6, q[2]], cO, 6);
          S.line([p[0] - 0.6, p[1] + 0.6, p[2]], [q[0] - 0.6, q[1] + 0.6, q[2]], cO, 6);
          S.line(p, q, cW, 7);
          p = q;
        }
        S.spark(x, y, 23, 2, cP);
        S.dot(p[0] - 3, p[1] + 3, p[2] - 2, cO, 6); S.dot(p[0] + 3, p[1] - 3, p[2] - 1, cP, 6);
      });
      const bx = [-2, 8, 3][n];
      const pts = [[bx, 16 - bx * 0.3, 12], [bx - 3, 18 - bx * 0.3, 6], [bx + 1, 16 - bx * 0.3, 5], [bx - 2, 18 - bx * 0.3, -3]];
      for (let i = 0; i < 3; i++) {
        S.line([pts[i][0] + 0.7, pts[i][1] - 0.7, pts[i][2]], [pts[i + 1][0] + 0.7, pts[i + 1][1] - 0.7, pts[i + 1][2]], cO, 6);
        S.line(pts[i], pts[i + 1], cP, 7);
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const x = -10 + (i * 13 + t * 2) % 21, y = -9 + (i * 7) % 19;
        if ((t + i) % 4 < 2) { S.dot(x, y, 25, cO, 4); S.dot(x + 1, y, 26, cP, 4); }
      }
    }
    // 小さな浮き雲
    for (const [x, y, k] of [[15, 17, 1], [14, -12, -1]]) {
      const s2 = 1.6 * Math.sin(ph) * k;
      for (const [u, z, r] of [[-4.4, 1.6, 2.6], [-1.4, 3.4, 3.4], [2.2, 2.6, 3], [4.8, 1.2, 2.2], [0.5, 1, 3.2]]) S.ell(x + s2 + u * 0.7, y - s2 - u * 0.7, z, r, r, r * 0.85, small);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return thunder_cloud_floor_iso;
},
function(){
const cipher_machine_iso = (() => {
  // 歯車式の暗号機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 50;
  K = 0.95;
  const wood = ramp("#a0633a"), woodD = ramp("#73402a"), woodL = ramp("#c98f57"), panel = ramp("#3a3648", 0.4);
  const brass = ramp("#ffcb3d"), brassD = ramp("#cf8d1e"), steel = ramp("#b4b5c6"), keyTop = flat("#3a3648"), keyOn = ramp("#fff09a", 0.3), ivory = flat("#dfe2ec");
  const ivoryR = ramp("#dfe2ec");
  const lampOff = ramp("#3a3648"), lampOn = flat("#fff09a"), core = flat("#ffffff"), hub = flat("#4a2418");
  const cP = ink("#fff09a");
  const lampPos = [];
  for (let i = 0; i < 8; i++) lampPos.push([-10.5 + (i % 4) * 7, i < 4 ? 28 : 20.6]);
  function still(S) {
    const grain = (x, y, z) => (mod(Math.floor(z * 5 + Math.sin((x + y) * 0.3) * 3), 9) === 0 ? woodD : wood);
    S.box(-18, 18, -13, 18, 0, 3, woodD);
    S.box(-17, 17, -12, 17, 3, 11, wood, grain);
    S.box(-17, 17, -12, 17, 11, 12, woodL, (x, y, z, nx, ny, nz) => (nz > 0.5 && y < 3 && y > -10 && Math.abs(x) < 15.5 ? panel : woodL));
    // 開いた蓋
    S.box(-17, 17, -16, -12, 8, 33, wood, (x, y, z, nx, ny, nz) => (ny > 0.5 ? (Math.abs(x) < 15 && z > 16 && z < 31.6 ? panel : woodD) : grain(x, y, z)));
    // 角の金具
    for (const x of [-16.4, 16.4]) for (const z of [4.4, 9.6]) S.box(x - 1.4, x + 1.4, 15.6, 17.4, z - 1.4, z + 1.4, brass);
    S.box(-2.5, 2.5, 16.8, 17.6, 6, 9, brassD);
  }
  function move(t, S) {
    const step = Math.floor(t / 8), k = t % 8, down = k >= 1 && k < 5;
    const seq = [2, 6, 0, 4, 7, 1], glow = down ? seq[step % 6] : -1;
    lampPos.forEach(([x, z], i) => {
      const on = glow === i;
      S.ell(x, -12, z, 3, 1.4, 3, on ? brass : brassD, (lx, ly, lz) => {
        const d = Math.hypot(lx - x, lz - z);
        if (d > 2.1) return on ? brass : brassD;
        if (on) return d < 0.9 ? core : lampOn;
        return lx - x - (lz - z) < -1.4 ? steel : lampOff;
      });
      if (on && k < 4) for (const [dx, dz] of [[-4.4, 0], [4.4, 0], [0, 4.4], [-3.2, 3.2], [3.2, 3.2]]) S.dot(x + dx, -10.6, z + dz, cP, 8);
    });
    // 三つの刻み歯車
    const turn = t / N * TAU / 8;
    [[-11, -3.5, 6], [0.5, -3.5, -3], [12, -3.5, 2]].forEach(([x, y, sp], i) => {
      const rot = turn * sp, tone = i === 1 ? brassD : brass;
      S.cyl(x, y, 12, 14.6, 5.6, 5.6, tone, (lx, ly, lz, nx, ny, nz) => {
        const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - rot;
        if (d > 4.1 && Math.cos(a * 8) < 0.1) return null;
        if (d < 1.2) return hub;
        if (nz > 0.5 && d > 1.8 && d < 3.4 && Math.cos(a * 4) > 0.35) return panel;
        return tone;
      });
      S.cyl(x, y, 14.6, 16, 1.4, 1.4, steel);
    });
    // 丸い鍵盤
    const pressed = [1, 7, 4, 0, 8, 6][step % 6];
    let id = 0;
    for (const [y, n, x0] of [[7, 5, -13], [14, 4, -9.5]]) {
      for (let i = 0; i < n; i++, id++) {
        const x = x0 + i * 6.8, on = down && id === pressed, z = on ? 12.4 : 14.4;
        S.cyl(x, y, 12, z, 0.8, 0.8, steel);
        S.pop(true);
        S.cyl(x, y, z, z + 1.4, 2.4, 2.4, on ? keyOn : ivoryR, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && Math.hypot(lx - x, ly - y) < 1.5 ? (on ? keyOn : keyTop) : on ? keyOn : ivoryR));
        S.pop(false);
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return cipher_machine_iso;
},
function(){
const pen_plotter_iso = (() => {
  // ペンプロッター　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 43;
  K = 0.89;
  const body = ramp("#b4b5c6"), bodyD = ramp("#858398"), paper = ramp("#fff3dc", 0.3), rail = ramp("#dfe2ec"), dark = ramp("#5b576b"), head = ramp("#2f83c6"), headD = ramp("#24508f"), red = ramp("#d02432");
  const pink = flat("#b8386c"), blue = flat("#2f83c6"), ghostP = flat("#ffd9e2"), ghostB = flat("#bfeaff"), green = flat("#d2ee8a"), greenD = flat("#57a844"), mark = flat("#35a39a"), tip = ink("#251728");
  const curve = (u) => { const a = u * TAU, r = 5 + 8 * Math.abs(Math.cos(a * 3)); return [r * Math.cos(a), r * Math.sin(a)]; };
  const inner = (u) => { const a = u * TAU, r = 3 + 1.8 * Math.cos(a * 6); return [r * Math.cos(a), r * Math.sin(a)]; };
  const path = (u) => (u < 0.75 ? curve(u / 0.75) : inner((u - 0.75) / 0.25));
  // 紙の各マスに「何番目に描かれるか」を記録
  const order = new Map();
  for (let i = 0; i <= 720; i++) {
    const p = path(i / 720), key = Math.round(p[0]) + "," + Math.round(p[1]);
    if (!order.has(key)) order.set(key, i / 720);
  }
  function still(S) {
    S.box(-19, 19, -18, 18, 0, 5, body, (x, y, z, nx, ny, nz) => (nz > 0.5 ? body : z < 1.4 ? dark : bodyD));
    for (const x of [-17, 17]) {
      S.box(x - 1.3, x + 1.3, -17, 17, 5, 7.4, rail);
      for (const y of [-17, 17]) S.box(x - 2, x + 2, y - 1.4, y + 1.4, 5, 8.4, dark);
    }
    S.cyl(14, 18, 2, 3, 0.1, 0.1, dark);
  }
  function move(t, S) {
    const prog = mod(t + 20, N) / N;
    S.box(-14.5, 14.5, -15.5, 15.5, 5, 5.8, paper, (x, y) => {
      const o = order.get(Math.round(x) + "," + Math.round(y));
      if (o !== undefined) return o <= prog ? (o < 0.75 ? pink : blue) : o < 0.75 ? ghostP : ghostB;
      if (Math.abs(Math.abs(x) - 12) + Math.abs(Math.abs(y) - 13) < 1.2) return mark;
      return paper;
    });
    // 操作ボタン
    for (let i = 0; i < 4; i++) {
      const x = -13 + i * 5;
      S.box(x, x + 3, 17.8, 19, 1.8, 3.8, i === Math.floor(t / 6) % 4 ? green : dark);
    }
    S.ell(13, 18, 2.8, 2, 1.6, 2, red);
    // レールの上を走るペン台
    const [hx, hy] = path(prog);
    for (const x of [-17, 17]) S.box(x - 2.2, x + 2.2, hy - 4.6, hy - 0.8, 7.4, 13, dark);
    S.box(-17, 17, hy - 3.8, hy - 1.6, 10.6, 13, rail);
    S.pop(true);
    S.box(hx - 3, hx + 3, hy - 4.6, hy - 0.2, 9.4, 16, head);
    S.box(hx - 2, hx + 2, hy - 3.8, hy - 1, 16, 18, dark);
    S.chain([[hx, hy - 0.6, 14], [hx, hy, 8]], 1.4, 1.2, red);
    S.cyl(hx, hy, 5.8, 8, 0.3, 1.1, headD);
    S.pop(false);
    S.dot(hx, hy, 6, tip, 30);
    S.dot(hx + 1.6, hy - 0.2, 14.4, ink(t % 8 < 4 ? "#d2ee8a" : "#57a844"), 6);
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return pen_plotter_iso;
},
function(){
const ham_radio_iso = (() => {
  // アマチュア無線機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 42, OY = 48;
  const face = ramp("#dfe2ec", 0.46), caseC = ramp("#858398"), caseD = ramp("#5b576b"), black = ramp("#3a3648", 0.45), grey = ramp("#b4b5c6"), red = ramp("#d02432");
  const dialW = flat("#fff3dc"), dialZ = flat("#f6e2bc"), tick = flat("#4a2418"), tickR = flat("#d02432"), scope = flat("#1d4a38"), wave = flat("#93cf52"), waveL = flat("#d2ee8a"), ledOn = flat("#93cf52"), ledOff = flat("#2f7a3f");
  const cH = ink("#57a844"), cI = ink("#93cf52"), cw = ink("#3a3648"), cw2 = ink("#5b576b");
  function still(S) {
    for (const x of [-16, 16]) for (const y of [-7, 6]) S.box(x - 2, x + 2, y - 1.6, y + 1.6, 0, 2.4, black);
    S.box(-20, 20, -9, 8, 2.4, 24, caseC, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x - 4) < 11 && Math.abs(y + 1) < 5 && mod(Math.floor(x), 3) === 0 ? caseD : grey) : caseC));
    S.cyl(16, -5, 24, 27, 1.8, 1.4, black);
    S.chain([[16, -5, 27], [16, -5, 45]], 0.9, 0.8, grey);
    S.ell(16, -5, 46, 2, 2, 2, red);
  }
  function move(t, S) {
    const ph = t / N * TAU;
    const na = 0.62 * Math.sin(ph * 2) + 0.24 * Math.sin(ph * 6 + 1);
    // 前面パネル（メーターと波形）
    S.box(-19, 19, 8, 9, 3.6, 22.6, face, (x, y, z) => {
      if (x > -17 && x < -2) {
        if (z > 13 && z < 21.6) {
          if (x < -16 || x > -3 || z < 13.9 || z > 20.8) return black;
          const dx = x + 9.5, dz = z - 13.4, r = Math.hypot(dx, dz);
          const along = dx * Math.sin(na) + dz * Math.cos(na);
          if (along > 0 && along < 6.6 && Math.abs(dx * Math.cos(na) - dz * Math.sin(na)) < 0.65) return tickR;
          if (r < 1.6) return black;
          if (r > 5.6 && r < 6.8 && mod(Math.atan2(dx, dz) * 6, 1.4) < 0.6) return dx > 2.5 ? tickR : tick;
          return z > 18 ? dialW : dialZ;
        }
        if (z > 4.8 && z < 11.8) {
          if (x < -16 || x > -3 || z < 5.6 || z > 11) return black;
          const w = 8.3 + 2 * Math.sin((x + 16) * 0.95 - ph * 4) * (0.45 + 0.55 * Math.sin((x + 16) / 13 * Math.PI));
          return Math.abs(z - w) < 0.55 ? waveL : Math.abs(z - w) < 1.1 ? wave : scope;
        }
      }
      if ((Math.abs(x) > 17.4) && (z < 5.4 || z > 20.8)) return black;
      return face;
    });
    // 大きな選局つまみ
    const ka = ph + Math.sin(ph) * 0.6;
    const knob = (x, z, r, y1, mat, notch) => S.fpr(9, y1, Array.from({ length: 16 }, (_, i) => [x + r * Math.cos(i * TAU / 16), z + r * Math.sin(i * TAU / 16)]), mat, notch);
    S.pop(true);
    knob(7, 13.4, 8, 10.4, black, (x, y, z) => (y > 10 && Math.hypot(x - 7, z - 13.4) > 6.2 && Math.cos((Math.atan2(z - 13.4, x - 7) + ka) * 12) > 0.3 ? grey : black));
    knob(7, 13.4, 5.6, 13.4, grey, (x, y, z) => {
      const dx = x - 7 - 3.2 * Math.cos(2.3 - ka), dz = z - 13.4 - 3.2 * Math.sin(2.3 - ka);
      return y > 13 && Math.hypot(dx, dz) < 1.4 ? black : grey;
    });
    for (const [x, z, c] of [[16.4, 17.4, red], [16.4, 8, caseD]]) knob(x, z, 2.2, 11.4, c);
    S.pop(false);
    S.box(0, 3.4, 9, 9.8, 3.8, 5.4, t % 12 < 7 ? ledOn : ledOff);
    S.box(12, 15, 9, 9.8, 3.8, 5.4, red);
    // 手持ちマイクと巻きコード
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, x = 13 - u * 17 + Math.sin(i * 1.3) * 1.3, y = 9.6 + Math.sin(u * Math.PI) * 9 + u * 6, z = 4 - u * 2.4 + Math.cos(i * 1.3) * 1.2;
      S.dot(x, y, z, cw, 3); S.dot(x + 1, y, z, cw2, 3);
    }
    S.pop(true);
    S.fr([-8.5, 17, 0, 6.4, 4.6], [-8.5, 17, 4.2, 5.4, 3.8], black, (x, y, z, nx, ny, nz) => (nz > 0.5 && mod(Math.floor(x), 2) === 0 && Math.abs(y - 17) < 2.4 && x < -7 ? grey : black), 10);
    S.box(-7, -3.6, 20, 21.6, 1.2, 3.4, red);
    S.pop(false);
    // 電波
    for (let k = 0; k < 3; k++) {
      const r = 3.5 + mod(t / 4 + k * 3, 9);
      for (let a = -0.7; a <= 0.71; a += 1.1 / r) {
        for (const s of [-1, 1]) {
          const u = s * r * Math.cos(a), x = 16 + u * 0.7, y = -5 - u * 0.7, z = 45 + r * Math.sin(a);
          S.dot(x, y, z, r > 8 ? cI : cH, 2);
        }
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return ham_radio_iso;
},
function(){
const diya_lamp_iso = (() => {
  // 素焼きの灯明皿　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 56;
  const clay = ramp("#b4481c"), clayL = ramp("#f47a24"), clayD = ramp("#73402a"), cream = ramp("#fff3dc", 0.34), teal = ramp("#35a39a"), gold = ramp("#ffcb3d"), red = ramp("#d02432");
  const oil = ramp("#cf8d1e"), oilL = ramp("#ffcb3d"), wick = ramp("#f6e2bc"), char0 = flat("#4a2418");
  const pinkP = ramp("#ee6f98"), pinkL = ramp("#ffa9c0"), orP = ramp("#f47a24"), orL = ramp("#ffab48"), mat0 = ramp("#43256b", 0.35), mat1 = ramp("#7244a8");
  const f0 = flat("#b4481c"), f1 = flat("#f47a24"), f2 = flat("#ffab48"), f3 = flat("#ffcb3d"), f4 = flat("#fff09a"), f5 = flat("#ffffff");
  const cO = ink("#ffcb3d"), cS = ink("#ffab48"), cP = ink("#fff09a");
  function still(S) {
    S.cyl(0, 0, 0, 1.6, 23, 23, mat0, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      return nz > 0.5 && r > 19.6 && r < 21 ? mat1 : mat0;
    });
    // 素焼きの皿
    S.cyl(0, 0, 1.6, 4, 7, 7, clayD);
    S.fr([0, 0, 4, 8, 8], [0, 0, 13, 15, 15], clay, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      if (nz > 0.5) {
        if (r > 13.4) return mod(a * 16 / TAU, 1) < 0.4 ? cream : clayL;
        if (r > 11.6) return clayD;
        return Math.hypot(x + 3, y - 4) < 3.6 ? oilL : oil;
      }
      if (z > 11.4) return cream;
      if (z > 7 && z < 10.6) {
        const u = mod(a * 10 / TAU, 1) - 0.5;
        return Math.abs(u) * 9 + Math.abs(z - 8.8) < 1.8 ? gold : teal;
      }
      return clay;
    }, 24);
    S.fr([13, -13, 9, 1.6, 1.6], [14.4, -14.4, 13.4, 3.4, 3.4], clayL, null, 10);
    // 綿芯
    S.chain([[-3, -3, 13.6], [1, 1, 14], [1.4, 1.4, 17]], 1.2, 1, wick);
    S.ell(1.4, 1.4, 17.6, 0.9, 0.9, 1, char0);
  }
  function move(t, S) {
    const ph = t / N * TAU;
    // 炎
    const sway = Math.sin(ph * 3) * 1.4 + Math.sin(ph * 5 + 1) * 0.7, h = 1 + 0.08 * Math.sin(ph * 4);
    S.pop(true);
    const parts = [[20.6, 4.6, f1], [23.6, 5.6, f1], [27, 4.6, f2], [30.4, 3.4, f2], [33.4, 2.3, f1], [36, 1.3, f0], [38, 0.7, f0]];
    parts.forEach(([z, r, m], i) => {
      const u = i / 6, x = 1.4 + sway * u * u * 1.6, y = 1.4 - sway * u * u * 1.6;
      S.ell(x, y, 18 + (z - 18) * h, r, r, r * 1.2, m, (lx, ly, lz) => {
        const d = Math.hypot(lx - ly - (x - y), (lz - (18 + (z - 18) * h)) * 0.8) / r;
        if (i < 4 && d < 0.55) return i < 2 ? (d < 0.3 ? f5 : f4) : f3;
        if (i < 4 && d < 0.95) return i < 3 ? f3 : f2;
        return m;
      });
    });
    S.pop(false);
    S.dot(1.4, 1.4, 19, ink("#2f83c6"), 14); S.dot(2.2, 0.6, 19, ink("#24508f"), 14); S.dot(0.6, 2.2, 19, ink("#24508f"), 14);
    // 光の輪
    const R = 17.6 + 1.4 * Math.sin(ph * 2);
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * TAU;
      if (i % 3 !== 2) S.dot(R * Math.cos(a), R * Math.sin(a), 2.2, i % 6 < 3 ? cO : cS);
      if ((i + Math.floor(t / 3)) % 6 === 0) S.dot((R - 2.6) * Math.cos(a), (R - 2.6) * Math.sin(a), 2.2, cP);
    }
    // 周りの花びら
    [[0.25, pinkP, pinkL], [0.85, orP, orL], [1.55, pinkP, pinkL], [2.35, orP, orL], [3.3, pinkP, pinkL], [-0.8, orP, orL], [-1.6, pinkP, pinkL]].forEach(([a, m, hi], i) => {
      const x = 19.4 * Math.cos(a), y = 19.4 * Math.sin(a);
      S.turn(Rz(a + 0.6 * (i % 2 ? 1 : -1)), [x, y, 2.4]);
      S.ell(x, y, 2.4, 3.8, 2.2, 1.2, m, (lx, ly) => (Math.abs(ly - y) < 0.7 && lx > x - 1 ? hi : m));
      S.end();
    });
    // 火の粉
    for (let i = 0; i < 6; i++) {
      const k = mod(t + i * 8, 24);
      if (k < 18) {
        const u = (i % 2 ? 1 : -1) * (5 + (i >> 1) * 2.4) + Math.sin(k * 0.5);
        S.dot(u * 0.7, -u * 0.7, 26 + k * 0.9, k < 8 ? cO : cS, 4);
        if (k < 8) S.dot(u * 0.7, -u * 0.7, 27 + k * 0.9, cP, 4);
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return diya_lamp_iso;
},
function(){
const chinese_knot_iso = (() => {
  // 赤い吉祥結び　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 67;
  K = 0.93;
  const red = ramp("#d02432"), redL = ramp("#ec3d3c"), redD = ramp("#a3162a"), deep = ramp("#6e0f1e", 0.4), gold = ramp("#ffcb3d"), goldD = ramp("#cf8d1e");
  const jade = ramp("#35a39a"), jadeL = ramp("#8fe0cc", 0.3);
  function still(S) {}
  function move(t, S) {
    const ph = t / N * TAU;
    // 斜め2:1の向きでゆっくり回る
    const spin = Rz(-0.18 + 0.36 * Math.sin(ph));
    const sway = 1.6 * Math.sin(ph);
    const put = (z) => { const k = (64 - z) / 60; S.at(spin, [sway * k, 0, 0]); };
    // 吊り輪と紐
    put(58);
    S.chain(Array.from({ length: 21 }, (_, i) => [4 * Math.cos(i / 20 * TAU), 0, 59 + 3.4 * Math.sin(i / 20 * TAU)]), 1.1, 1.1, red);
    S.chain([[0, 0, 56], [0, 0, 50]], 1.4, 1.4, red);
    S.ell(0, 0, 53, 2.6, 2.6, 2.2, redL);
    // まわりの小さな輪
    put(36);
    const loop = (u, v, r) => S.chain(Array.from({ length: 17 }, (_, i) => [u + r * Math.cos(i / 16 * TAU), 0, v + r * Math.sin(i / 16 * TAU)]), 1.25, 1.25, redL);
    for (const s of [-1, 1]) { loop(s * 15.4, 36, 3.6); loop(s * 9.6, 44.4, 2.8); loop(s * 9.6, 27.6, 2.8); }
    // 菱形の結び目（編み込み）
    S.fpr(-2.6, 2.6, [[0, 20.4], [15.6, 36], [0, 51.6], [-15.6, 36]], red, (x, y, z, nx, ny) => {
      const u = x, v = 36 - z;
      const p = Math.floor((u + v + 40) / 4), q = Math.floor((u - v + 40) / 4);
      const a = mod(u + v + 40, 4), b = mod(u - v + 40, 4);
      const w = (p + q) % 2 === 0 ? a : b;
      if (Math.abs(ny) < 0.5) return mod(u + v, 4) < 1 ? deep : red;
      if (w < 0.9) return deep;
      if (Math.abs(u) + Math.abs(v) > 13.6) return red;
      return w < 2.2 ? redL : w < 3.2 ? red : redD;
    });
    // 中央の金の飾り
    S.pop(true);
    S.ell(0, 0, 36, 3.6, 3.8, 3.6, gold, (x, y, z) => (Math.hypot(x, z - 36) < 1.2 ? redL : gold));
    // 翡翠の玉
    put(17);
    S.chain([[0, 0, 21], [0, 0, 17]], 1.2, 1.2, red);
    S.ell(0, 0, 15.4, 4.6, 4.6, 4.2, jade, (x, y, z) => (Math.hypot(x + 1.6, z - 17) < 1.5 ? jadeL : jade));
    S.pop(false);
    // 房
    const tail = Math.sin(ph - 1.1) * 3.4;
    S.cyl(0, 0, 8.6, 11.4, 3.4, 3, gold, (x, y, z) => (z < 9.6 ? goldD : gold));
    for (let i = 0; i < 5; i++) {
      const u = i / 4, z = 8 - u * 9.6, r = 3.3 + u * 2;
      S.turn(spin, [0, 0, z]);
      S.at(spin, [sway * 0.9 + tail * u * u, -tail * u * u * 0.4, 0]);
      S.cyl(0, 0, z - 2.4, z + 0.4, r + 0.3, r - 0.2, red, (x, y, zz) => {
        const s = mod(Math.atan2(y, x) * 14 / TAU, 1);
        return s < 0.3 ? redD : s > 0.75 ? redL : red;
      });
    }
    S.end();
    const gl = [[-6, 42], [0, 36], [7, 33], [-2, 17], [-9, 35], [3, 46]];
    const i = Math.floor(t / 8);
    put(gl[i][1]);
    S.spark(gl[i][0], 3, gl[i][1], [0, 1, 2, 2, 1, 1, 0, 0][t % 8], ink("#fff09a"));
    S.end();
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return chinese_knot_iso;
}
]);
