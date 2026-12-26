window.pixelBatch("5331-iso",[
function(){
const recycle_station_iso = (() => {
  // 分別回収ステーション　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 52; OX = 43;
  const cols = [C("#3d84cc"), C("#3a9c47"), C("#ffcb3d", 0.55)], lids = [C("#6fbcea", 0.4), C("#72c64f", 0.45), C("#fff09a", 0.5)];
  const hole = F("#14121f"), rim = F("#eef2fa"), leafB = C("#23703f"), red = C("#d02432"), metal = C("#c4cbdc");
  const xs = [-21, -7, 7];
  let shut = 0, glow = false, blink = 0;
  const mouth = (i, u, z) => {
    if (i === 0) return Math.abs(u) < 3.4 && Math.abs(z - 21) < 5 && !(Math.abs(u) > 2.2 && Math.abs(z - 21) > 3.8);
    if (i === 1) return (Math.abs(u) < 1.6 && z >= 22 && z < 27) || (Math.abs(u) < 3.4 && z > 16 && z < 22.5);
    return Math.abs(u) < 5 && Math.abs(z - 22) < 2;
  };

  function still(S) {
    for (let i = 0; i < 3; i++) S.box(xs[i], xs[i] + 13, -8, 8, 0, 3, C("#474662"));
  }

  function move(t, ph, S) {
    const gulp = t >= 15 && t < 21;
    const squash = t >= 15 && t < 18 ? 1 : 0;
    shut = gulp ? (t < 17 ? 1 : t < 19 ? 0.6 : 0.2) : 0;
    glow = t >= 20 && t < 38;
    blink = t % 6;
    xs.forEach((x0, i) => {
      const s = i === 0 ? squash : 0, cx = x0 + 6.5;
      S.box(x0, x0 + 13, -8, 8, 3, 30 - s, cols[i], (x, y, z, nx, ny) => {
        if (ny < 0.5) return;
        const u = x - cx;
        if (mouth(i, u, z)) {
          if (i === 0 && shut > 0 && z > 26 - 10 * shut) return metal;
          return hole;
        }
        if (mouth(i, u * 0.72, (z - 21) * 0.78 + 21)) return rim;
        // 正面の印
        const d = Math.hypot(u, z - 9.5);
        if (i === 1) {
          if (d < 5.2) {
            const leaf = Math.abs(u - (z - 9.5)) < 3.6 && d < 4.2;
            if (leaf) return Math.abs(u - z + 9.5) < 0.8 ? leafB : F(glow ? (blink < 3 ? "#fff09a" : "#bfe877") : "#a6ecd8");
            return F(glow ? "#72c64f" : "#23703f");
          }
        } else if (Math.abs(u) < 3 && z > 6 && z < 13) return Math.floor(z) % 3 === 0 ? cols[i] : rim;
      });
      S.hexa([[x0 - 0.4, -8.4, 30 - s], [x0 + 13.4, -8.4, 30 - s], [x0 + 13.4, 8.8, 30 - s], [x0 - 0.4, 8.8, 30 - s],
        [x0 + 1, -6, 35 - s], [x0 + 12, -6, 35 - s], [x0 + 12, 4, 35 - s], [x0 + 1, 4, 35 - s]], lids[i]);
    });
    if (glow) {
      const k = (t - 20) % 9;
      for (const [u, z] of [[-6, 14], [6, 15], [-7, 5], [7, 4]]) S.spark(u * (1 + k * 0.04), 9, z, k < 4 ? 1 : 0, P("#fff09a"), P("#bfe877"));
    }
    // 投げ込まれる缶
    if (t < 15) {
      const k = t / 15;
      const x = -14.5, y = 21 - 12 * k, z = 30 + 34 * k * (1 - k) - 9 * k * k;
      const flip = (t >> 2) % 2;
      if (flip) {
        S.tube(1, x, z, y - 4.5, y + 4.5, 3.4, 3.4, red, (a, b) => (Math.abs(b - y) > 3 ? metal : undefined));
      } else {
        S.cyl(x, y, z - 4.5, z + 4.5, 3.4, 3.4, red, (a, b, c) => (Math.abs(c - z) > 3 ? metal : Math.abs(c - z) < 1 ? rim : undefined));
      }
      for (let j = 1; j < 4; j++) S.fx(x, y + j + 3, z + j * 1.5, P("#959cb5"));
    } else if (t < 19) {
      S.spark(-19, 11, 28 + (t - 15), 1, WHITE, P("#bfe6ff"));
      S.spark(-9, 10, 27 + (t - 15), 1, WHITE, P("#bfe6ff"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return recycle_station_iso;
},
function(){
const barong_tagalog_iso = (() => {
  // 透かし刺繍のバロン礼服　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 61;
  const cloth = C("#fff0de", 0.36), inner = C("#ecd2b8", 0.38), shadeC = C("#c9a98f", 0.4), white = C("#ffffff", 0.25);
  const gold = F("#cf8d1e"), hi = F("#fff09a"), pure = F("#ffffff"), line = P("#c9a98f"), skin = C("#733828");
  const zt = 46;
  function still() {}

  function move(t, ph, S) {
    const sw = 2 * Math.sin(ph * 2);
    const step = t < 36 ? Math.floor(t / 5) : 7;
    // 袖（肩から斜め下へ）
    for (const s of [-1, 1]) {
      const w = s * sw * 0.4;
      S.ext(1, [[s * 10, zt], [s * 18, zt - 3], [s * 25 + w, 14], [s * 17 + w, 11]], -3, 2.5, s < 0 ? cloth : inner);
      S.ext(1, [[s * 17.2 + w, 16], [s * 25.4 + w, 18.5], [s * 25.8 + w, 13], [s * 17.6 + w, 9.5]], -3.4, 3, cloth);
      S.line([s * 17.5 + w, 3.2, 14], [s * 25 + w, 3.2, 16.5], P("#ffffff"), 1.5);
    }
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.5) return;
      const u = x, ox = z < 18 ? sw * (18 - z) / 18 : 0;
      if (Math.abs(u) < 1.2 && z > 13) return (Math.round(z) % 6 === 0 ? gold : white);
      if (Math.abs(u - 1.8) < 0.6 && z > 13) return F("#c9a98f");
      if (Math.abs(u) < 9.5 && z > 14 && z < zt - 3) {
        for (let k = 0; k < 6; k++) {
          const cz = zt - 7 - k * 4.6;
          for (const cx of [-5.5, 5.5]) {
            const d = Math.abs(u - cx) + Math.abs(z - cz);
            if (d < 2.7) return d < 0.9 ? (k <= step ? gold : F("#c9a98f")) : k > step ? F("#c9a98f") : k === step && t < 36 ? hi : pure;
          }
        }
        return Math.abs(u) > 8.4 ? F("#c9a98f") : inner;
      }
      if (Math.abs(Math.abs(u - ox) - 11) < 0.7 && z < 30) return inner;
      if (z < 3.5) return inner;
    };
    // 身ごろ（裾は揺れる）
    S.ext(1, [[-12.5, 18], [12.5, 18], [12, zt - 8], [11, zt], [-11, zt], [-12, zt - 8]], -4, 3.5, cloth, face);
    S.hexa([[-14 + sw, -4, 0], [14 + sw, -4, 0], [14 + sw, 3.5, 0], [-14 + sw, 3.5, 0], [-12.5, -4, 18], [12.5, -4, 18], [12.5, 3.5, 18], [-12.5, 3.5, 18]], cloth, face);
    // 立ち襟と襟ぐり
    S.box(-4, 4, -3, 2, zt, zt + 0.6, skin);
    S.box(-6, 6, -4.2, -2.2, zt, zt + 6, inner);
    for (const s of [-1, 1]) {
      S.box(s * 5 - 1.4, s * 5 + 1.4, -2.2, 3.6, zt, zt + 4.5, s < 0 ? white : cloth);
      S.line([s * 5, 3.8, zt + 1.5], [s * 1.4, 3.8, zt + 3], line, 2);
    }
    if (t >= 36) {
      const z = 40 - (t - 36) * 2.6;
      S.spark(-6, 5, z, 2, WHITE, P("#fff09a"));
      S.spark(6, 5, z - 4, 1, WHITE, P("#fff09a"));
    } else if (step < 7) S.spark(t % 10 < 5 ? -10 : 10, 5, zt - 7 - step * 4.6, 1, WHITE, P("#fff09a"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barong_tagalog_iso;
},
function(){
const djellaba_iso = (() => {
  // 尖り頭巾のジュラバ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 61;
  const sand = C("#ecd2b8", 0.45), sand2 = C("#c9a98f", 0.45), brown = C("#a4552f", 0.45), navy = C("#2a5298"), lining = C("#fff0de", 0.3);
  const dark = F("#4a2418"), deep = F("#14121f"), g1 = C("#23703f"), g2 = C("#3a9c47"), g3 = C("#72c64f", 0.4);
  const stripe = k => { const m = ((k % 7) + 7) % 7; return m === 0 ? brown : m === 1 ? navy : m < 4 ? sand : sand2; };
  function still() {}

  function move(t, ph, S) {
    const gust = Math.sin(ph * 2);
    const puff = 1.5 + 1.5 * gust;
    const around = (x, y) => Math.round((Math.atan2(y, x) + 4) * 11);
    // 後ろの尖り頭巾
    S.chain([[-1, -3, 34], [-3 - puff * 0.5, -4 - puff * 0.5, 39]], 8.5 + puff * 0.4, 6.5 + puff * 0.3, sand, (x, y, z) => stripe(Math.round(x - y + z * 0.6)));
    S.chain([[-3 - puff * 0.5, -4 - puff * 0.5, 39], [-5 - puff, -5 - puff, 43 + gust], [-8 - puff, -6 - puff, 43 + gust]], 6, 1.2, sand, (x, y, z) => stripe(Math.round(x - y + z * 0.6)));
    S.ball(-9 - puff, -7 - puff, 42.5 + gust, 2.2, C("#cf7f42"));
    // 身ごろ（円すいの長衣。裾がはためく）
    S.cyl(0, 0, 0, 32, 14, 8.5, sand, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (z < 2.2 + 2.2 * gust * Math.sin(a * 3 - ph * 2) + 1.6 * Math.sin(a * 7 - ph * 4)) return null;
      if (z < 6 && Math.sin(a * 6 + gust) > 0.55) return sand2;
      return stripe(around(x, y));
    });
    S.ell(0, 0, 30, 10, 10, 5, sand, (x, y) => stripe(around(x, y)));
    // 袖（左右に開く）
    for (const s of [-1, 1]) {
      const flap = s * gust * 1.5 + puff * 0.4;
      S.chain([[s * 6, -s * 6, 29], [s * 10, -s * 10, 21], [s * (12.5 + flap * 0.5), -s * (12.5 + flap * 0.5), 13 + flap]], 3.4, 4, sand, (x, y, z) => stripe(Math.round((x - y) / 2 + z * 0.3)));
      S.ball(s * (13 + flap * 0.5), -s * (13 + flap * 0.5), 10 + flap, 2.6, brown);
    }
    // 頭巾の開口部
    S.ell(2.5, 2.5, 34, 7.4, 7.4, 7, lining, (x, y, z) => {
      const u = (x - y) * 0.72, v = z - 34;
      if ((x + y) > 7) {
        const d = Math.hypot(u / 6, v / 5.8);
        if (d < 0.6) return deep;
        if (d < 0.9) return dark;
      }
      if ((x + y) < 1) return sand;
    });
    // 胸の組紐
    const P1 = (u, z) => { const r = 14 - 5.5 * z / 32 + 0.6; return [r * 0.71 + u * 0.71, r * 0.71 - u * 0.71, z]; };
    S.path([P1(-4.5, 30), P1(0, 24)], P("#23703f"), 2, 2);
    S.path([P1(4.5, 30), P1(0, 24)], P("#3a9c47"), 2, 2);
    for (let z = 23; z > 15; z--) { S.dot(...P1(z % 4 < 2 ? 0 : 1, z), P("#72c64f"), 2); S.dot(...P1(z % 4 < 2 ? 1 : 0, z), P("#23703f"), 2); }
    S.ball(...P1(0, 24), 2, g2);
    const c = gust * 1.5;
    S.chain([P1(c * 0.6, 15), P1(c * 1.4, 10)], 1.4, 2.4, g2);
    S.ball(...P1(c * 0.5, 16), 2, g3);
    if (gust > 0.4) {
      const k = t % 6;
      for (let i = 0; i < 5; i++) { S.px(5 + k + i, 62, P("#bfe6ff")); S.px(66 + k + i, 36, P("#bfe6ff")); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return djellaba_iso;
},
function(){
const kamishimo_iso = (() => {
  // 武家の裃　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 60; OX = 43;
  const ai = C("#2a5298"), aiD = C("#1d2f5e"), inner = C("#474662", 0.55), white = C("#eef2fa", 0.4), white2 = C("#c4cbdc", 0.4), neck = C("#c9a98f", 0.4);
  const komonP = F("#6fbcea"), hole = F("#14121f");
  function still() {}
  const komon = m => (x, y, z, nx, ny) => {
    const u = Math.round(nx > 0.7 ? y : x), v = Math.round(z);
    if ((u % 4 === 0 && v % 4 === 0) || (((u % 4) + 4) % 4 === 2 && ((v % 4) + 4) % 4 === 2)) return komonP;
    return m;
  };

  function move(t, ph, S) {
    const bow = t < 14 ? 0 : t < 22 ? (t - 13) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 31) / 9 : 0;
    const d = 8 * bow, sk = 4 * bow, drop = 4 * bow;
    // 袴（二股）
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -15 - sk : 1, x1 = s < 0 ? -1 : 15 + sk;
      const tx0 = s < 0 ? -10 : 0, tx1 = s < 0 ? 0 : 10;
      S.hexa([[x0, -8 - sk * 0.5, 0], [x1, -8 - sk * 0.5, 0], [x1, 8 + sk * 0.5, 0], [x0, 8 + sk * 0.5, 0],
        [tx0, -5, 21], [tx1, -5, 21], [tx1, 5, 21], [tx0, 5, 21]], s < 0 ? ai : aiD, komon(s < 0 ? ai : aiD));
    }
    for (const [a, b] of [[-3, -5], [-6, -11], [3, 5], [6, 11]]) S.line([a, 5.2, 20], [b * (1 + sk / 16), 8.2 + sk * 0.5, 1], P(a < 0 ? "#3d84cc" : "#14121f"), 1);
    const Q = (x, y, z) => { const k = Math.max(0, (z - 21) / 24); return [x, y + d * k * 0.9, z - drop * k * 1.8]; };
    const block = (pts, y0, y1, m, pat) => S.hexa([...pts.map(p => Q(p[0], y0, p[1])), ...pts.map(p => Q(p[0], y1, p[1]))], m, pat);
    // 袖口の白小袖
    for (const s of [-1, 1]) {
      block([[s * 10, 40], [s * 16, 37], [s * 18, 24], [s * 11, 23]], -4, 3, s < 0 ? white : white2);
    }
    // 胸元
    block([[-8, 23], [8, 23], [9, 43], [-9, 43]], -4.5, 4, inner);
    for (const s of [-1, 1]) {
      S.path([Q(s * 6, 4.4, 43), Q(0, 4.4, 30), Q(0, 4.4, 27)], P(s < 0 ? "#ffffff" : "#c4cbdc"), 2, 2);
      S.path([Q(s * 4.5, 4.4, 43), Q(0, 4.4, 33)], P("#c9a98f"), 2.2, 2);
    }
    block([[-4, 42], [4, 42], [3, 45], [-3, 45]], -3, 2, neck);
    // 肩衣（張り出した肩）
    for (const s of [-1, 1]) {
      const m = s < 0 ? ai : aiD;
      block([[s * 2, 22], [s * 9, 22], [s * 20, 42], [s * 7, 43]], 3.6, 5.8, m, komon(m));
      block([[s * 7, 43], [s * 20, 42], [s * 19, 43.6], [s * 7, 44.6]], -5, 5.8, m);
      S.path([Q(s * 7, 6, 43), Q(s * 20, 6, 42)], P(s < 0 ? "#6fbcea" : "#3d84cc"), 2);
    }
    // 腰紐
    S.box(-10.6, 10.6, -5.8, 6.2, 20, 23.5, aiD);
    S.box(-4, 4, 6, 7.6, 18.5, 24, ai);
    S.chain([[-2, 8, 19], [-5, 9, 12]], 1.4, 1.4, C("#3d84cc"));
    S.chain([[2, 8, 19], [4, 9, 12]], 1.4, 1.4, ai);
    if (t < 6) S.spark(...Q(-23, 6, 43), t < 3 ? 2 : 3, WHITE, P("#bfe6ff"));
    if (t >= 6 && t < 12) S.spark(...Q(23, 6, 43), t < 9 ? 2 : 3, WHITE, P("#bfe6ff"));
    if (bow === 1) {
      S.spark(-22, 9, 2 + (t % 4), 1, P("#bfe6ff"), P("#6fbcea"));
      S.spark(22, 9, 5 - (t % 4), 1, P("#bfe6ff"), P("#6fbcea"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kamishimo_iso;
},
function(){
const bonnet_ribbon_iso = (() => {
  // 花飾りのボンネット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 54;
  const straw = C("#ffcb3d", 0.6), strawD = C("#cf8d1e", 0.55), strawM = C("#8a5412", 0.45), lin = C("#ecd2b8", 0.4), lin2 = C("#c9a98f", 0.4);
  const h1 = F("#a4552f"), h2 = F("#733828"), h3 = F("#4a2418"), blue = C("#6fbcea", 0.45), blueD = C("#3d84cc"), leaf = C("#3a9c47");
  const petals = [C("#ff9ab0", 0.4), C("#eef2fa", 0.3), C("#8d63b8"), C("#c4527f")], yc = C("#ffcb3d");

  function still(S) {
    // 後ろの山（クラウン）
    S.ell(0, -8, 30, 14, 14, 14, straw, (x, y, z) => {
      if (z > 24 && z < 27 && y > -18) return blueD;
      if ((Math.round(z) + (Math.round(x - y) >> 2)) % 4 === 0) return strawD;
    });
    // つば（顔を囲む丸い円盤）
    S.ell(0, 3, 28, 22, 4.5, 21, straw, (x, y, z, nx, ny) => {
      const r = Math.hypot(x / 22, (z - 28) / 21), a = Math.atan2(z - 28, x);
      if (ny < 0.2 && r > 0.55) return strawD;
      if (r > 0.9) return Math.floor(a * 12) % 2 ? strawM : straw;
      if (r > 0.75) return Math.floor(a * 12 + 1) % 2 ? strawD : straw;
      if (r > 0.64) return r > 0.69 && Math.floor(a * 8) % 2 ? F("#fff0de") : lin;
      const d = Math.hypot(x / 22, (z - 25) / 21);
      if (d < 0.3) return h3;
      if (d < 0.43) return h2;
      if (d < 0.54) return h1;
      return lin2;
    });
  }

  function move(t, ph, S) {
    const untie = t < 12 ? 0 : t < 20 ? (t - 11) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 29) / 8 : 0;
    const flut = Math.sin(ph * 4);
    const k = 1 - untie, ky = 10, kz = 4;
    // あごリボン
    for (const s of [-1, 1]) {
      const m = s < 0 ? blue : blueD;
      const end = [s * (2 + untie * 5), ky, kz - untie * 2];
      S.chain([[s * 18, 6, 21], [s * 15, 9, 13], [s * 8, 11, 7], end], 1.8, 1.8, m);
      S.chain([end, [s * (6 + untie * 5 + flut), ky + 2, 0 - untie], [s * (8 + untie * 5 + flut * 1.5), ky + 2, -2 - untie]], 1.6, 2, m);
      if (k > 0.15) {
        S.ell(s * (2.5 + 6 * k), ky + 1, kz + 0.5, 1 + 5 * k, 2.2, 1 + 3 * k, m, (x, y, z) => (k > 0.5 && Math.hypot(x - s * (3.5 + 6 * k), z - kz - 0.5) < 1.6 * k ? F("#2a5298") : undefined));
      }
    }
    if (k > 0.15) S.ball(0, ky + 2, kz, 3, blue);
    // 小花と葉
    const flower = (x, y, z, m) => {
      for (const [dx, dz] of [[0, 2.8], [-2.7, 0.8], [2.7, 0.8], [-1.7, -2.2], [1.7, -2.2]]) S.ball(x + dx, y, z + dz, 2, m);
      S.ball(x, y + 1.6, z, 1.6, yc);
    };
    for (const [x, z] of [[-15, 40], [0, 45], [15, 40]]) S.ell(x, 7, z, 5, 2, 2.6, leaf);
    flower(-17, 8, 34, petals[0]);
    flower(-9, 8, 43, petals[1]);
    flower(7, 8, 44, petals[2]);
    flower(17, 8, 36, petals[3]);
    if (t % 16 < 6) S.spark(-4 + (t >> 4) * 9, 9, 50, t % 16 < 3 ? 1 : 2, WHITE, P("#fff09a"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bonnet_ribbon_iso;
},
function(){
const agua_fresca_iso = (() => {
  // 大瓶のアグアフレスカ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 61;
  const wood = C("#cf7f42"), glass = C("#bfe6ff", 0.38), glassD = C("#6fbcea", 0.4), red = C("#f0513f", 0.45), redD = C("#d02432", 0.45), redT = C("#ff8a6a", 0.35);
  const ice = F("#ff9ab0"), iceL = F("#eef2fa"), seed = F("#251728"), steel = C("#959cb5", 0.55), water = F("#ffffff");

  function still(S) {
    S.cyl(0, 0, 0, 5, 17, 17, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(Math.hypot(x, y)) % 4 === 0 ? C("#a4552f") : undefined));
  }

  function move(t, ph, S) {
    const dip = (1 - Math.cos(ph)) / 2;
    const surf = 33;
    S.ell(0, 0, 23, 19, 19, 19, glass, (x, y, z) => {
      if (z < 4.5) return null;
      const a = Math.atan2(y, x), lvl = surf + Math.sin(a * 5 + ph * 3) * 0.9;
      if (Math.abs(a - 1.75) < 0.13 && z > 14 && z < 32) return water;
      if (z > lvl) return z < lvl + 1.2 ? F("#ff9ab0") : undefined;
      // 回る氷
      for (let i = 0; i < 4; i++) {
        let d = a - (ph + i * Math.PI / 2);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const zc = 22 + (i % 2) * 5 + Math.sin(ph + i) * 2, u = d * 17, v = z - zc;
        if (Math.abs(u) < 3.6 && Math.abs(v) < 3.6) return u < -2.2 || v > 2.2 ? iceL : ice;
      }
      // 果肉の種
      for (let i = 0; i < 6; i++) {
        let d = a - (-ph + i * Math.PI / 3);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d * 17) < 1 && Math.abs(z - (13 + (i % 3) * 3)) < 1.6) return seed;
      }
      return z < 13 ? redD : z > 30 ? redT : red;
    });
    // 口
    S.cyl(0, 0, 39, 43, 10, 10, glass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        return r > 8 ? F("#eef2fa") : r > 6.6 ? glassD : redT;
      }
      if (z > 41.5) return glassD;
    });
    // 柄杓
    const lz = 45 + 6 * (1 - dip), lx = 2 * Math.sin(ph);
    S.chain([[lx + 2, -2, lz + 1], [lx + 9, -11, lz + 3], [lx + 12, -14, lz + 3]], 1.4, 1.4, wood);
    S.ell(lx, 0, lz, 5.5, 5.5, 4, steel, (x, y, z) => (z > lz ? null : undefined));
    S.cyl(lx, 0, lz - 1, lz, 5.3, 5.3, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - lx, y) < 4 ? redT : undefined));
    S.ring(lx, 0, lz + 0.2, 5.4, P("#eef2fa"), 1);
    if (lz > 48.5) {
      const k = t % 8;
      S.line([lx - 2, 5, lz - 3 - k * 0.8], [lx - 2, 5, lz - 4.5 - k * 0.8], P("#f0513f"), 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agua_fresca_iso;
},
function(){
const bloody_mary_iso = (() => {
  // セロリのブラッディメアリー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 60;
  const tom = C("#d02432", 0.45), tomL = C("#f0513f", 0.4), tomD = C("#a3162a"), glass = C("#bfe6ff", 0.4), salt = C("#eef2fa", 0.3);
  const stem = C("#72c64f", 0.45), leafA = C("#3a9c47"), leafB = C("#23703f"), leafL = C("#bfe877", 0.4), lemon = C("#ffcb3d", 0.45), pith = F("#fff09a");

  function still(S) {
    S.cyl(0, 0, 0, 3.5, 12, 12.5, glass);
  }

  function move(t, ph, S) {
    const sway = Math.sin(ph * 2);
    const swirl = (x, y) => {
      const r = Math.hypot(x, y);
      const v = Math.sin(Math.atan2(y, x) * 2 + r * 0.7 - ph * 4);
      return v > 0.6 ? tomL : v < -0.75 ? tomD : tom;
    };
    // 杯と中身
    S.cyl(0, 0, 3.5, 30, 12.5, 15, tom, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return null;
      const a = Math.atan2(y, x);
      if (Math.abs(a - 1.85) < 0.12 && z > 7 && z < 27) return F("#ffffff");
      if (Math.abs(a - 1.6) < 0.05 && z > 9 && z < 20) return F("#ff8a6a");
      if (z > 28) return tomL;
      const v = Math.sin(a * 3 + z * 0.45 - ph * 4);
      return v > 0.75 ? tomL : v < -0.85 ? tomD : tom;
    });
    // 塩と胡椒の縁
    S.cyl(0, 0, 30, 34, 15.6, 15.6, salt, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && Math.hypot(x, y) < 12.8) return swirl(x, y);
      const h = Math.abs((Math.round(x) * 7 + Math.round(y) * 13 + Math.round(z) * 5) % 11);
      if (h === 0 || h === 5) return F("#474662");
      if (h === 3) return F("#959cb5");
    });
    // セロリ
    const top = [2 + sway, -5, 46];
    S.chain([[1, -3, 33], [1.5 + sway * 0.4, -4, 40], top], 2.8, 2.4, stem);
    S.chain([[-1, -3, 33], [-4 + sway, -4, 41]], 1.6, 1.4, stem);
    S.line([2.5, -0.5, 34], [3 + sway, -2, 44], P("#bfe877"), 4);
    const leaf = (x, y, z, r, m) => {
      S.ell(x, y, z, r, r, r * 0.65, m);
      S.ball(x - r * 0.8, y + r * 0.3, z - 0.5, r * 0.5, m);
      S.ball(x + r * 0.5, y - r * 0.4, z + r * 0.5, r * 0.5, m);
      S.dot(x, y + 1, z + 1, P("#bfe877"), r + 1);
    };
    leaf(-6 + sway * 2, -4, 43, 4.6, leafA);
    leaf(8 + sway * 2, -7, 46 + sway, 5, leafB);
    leaf(1 + sway * 2.6, -6, 49, 4.4, leafL);
    // レモン
    S.tube(0, 14, 34, -12.5, -9.5, 7, 7, lemon, (x, y, z, nx) => {
      if (nx < 0.5) return;
      const dy = y - 14, dz = z - 34, r = Math.hypot(dy, dz);
      if (r > 5.8) return;
      if (r > 4.8 || r < 1) return F("#ffffff");
      return Math.abs(dy) < 0.6 || Math.abs(dz) < 0.6 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 0.7 ? F("#ffcb3d") : pith;
    });
    if (t % 24 < 8) S.spark(13, 6, 24, t % 24 < 4 ? 1 : 2, WHITE, P("#bfe6ff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bloody_mary_iso;
},
function(){
const boza_iso = (() => {
  // 雑穀の冬の飲み物ボザ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 59;
  const plate = C("#c4cbdc", 0.45), plateD = C("#959cb5"), glass = C("#bfe6ff", 0.42), boza = C("#fff09a", 0.42), bozaD = C("#ffcb3d", 0.5), cream = C("#fff0de", 0.3);
  const bean = C("#cf7f42"), bean2 = C("#a4552f"), cin = C("#a4552f", 0.55), cinL = C("#cf7f42"), steel = C("#c4cbdc", 0.55);

  function still(S) {
    // 受け皿
    S.cyl(0, 0, 0, 2.5, 19, 22, plate, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return;
      const r = Math.hypot(x, y);
      return r > 20 ? C("#eef2fa", 0.4) : r > 18.5 ? plateD : undefined;
    });
    // 取っ手
    const h = [];
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 12, r = 13 + Math.cos(a) * 8;
      h.push([r * 0.74, -r * 0.67, 16 + Math.sin(a) * 8]);
    }
    S.chain(h, 2.2, 2.2, glass);
    // 厚手の杯
    S.cyl(0, 0, 2.5, 28, 12, 14.5, boza, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 12.4 ? C("#eef2fa", 0.4) : Math.hypot(x - 2, y + 1) < 7 ? cream : boza;
      const a = Math.atan2(y, x);
      if (z < 7 || z > 25.5) return glass;
      if (Math.abs(a - 1.95) < 0.11) return F("#ffffff");
      if (Math.abs(((a * 4) % 1.6) - 0.5) < 0.22 && z < 21) return bozaD;
    });
    // 炒り豆
    for (const [x, y, m] of [[-7, 3, bean], [-3, 7, bean2], [6, -6, bean], [9, -1, bean2], [4, 7, bean], [-8, -4, bean2]]) S.ell(x, y, 28.5, 2.4, 2.4, 1.6, m);
    for (const [x, y] of [[-4, -2], [1, 3], [5, 1], [8, 4], [-1, 9], [-6, 6], [2, 6], [10, -4], [-3, 1]]) S.dot(x, y, 28.3, P((x & 1) ? "#a4552f" : "#733828"), 1);
    // シナモン
    S.tube(0, 17.5, 4.6, -10, 9, 2.3, 2.3, cin, (x, y, z, nx) => (nx > 0.5 ? (Math.hypot(y - 17.5, z - 4.6) < 1.1 ? F("#4a2418") : cinL) : undefined));
    S.line([-10, 18, 6.8], [9, 18, 6.8], P("#cf7f42"), 2);
  }

  function move(t, ph, S) {
    const up = t < 8 ? 0 : t < 26 ? (t - 8) / 18 : t < 40 ? 1 : 1 - (t - 39) / 9;
    const sz = 29.5 + 18 * up, sx = -1 + up, sy = 1 - up;
    if (up > 0.15) {
      const snap = t >= 31 && t < 40;
      const bottom = snap ? Math.max(28, sz - 6 - (t - 31)) : 28;
      for (let z = bottom; z < sz - 2; z += 1) {
        const k = (sz - z) / (sz - 28);
        const r = k > 0.85 ? 2.2 : k < 0.2 ? 1.8 : up > 0.8 ? 0.8 : 1.2;
        S.ball(sx + Math.sin(k * 3 + ph * 2) * 0.8, sy, z, r, boza);
      }
      if (snap) S.ell(sx, sy, Math.max(29, sz - 8 - (t - 31) * 2), 1.6, 1.6, 2.2, boza);
    }
    S.chain([[sx + 3, sy - 3, sz + 0.5], [sx + 10, sy - 11, sz + 6], [sx + 12, sy - 13, sz + 6]], 1.3, 1.5, steel);
    S.ell(sx, sy, sz, 5.5, 5.5, 3, steel, (x, y, z) => (z > sz ? null : undefined));
    S.cyl(sx, sy, sz - 1, sz, 5.3, 5.3, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - sx, y - sy) < 4 ? boza : undefined));
    // 冷気
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 24) % 48;
      if (k < 30) {
        const x = -16 + i * 4 + Math.round(Math.sin(k / 4));
        S.fx(x, 2, 28 + k / 2, P("#bfe6ff")); S.fx(x + 1, 1, 29 + k / 2, P("#eef2fa"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boza_iso;
},
function(){
const kava_bowl_iso = (() => {
  // 椰子殻のカヴァ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 55;
  const wood = C("#a4552f", 0.55), woodD = C("#733828", 0.5), woodL = C("#cf7f42"), inl = F("#efb066"), dk = F("#4a2418");
  const kava = F("#c9a98f"), kavaL = F("#ecd2b8"), shell = C("#733828", 0.55), shellR = C("#efb066", 0.4), drop = P("#c9a98f");
  const R = 21, rim = 22;

  function still(S) {
    for (const [x, y] of [[-12, 5], [5, -12], [10, 10]]) S.cyl(x, y, 0, 13, 2.6, 4.6, woodD);
    // 木鉢（半球）
    S.ell(0, 0, rim, R, R, 14.5, wood, (x, y, z) => {
      if (z > rim - 1) return null;
      const a = Math.atan2(y, x), u = Math.floor(a * 14);
      if (z > rim - 5 && z < rim - 3) return u % 2 ? dk : inl;
      if (z < rim - 9 && (Math.round(z) % 3 === 0)) return woodD;
    });
    S.cyl(0, 0, rim - 2, rim, R + 0.5, R + 0.5, woodL, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return;
      const r = Math.hypot(x, y);
      if (r < R - 3.5) return Math.hypot(x + 2, y - 3) < 10 ? kavaL : kava;
      if (r < R - 2) return dk;
    });
  }

  function move(t, ph, S) {
    const T = (t + 24) % 48;
    const wave = (r, c) => { if (r < R - 4) S.ring(-1, 2, rim + 0.1, r, P(c), 0.8); };
    if (T >= 22) {
      wave((T - 22) * 0.7 + 2, "#a4552f");
      if (T >= 30) wave((T - 30) * 0.7 + 2, "#fff0de");
    } else if (T < 8) wave(T + 7, "#a4552f");
    // 椰子殻
    const up = T < 8 ? 0 : T < 20 ? (T - 8) / 12 : T < 36 ? 1 : 1 - (T - 35) / 13;
    const x = -1 + up * 1, y = 2 - up * 2, z = rim + 0.5 + 22 * up;
    const tilt = T >= 22 && T < 36 ? 0.18 : 0;
    const top = (px) => z - (px - x) * tilt;
    S.ell(x, y, z, 9.5, 9.5, 8.5, shell, (px, py, pz) => {
      if (pz > top(px) - 0.5) return null;
      if (((Math.round(px) * 3 + Math.round(pz) * 5) % 11 + 11) % 11 === 0) return woodL;
    });
    S.ext(2, Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * 9.5, y + Math.sin(i * Math.PI / 6) * 9.5]), z - 1, z, shellR, (px, py) => {
      const r = Math.hypot(px - x, py - y);
      if (r < 7) return r < 4 ? kavaL : kava;
    });
    // 滴
    if (T >= 14 && T < 40) {
      for (let i = 0; i < 2; i++) {
        const k = (T + i * 5) % 10;
        const dz = z - (i ? 9 : 7) - k * k * 0.22;
        const px = x + (i ? 4 : -6), py = y + (i ? -4 : 7);
        if (dz > rim) S.line([px, py, dz], [px, py, dz - 1.5], drop, 12);
        else S.ring(px, py, rim + 0.2, 2, P("#fff0de"), 1);
      }
    }
    if (T % 24 < 6) S.spark(-16, 12, rim + 6, 1, WHITE, P("#fff09a"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kava_bowl_iso;
},
function(){
const rural_station_summer_iso = (() => {
  // 夏空の無人駅　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ立体描画。画面の各点から視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 座標：x＝右下手前、y＝左下手前、z＝上。画面X＝OX+x-y、画面Y＝OY+(x+y)/2-z
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const layerOf = () => ({ col: new Uint32Array(len), lin: new Uint32Array(len), dep: new Float32Array(len), oid: new Int16Array(len) });
  const base = layerOf(), live = layerOf(), cache = [];
  let buf = live, ready = false, prims = [], lines = [], fxs = [], nextId = 1;
  let OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const P = h => pack(rgb(h));
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, d = 0.5) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const F = h => { const c = P(h); return [c, c, c, c, c]; };
  const OUT = P("#251728"), WHITE = P("#ffffff");
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.55 ? 1 : 0;

  function push(o, bb, mat, pat) { o.bb = bb; o.mat = mat; o.pat = pat; o.id = nextId++; prims.push(o); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  const S = {
    // 凸立体（頂点と面の番号）。傾いた板や屋根に使う
    solid(pts, faces, mat, pat) {
      const c = [0, 0, 0], bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], pl = [];
      for (const p of pts) for (let k = 0; k < 3; k++) {
        c[k] += p[k] / pts.length;
        bb[k * 2] = Math.min(bb[k * 2], p[k]); bb[k * 2 + 1] = Math.max(bb[k * 2 + 1], p[k]);
      }
      for (const f of faces) {
        const a = pts[f[0]], u = sub(pts[f[1]], a), v = sub(pts[f[2]], a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-6) continue;
        n = [n[0] / l, n[1] / l, n[2] / l];
        const q = sub(c, a);
        if (n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > 0) n = [-n[0], -n[1], -n[2]];
        pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
      }
      push({ k: 0, pl }, bb, mat, pat);
    },
    // 8頂点の六面体（下面4点を一周→上面4点を同じ順）
    hexa(pts, mat, pat) { S.solid(pts, [[0, 1, 2], [4, 5, 6], [0, 1, 4], [1, 2, 5], [2, 3, 6], [3, 0, 7]], mat, pat); },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      push({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 多角形を軸方向に押し出す。axis 2:(x,y)を上へ / 1:(x,z)をyへ / 0:(y,z)をxへ
    ext(axis, pts, a0, a1, mat, pat) {
      const n = pts.length, v = [], faces = [];
      for (const a of [a0, a1]) for (const p of pts) v.push(axis === 2 ? [p[0], p[1], a] : axis === 1 ? [p[0], a, p[1]] : [a, p[0], p[1]]);
      faces.push([0, 1, 2], [n, n + 1, n + 2]);
      for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + i]);
      S.solid(v, faces, mat, pat);
    },
    // 円柱・円すい台。axis 2:中心(c1=x,c2=y) / 0:中心(c1=y,c2=z) / 1:中心(c1=x,c2=z)
    tube(axis, c1, c2, a0, a1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      const i = axis === 0 ? 1 : 0, j = axis === 2 ? 1 : 2;
      const bb = [0, 0, 0, 0, 0, 0];
      bb[axis * 2] = a0; bb[axis * 2 + 1] = a1;
      bb[i * 2] = c1 - r; bb[i * 2 + 1] = c1 + r; bb[j * 2] = c2 - r; bb[j * 2 + 1] = c2 + r;
      push({ k: 1, q: [i, j, axis, c1, c2, a0, a1, r0, (r1 - r0) / (a1 - a0)] }, bb, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { S.tube(2, cx, cy, z0, z1, r0, r1, mat, pat); },
    ell(x, y, z, rx, ry, rz, mat, pat) { push({ k: 2, c: [x, y, z], e: [rx, ry, rz] }, [x - rx, x + rx, y - ry, y + ry, z - rz, z + rz], mat, pat); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・棒）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 奥行き判定つきの1px線と点（細部の模様）
    line(a, b, color, bias = 1.5, w = 1) { lines.push([a, b, color, bias, w]); },
    path(pts, color, bias, w) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, bias, w); },
    dot(x, y, z, color, bias = 1.5) { lines.push([[x, y, z], [x, y, z], color, bias, 1]); },
    ring(x, y, z, r, color, bias, a0 = 0, a1 = Math.PI * 2) {
      const n = Math.max(6, Math.ceil(r * (a1 - a0) / 2));
      let p = null;
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, q = [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
        if (p) S.line(p, q, color, bias);
        p = q;
      }
    },
    // 画面座標
    at(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) / 2 - z)]; },
    // 輪郭を付けない光やしぶき（画面座標）
    px(x, y, c) { fxs.push([Math.round(x), Math.round(y), c]); },
    fx(x, y, z, c) { const p = S.at(x, y, z); fxs.push([p[0], p[1], c]); },
    spark(x, y, z, r, c1 = WHITE, c2 = c1) {
      const p = S.at(x, y, z);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? c2 : c1;
        fxs.push([p[0] + k, p[1], c], [p[0], p[1] + k, c]);
      }
    }
  };

  let hs = 0, hx = 0, hy = 0, hz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const A = p.pl;
      for (let i = 0; i < A.length; i += 4) {
        const den = A[i] + A[i + 1] + A[i + 2], num = A[i + 3] - A[i] * X0 - A[i + 1] * Y0;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hx = A[bi]; hy = A[bi + 1]; hz = A[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, o = [X0, Y0, 0], i = q[0], j = q[1], a = q[2], kk = q[8];
      const u = o[i] - q[3], v = o[j] - q[4], w = q[7] + kk * (o[a] - q[5]);
      const A = 2 - kk * kk, B = u + v - kk * w, Cc = u * u + v * v - w * w, D = B * B - A * Cc;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[5] - o[a], zb = q[6] - o[a];
      const n = [0, 0, 0];
      if (sb >= zb) {
        if (zb < Math.max(sa, za)) return false;
        hs = zb; n[a] = 1;
      } else {
        if (sb < Math.max(sa, za)) return false;
        hs = sb;
        const nu = u + hs, nv = v + hs, r = q[7] + kk * (o[a] + hs - q[5]), l = Math.hypot(nu, nv, kk * r) || 1;
        n[i] = nu / l; n[j] = nv / l; n[a] = -kk * r / l;
      }
      hx = n[0]; hy = n[1]; hz = n[2];
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) * ex, ny = (y + hs * ey) * ey, nz = (z + hs * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
      hx = nx / l; hy = ny / l; hz = nz / l;
    }
    return true;
  }

  function raster() {
    const { col, lin, dep, oid } = buf;
    for (const p of prims) {
      const b = p.bb;
      const xa = Math.max(2, Math.floor(OX + b[0] - b[3]) - 1), xb = Math.min(size - 3, Math.ceil(OX + b[1] - b[2]));
      const ya = Math.max(2, Math.floor(OY + (b[0] + b[2]) / 2 - b[5]) - 1), yb = Math.min(size - 3, Math.ceil(OY + (b[1] + b[3]) / 2 - b[4]));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) {
            const q = p.pat(X0 + hs, Y0 + hs, hs, hx, hy, hz);
            if (q === null) continue;
            if (q) r = q;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hx * LX + hy * LY + hz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, bias, w] of lines) {
      const p = [OX + a[0] - a[1], OY + (a[0] + a[1]) / 2 - a[2]], q = [OX + b[0] - b[1], OY + (b[0] + b[1]) / 2 - b[2]];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], id = nextId++;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = Math.round(p[0] + (q[0] - p[0]) * t - 0.01), y = Math.round(p[1] + (q[1] - p[1]) * t - 0.01);
        const d = da + (db - da) * t + bias;
        for (let j = 0; j < w; j++) {
          const yy = y + j;
          if (x < 2 || yy < 2 || x > size - 3 || yy > size - 3) continue;
          const i = yy * size + x;
          if (col[i] && d < dep[i]) continue;
          if (!col[i]) { oid[i] = id; lin[i] = OUT; }
          col[i] = c; dep[i] = Math.max(dep[i], d - bias);
        }
      }
    }
  }

  function compose() {
    const { col, lin, dep, oid } = live;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5, id = oid[i];
          const edge = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d);
          out[i] = edge ? lin[i] : col[i];
        } else {
          out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [x, y, c] of fxs) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c;
  }

  function render(t) {
    if (!ready) {
      buf = base; base.dep.fill(-1e9);
      prims = []; lines = []; fxs = []; nextId = 1;
      still(S);
      raster();
      ready = nextId;
    }
    live.col.set(base.col); live.lin.set(base.lin); live.dep.set(base.dep); live.oid.set(base.oid);
    buf = live; prims = []; lines = []; fxs = []; nextId = ready;
    move(t, t * Math.PI / 24, S);
    raster();
    compose();
    return out.slice();
  }

  OY = 52;
  const grass = C("#72c64f", 0.45), grassL = C("#bfe877", 0.35), soil = C("#a4552f"), gravel = C("#c9a98f", 0.45), sleeper = C("#733828"), rail = F("#eef2fa"), railD = P("#666c85");
  const plat = C("#c4cbdc", 0.45), platT = C("#eef2fa", 0.4), wood = C("#cf7f42"), woodD = C("#a4552f"), dark = F("#4a2418"), roof = C("#d02432"), roofD = C("#a3162a");
  const stem = P("#23703f"), leaf = C("#3a9c47"), petal = C("#ffcb3d", 0.4), seed = C("#733828"), cloud = C("#eef2fa", 0.22), cloudB = C("#bfe6ff", 0.2);
  const R = 17;

  function still(S) {
    // 草地の土台
    S.box(-R, R, -R, R, -4, 0, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return ((Math.floor(x) * 5 + Math.floor(y) * 3) % 11 === 0 ? grassL : grass);
      if (z > -1.3) return grass;
    });
    // 線路と枕木
    S.box(-R, R, 2, 15, 0, 0.8, gravel);
    for (let x = -15; x < R; x += 4.5) S.box(x, x + 2, 3, 14, 0.8, 1.6, sleeper);
    for (const y of [5.5, 11]) S.box(-R, R, y, y + 1.2, 1.6, 2.8, rail, undefined);
    // ホーム
    S.box(-13, 12, -8, 1, 0, 5.5, plat, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (y > -1 && y < 0.2 ? petal : platT) : undefined));
    // 木の待合
    S.box(-8, 5, -9, -6.5, 5.5, 17, wood, (x, y, z, nx, ny) => (ny > 0.5 && Math.floor(x + 20) % 3 === 0 ? woodD : undefined));
    for (const x of [-8, 3.5]) S.box(x, x + 1.6, -6.5, -1.5, 5.5, 16, woodD);
    S.box(-6, 3, -6.5, -4, 8, 9.5, woodD);
    for (const x of [-5.5, 1.5]) S.box(x, x + 1, -5, -4, 5.5, 8, dark);
    S.hexa([[-10, -11, 17], [7, -11, 17], [7, 0.5, 15.5], [-10, 0.5, 15.5], [-10, -11, 19], [7, -11, 19], [7, 0.5, 17.5], [-10, 0.5, 17.5]], roof,
      (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(x + 20) % 3 === 0 ? roofD : undefined));
    // 駅名のない標柱
    S.box(9, 10, -4, -3, 5.5, 13, woodD);
    S.box(8, 11, -4.2, -2.6, 12, 16, platT);
  }

  function move(t, ph, S) {
    const sw = Math.sin(ph);
    // 入道雲
    const puff = (x, y, z, r, m) => S.ball(x, y, z, r, m);
    puff(-12, -2, 21 + sw * 0.6, 4.5 + sw * 0.5, cloudB);
    puff(-12, -7, 26 + sw, 6 + sw * 0.8, cloud);
    puff(-10, -11, 29 + sw, 5.5 + sw, cloud);
    puff(-6, -14, 26 + sw, 5.5 + sw * 0.8, cloud);
    puff(-3, -16, 21, 4.5 + sw * 0.5, cloudB);
    // ひまわり
    const sun = (x, y, h, bend) => {
      const hx = x + bend * 0.7, hy = y - bend * 0.7;
      S.line([x, y, 0], [hx, hy, h], stem, 1, 1);
      S.line([x + 0.7, y - 0.7, 0], [hx + 0.7, hy - 0.7, h], P("#3a9c47"), 1, 1);
      S.ell(x - 1.5, y + 1.5, h * 0.4, 2, 2, 1, leaf);
      S.ell(x + 1.8, y - 1, h * 0.62, 2, 2, 1, leaf);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        S.ball(hx + Math.cos(a) * 2 * 0.71, hy - Math.cos(a) * 2 * 0.71, h + Math.sin(a) * 2.4, 1.4, petal);
      }
      S.ball(hx + 0.7, hy + 0.7, h, 1.9, seed);
    };
    const b = Math.round(Math.sin(ph * 2));
    sun(-14.5, 0, 12, b); sun(-15, -8, 15, -b); sun(11, -13, 13, b); sun(15, -7, 10, -b); sun(14, 0, 8, b);
    // 陽炎
    for (let i = 0; i < 7; i++) {
      const k = (t + i * 7) % 24;
      const x = -13 + i * 4.6, z = 3 + k * 0.35, y = 8 + Math.sin(ph * 6 + k * 0.6 + i) * 0.8;
      S.fx(x, y, z, P("#fff0de")); S.fx(x + 1, y, z, P("#eef2fa"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rural_station_summer_iso;
}
]);
