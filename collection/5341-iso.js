window.pixelBatch("5341-iso",[
function(){
const ice_palace_hall_iso = (() => {
  // 氷の宮殿の大広間　12fps・48コマ（アイソメトリック立体）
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

  OY = 57;
  const floor = C("#6fbcea", 0.5), floorL = C("#bfe6ff", 0.35), wall = C("#2a5298", 0.55), wallD = C("#1d2f5e", 0.5), ice = C("#bfe6ff", 0.45), iceD = C("#3d84cc"), iceL = C("#eef2fa", 0.35);
  const lit = F("#ffffff"), litB = C("#eef2fa", 0.2), carpet = C("#8d63b8"), gem = C("#45c4b0"), dark = F("#1d2f5e");
  const R = 16;

  function still(S) {
    S.box(-R, R, -R, R, -3, 0, floor, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x - y) < 4 && x + y > -16) return Math.abs(x - y) > 2.8 ? C("#c79ae0") : carpet;
        return (Math.floor((x + 32) / 6.4) + Math.floor((y + 32) / 6.4)) % 2 ? floorL : floor;
      }
    });
    // 奥の二面の壁（尖った窓）
    const arch = u => (x, y, z, nx, ny, nz) => {
      const c = u ? y : x, d = ((c + 40) % 10) - 5;
      if (nz > 0.5) return ice;
      if (Math.abs(d) < 2 && z > 6 && z < 23 - Math.abs(d) * 2) return Math.abs(d) < 0.7 ? iceD : dark;
    };
    S.box(-R, -R + 1.5, -R, R, 0, 27, wall, arch(true));
    S.box(-R, R, -R, -R + 1.5, 0, 27, wall, arch(false));
    for (let k = -13; k <= 13; k += 6.5) {
      S.cyl(-R + 0.8, k, 27, 32, 1.8, 0.1, ice);
      if (k > -13) S.cyl(k, -R + 0.8, 27, 32, 1.8, 0.1, ice);
    }
    S.cyl(-R + 1.5, -R + 1.5, 27, 36, 2.6, 0.1, iceL);
    // 階段と氷の玉座（奥の角）
    S.box(-R, -1, -R, -1, 0, 2, floorL);
    S.box(-R, -4, -R, -4, 2, 4, iceL);
    S.box(-R, -7, -R, -7, 4, 6, floorL);
    S.box(-13, -10.5, -13, -7.5, 6, 20, ice);
    S.box(-13, -7.5, -13, -10.5, 6, 20, ice);
    S.box(-10.5, -8, -10.5, -8, 6, 10, iceL);
    S.cyl(-12, -12, 20, 26, 2.6, 0.2, iceL);
    S.cyl(-12, -8.5, 20, 23, 1.6, 0.2, ice);
    S.cyl(-8.5, -12, 20, 23, 1.6, 0.2, ice);
    S.ball(-10.5, -10.5, 18, 1.8, gem);
  }

  function move(t, ph, S) {
    const on = Math.floor(t / 8) % 6;
    // 氷柱の列（左右の壁沿い）
    const spots = [[-11, 12], [-11, 5.5], [-11, -1], [-1, -11], [5.5, -11], [12, -11]];
    spots.forEach(([x, y], i) => {
      const lt = on === i;
      S.cyl(x, y, 0, 2, 3, 3, lt ? litB : iceL);
      S.cyl(x, y, 2, 19, 2, 2, lt ? litB : ice, (px, py, pz) => (lt && Math.abs(pz - (3 + (t % 8) * 2)) < 2.5 ? lit : (px - x) - (py - y) > 1.6 ? iceD : undefined));
      S.cyl(x, y, 19, 21.5, 3, 3, lt ? litB : iceL);
      if (lt) S.spark(x + 1.5, y + 1.5, 4 + (t % 8) * 2, 2, WHITE, P("#bfe6ff"));
    });
    // 粉雪
    for (let i = 0; i < 22; i++) {
      const x = 8 + (i * 23) % 64 + Math.round(Math.sin(ph * 2 + i)), y = 14 + ((i * 17) % 48 + t) % 48;
      if ((i + (t >> 2)) % 7 === 0) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + a, y + b, a || b ? P("#bfe6ff") : WHITE);
      else S.px(x, y, i % 3 ? WHITE : P("#eef2fa"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_palace_hall_iso;
},
function(){
const spaceport_dawn_iso = (() => {
  // 宇宙港の発着台　12fps・48コマ（アイソメトリック立体）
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

  OY = 57;
  const sky = ["#4b2f6b", "#8d63b8", "#c4527f", "#ff8a6a", "#ffcb3d", "#fff09a"].map(F);
  const sun = F("#fff0de"), cloud = F("#ff9ab0"), ridge = F("#4b2f6b");
  const ground = C("#474662", 0.55), runway = C("#2b2a3e", 0.4), soil = C("#3c3f55"), steel = C("#959cb5"), steelD = C("#666c85"), dome = C("#c4cbdc", 0.45);
  const smoke = C("#eef2fa", 0.3), white = C("#eef2fa", 0.45), red = C("#d02432"), flame = F("#fff09a");
  const R = 16;

  function still(S) {
    S.box(-R, R, -R, R, -3, 0, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return;
      if (Math.abs(x - y - 2) < 6 && x + y > -8) return runway;
      return ground;
    });
    // 朝焼けの空を描いた奥の二面
    const paint = side => (x, y, z, nx, ny, nz) => {
      const u = side ? y : x;
      if (nz > 0.5) return sky[0];
      if (!side && Math.hypot(u - 2, z - 9) < 7) return sun;
      if (z < 7 + Math.sin(u * 0.4) * 2 + Math.sin(u * 0.9 + (side ? 2 : 0))) return ridge;
      if ((Math.abs(z - 22) < 1 && Math.abs(u + 4) < 7) || (Math.abs(z - 15) < 1 && Math.abs(u - 8) < 5)) return cloud;
      return sky[z > 29 ? 0 : z > 23 ? 1 : z > 18 ? 2 : z > 13 ? 3 : z > 8 ? 4 : 5];
    };
    S.box(-R, -R + 1, -R, R, 0, 34, sky[0], paint(true));
    S.box(-R, R, -R, -R + 1, 0, 34, sky[0], paint(false));
    // 発射塔
    const tower = (x, y, h) => {
      const P4 = [[0, 0], [5, 0], [5, 5], [0, 5]];
      for (const [a, b] of P4) S.line([x + a, y + b, 0], [x + a, y + b, h], P("#959cb5"), 1);
      for (let z = 0; z < h; z += 6) {
        S.line([x, y + 5, z], [x + 5, y + 5, z + 6], P("#c4cbdc"), 1);
        S.line([x + 5, y + 5, z], [x + 5, y, z + 6], P("#666c85"), 1);
        S.path([[x, y + 5, z + 6], [x + 5, y + 5, z + 6], [x + 5, y, z + 6]], P("#eef2fa"), 1);
      }
      S.box(x, x + 5, y, y + 5, h, h + 2, steelD);
      S.line([x + 2.5, y + 2.5, h + 2], [x + 2.5, y + 2.5, h + 7], P("#c4cbdc"), 1);
    };
    tower(-12, 3, 24);
    tower(3, -12, 18);
    // 格納ドーム
    S.ell(-9, -8, 0, 6, 6, 6, dome, (x, y, z) => (Math.abs(z - 2.5) < 0.8 ? F("#fff09a") : undefined));
  }

  function move(t, ph, S) {
    S.fx(-12 + 2.5, 3 + 2.5, 32, P(t % 12 < 6 ? "#f0513f" : "#6e0f1e"));
    S.fx(5.5, -9.5, 26, P(t % 12 < 6 ? "#f0513f" : "#6e0f1e"));
    // 誘導灯
    for (let i = 0; i < 6; i++) {
      const k = ((i * 8 + t) % 48) / 48;
      const d = -8 + k * 23;
      const c = F(k > 0.5 ? "#fff09a" : "#ffcb3d");
      for (const s of [-5.5, 5.5]) {
        const x = d / 2 + 1 + s, y = d / 2 - 1 - s;
        if (Math.abs(x) < 15.5 && Math.abs(y) < 15.5) S.box(x - 0.9, x + 0.9, y - 0.9, y + 0.9, 0, 1, c);
      }
      const x = d / 2 + 1, y = d / 2 - 1;
      S.line([x, y, 0.2], [x + 1.2, y + 1.2, 0.2], P("#a6ecd8"), 0.5);
    }
    // 上昇する船と白煙
    const rz = 6 + t * 0.6, x = 2, y = 2;
    for (let i = 7; i >= 0; i--) {
      const z = rz - 3 - i * 3.6;
      if (z < 0) continue;
      S.ball(x + Math.sin(i * 2.3 + t * 0.2) * 0.8, y - Math.sin(i * 2.3 + t * 0.2) * 0.8, z, 1.4 + i * 0.42, smoke);
    }
    if (t < 26) {
      S.ell(x - 4, y + 4, 1.5, 3 + t * 0.1, 3 + t * 0.1, 2.2, smoke);
      S.ell(x + 4, y - 4, 1.5, 3 + t * 0.12, 3 + t * 0.12, 2.2, smoke);
    }
    if (t <= 40 || t % 2 === 0) {
      S.cyl(x, y, rz, rz + 10, 2.8, 2.8, white, (a, b, z) => (Math.abs(z - rz - 6) < 1 && a + b > x + y ? F("#2a5298") : undefined));
      S.cyl(x, y, rz + 10, rz + 15, 2.8, 0.1, red);
      for (const s of [-1, 1]) S.chain([[x + s * 2.4, y - s * 2.4, rz + 3], [x + s * 3.8, y - s * 3.8, rz - 1]], 1.2, 0.9, red);
      S.ball(x, y, rz - 1.5, 1.8, flame);
      S.fx(x, y, rz - 4, P(t % 2 ? "#ffcb3d" : "#f0513f"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spaceport_dawn_iso;
},
function(){
const science_room_iso = (() => {
  // 放課後の理科室　12fps・48コマ（アイソメトリック立体）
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

  OY = 56;
  const wall = C("#c9a98f", 0.4), wallL = C("#ecd2b8", 0.35), floor = C("#a4552f"), floorD = C("#733828"), frame = C("#733828"), sill = C("#cf7f42");
  const sunset = ["#f0513f", "#ff8a6a", "#ffcb3d", "#fff09a", "#c4527f"].map(F), curtain = C("#eef2fa", 0.4), rail = C("#4a2418");
  const body = C("#474662", 0.55), bodyD = C("#2b2a3e", 0.4), rib = F("#666c85"), desk = C("#474662", 0.65), deskS = C("#2b2a3e", 0.5), glass = C("#bfe6ff", 0.4);
  const R = 17;

  function still(S) {
    S.box(-R, R, -R, R, -3, 0, floorD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor(y + 40) % 5 === 0 ? floorD : floor) : undefined));
    S.box(-R, -R + 1.5, -R, R, 0, 32, wall, (x, y, z, nx, ny, nz) => (nz > 0.5 || z < 8 ? wallL : undefined));
    S.box(-R, R, -R, -R + 1.5, 0, 32, wall, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return wallL;
      if (x > -10 && x < 12 && z > 10 && z < 29) {
        if (x < -8.6 || x > 10.6 || z < 11.5 || z > 27.5 || Math.abs(x - 1) < 0.7 || Math.abs(z - 19) < 0.7) return frame;
        if (z < 14.5 + Math.sin(x * 0.5) * 1.5) return sunset[4];
        if (Math.hypot(x - 4, z - 17) < 4) return Math.hypot(x - 4, z - 17) < 2.5 ? sunset[3] : sunset[2];
        return z > 23 ? sunset[0] : z > 19 ? sunset[1] : sunset[2];
      }
    });
    S.box(-11, 13, -R + 1.5, -R + 3, 9, 10.5, sill);
    S.box(-14, 14, -R + 1.5, -R + 2.5, 29.5, 31, rail);
    // 人体模型の影
    S.cyl(-11, 3, 0, 1.5, 4, 4, deskS);
    S.cyl(-11, 3, 1.5, 9, 0.8, 0.8, bodyD);
    for (const s of [-1.8, 1.8]) S.chain([[-11, 3 + s, 9], [-11, 3 + s, 15]], 1.2, 1.2, bodyD);
    S.ell(-11, 3, 20, 2.6, 4.2, 6, body, (x, y, z) => (Math.floor(z) % 2 === 0 && Math.abs(y - 3) > 0.7 && z < 24 ? rib : undefined));
    for (const s of [-1, 1]) S.chain([[-11, 3 + s * 4, 23], [-10.5, 3 + s * 5.5, 14]], 1, 1, bodyD);
    S.ball(-11, 3, 29, 3.6, body);
    for (const s of [-1.3, 1.3]) S.dot(-7.6, 3 + s, 29.5, P("#14121f"), 3);
    // 黒い実験机
    for (const [x, y] of [[-6, 0], [11, 0], [-6, 9], [11, 9]]) S.box(x, x + 2, y, y + 2, 0, 9, deskS);
    S.box(-5, 12, 1, 9, 3, 8, frame, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 5.5) < 1.3 && Math.abs(x - 3.5) > 1 && Math.abs(x - 3.5) < 7 ? sill : undefined));
    S.box(-8, 15, -2, 13, 9, 11.5, desk);
  }

  function move(t, ph, S) {
    // ふくらむカーテン
    const bulge = (1 + Math.sin(ph * 2)) / 2;
    for (let i = 0; i < 9; i++) {
      const x = -13 + i * 0.9;
      const k = 1 - i / 14;
      const out = (3 + 4 * bulge) * k;
      const m = i % 3 === 0 ? C("#c4cbdc", 0.45) : curtain;
      const wob = Math.sin(ph * 4 + i * 0.6) * 0.7;
      S.chain([[x, -R + 3, 29], [x + bulge * i * 0.25, -R + 3 + out * 0.8, 20], [x + bulge * i * 0.5 + wob, -R + 3 + out, 11]], 1.2, 1.3, m);
    }
    // フラスコと色水
    const flask = (x, y, liq, off) => {
      const m = C(liq, 0.45);
      S.cyl(x, y, 11.5, 17.5, 4, 1.4, glass, (a, b, z) => (z < 15 ? m : undefined));
      S.cyl(x, y, 17.5, 20.5, 1.3, 1.3, glass);
      S.cyl(x, y, 20.5, 21.3, 1.9, 1.9, C("#eef2fa", 0.4));
      S.line([x - 1, y + 2.5, 13], [x - 0.5, y + 1, 17], WHITE, 3);
      for (let i = 0; i < 3; i++) {
        const k = (t + i * 8 + off) % 24;
        S.fx(x + Math.sin(k * 0.7 + i) * 1.2 + (i - 1), y, 12 + k * 0.7, k < 6 ? WHITE : P(liq));
      }
      if ((t + off) % 24 > 18) { S.fx(x - 2, y, 24, P(liq)); S.fx(x + 2, y - 1, 25, P(liq)); }
    };
    flask(-2, 6, "#45c4b0", 0);
    flask(10, 3, "#8d63b8", 11);
    S.cyl(5, 1, 11.5, 22, 2.2, 2.2, glass, (a, b, z) => (z < 18 ? F(a - 5 > b - 1 ? "#c4527f" : "#ff9ab0") : undefined));
    S.cyl(5, 1, 22, 23, 2.8, 2.8, C("#eef2fa", 0.4));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return science_room_iso;
},
function(){
const pillar_peaks_iso = (() => {
  // 雲に浮かぶ石柱峰　12fps・48コマ（アイソメトリック立体）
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
  const rock = C("#c9a98f", 0.55), rockD = C("#666c85", 0.5), rockL = C("#ecd2b8", 0.45), far = C("#959cb5", 0.45);
  const pineA = C("#3a9c47", 0.55), pineB = C("#23703f", 0.55), pineF = C("#1f8f8c", 0.45), trunk = P("#733828");
  const cloud = C("#eef2fa", 0.28), cloudB = C("#bfe6ff", 0.24);

  const pillar = (S, x, y, top, r, distant) => {
    const m = distant ? far : rock;
    let z = 0, i = 0;
    while (z < top) {
      const h = Math.min(top - z, 5 + ((i * 3 + Math.abs(x)) % 4));
      const k = 1 - z / (top * 4);
      const ox = ((i * 5 + Math.abs(y)) % 3 - 1) * 0.6;
      S.cyl(x + ox, y - ox, z, z + h, r * k + 0.5, r * k - 0.1, m, (px, py, pz) => {
        const a = Math.floor(Math.atan2(py - y, px - x) * 5 + i);
        if (a % 4 === 0) return distant ? undefined : rockD;
        if (a % 4 === 2 && pz - z > 1.5) return distant ? undefined : rockL;
      });
      z += h; i++;
    }
    const pine = (a, b, c, s, m1) => {
      S.line([a, b, c - 1], [a, b, c + 2], trunk, 1);
      S.ell(a, b, c + 1.5, s, s, s * 0.42, m1);
      S.ell(a + 0.5, b - 0.5, c + 1.5 + s * 0.55, s * 0.66, s * 0.66, s * 0.38, m1);
    };
    pine(x - 0.5, y - 0.5, top, r + 1.2, distant ? pineF : pineA);
    pine(x + r * 0.9, y + r * 0.2, top - 3, r * 0.6, distant ? pineF : pineB);
    if (!distant) S.ell(x - r * 0.3, y + r, top * 0.62, 2.6, 2.6, 1.4, pineB);
  };

  function still(S) {
    pillar(S, -16, 1, 31, 3.5, true);
    pillar(S, 1, -16, 27, 3.5, true);
    pillar(S, -10, -9, 38, 5, false);
    pillar(S, 4, -5, 33, 4.5, false);
    pillar(S, -8, 9, 22, 4, false);
    pillar(S, 13, 2, 17, 3.5, false);
  }

  function move(t, ph, S) {
    const puff = (x, y, z, r, m = cloud) => S.ell(x, y, z, r, r, r * 0.65, m);
    const group = (x, y, z, s, m) => {
      puff(x, y, z + s * 0.25, s, m);
      puff(x - s * 0.7, y + s * 0.7, z, s * 0.72, m);
      puff(x + s * 0.7, y - s * 0.7, z, s * 0.72, m);
    };
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 2);
    // 流れる雲（柱を隠す）
    group(-1 + 8 * s1, 6 - 8 * s1, 16, 4.6, cloud);
    for (const [x, y, p] of [[-14, 6, 0], [-6, 14, 1], [-13, -6, 2], [6, -13, 3], [4, 5, 4], [13, -5, 5], [-3, -2, 6], [7, 12, 7], [14, 9, 8]]) {
      const d = Math.sin(ph + p * 1.7) * 1.8;
      group(x * 0.88 + d, y * 0.88 - d, 1 + (p % 2), 5, p % 3 === 0 ? cloudB : cloud);
    }
    group(10 + 3 * s2, 10 - 3 * s2, 4, 4, cloud);
    // 鳥
    for (let i = 0; i < 2; i++) {
      const x = 8 + ((i * 30 + Math.round(t * 1.0)) % 60), y = 9 + i * 14, f = (t + i * 3) % 8 < 4 ? 1 : 0;
      S.px(x, y, OUT);
      for (const d of [-1, 1]) { S.px(x + d, y - f, OUT); S.px(x + d * 2, y - f, OUT); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pillar_peaks_iso;
},
function(){
const alluvial_fan_iso = (() => {
  // 山裾の扇状地　12fps・48コマ（アイソメトリック立体）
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

  OY = 45;
  const soil = C("#a4552f"), soilD = C("#733828"), green = C("#72c64f", 0.45), green2 = C("#3a9c47"), field = C("#cf7f42"), sand = C("#efb066", 0.45), lime = C("#bfe877", 0.4);
  const gravel = C("#c9a98f", 0.4), hill = C("#23703f", 0.55), hillD = C("#174a34", 0.5), water = F("#3d84cc"), wl = F("#6fbcea"), roof = C("#d02432"), wallM = C("#fff0de", 0.3);
  const R = 17, ax = -9, ay = -9;
  const paths = [
    [[-9, -9], [-5, -6], [-3, -1], [1, 2], [4, 7], [10, 11], [15, 17]],
    [[-3, -1], [3, -2], [8, 1], [12, 0], [17, 3]],
    [[1, 2], [0, 8], [3, 12], [2, 17]],
    [[8, 1], [11, -5], [17, -7]]
  ];

  function still(S) {
    S.box(-R, R, -R, R, -10, 0, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const dx = x - ax, dy = y - ay, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - Math.PI / 4;
        if (r > 33 || Math.abs(a) > 1.02) return green2;
        if (r < 7) return gravel;
        const band = Math.floor(r / 6), q = (a + 1.1) / 0.34 + (band % 2) * 0.5, sec = Math.floor(q);
        if (r % 6 < 0.9 || (q - sec) * r * 0.34 < 0.9) return soil;
        return [green, field, green2, sand, green, lime, soil][(band * 3 + sec * 5) % 7];
      }
      if (z > -2) return hill;
      if (z < -7 || (Math.round(x * 3 + y * 5 + z * 7) % 17 === 0)) return soilD;
    });
    // 谷口の両側の山
    const peak = (x, y, r, h) => {
      S.cyl(x, y, 0, h, r, 0.3, hill, (px, py, pz) => {
        const a = Math.floor(Math.atan2(py - y, px - x) * 4);
        if (pz > h * 0.72) return green;
        if (a % 3 === 0) return hillD;
      });
      S.cyl(x + 3, y + 3, 0, h * 0.45, r * 0.55, 0.3, green2);
    };
    peak(-13.5, -5, 5, 12);
    peak(-5, -13.5, 5, 10);
    peak(-13.5, -13.5, 4.5, 14);
    // 家と木
    for (const [x, y] of [[-1, 9], [9, -4], [11, 7]]) {
      S.box(x - 1.6, x + 1.6, y - 2, y + 2, 0, 3, wallM);
      S.hexa([[x - 2.3, y - 2.6, 3], [x + 2.3, y - 2.6, 3], [x + 2.3, y + 2.6, 3], [x - 2.3, y + 2.6, 3], [x - 0.2, y - 2.6, 6], [x + 0.2, y - 2.6, 6], [x + 0.2, y + 2.6, 6], [x - 0.2, y + 2.6, 6]], roof);
    }
    for (const [x, y] of [[13, -12], [10, -13], [-12, 12], [-10, 8], [6, 14], [14, 11], [-13, 3]]) {
      S.cyl(x, y, 0, 2, 0.6, 0.6, soilD);
      S.ball(x, y, 3.3, 2, green2);
    }
  }

  function move(t, ph, S) {
    paths.forEach((p, n) => {
      let dist = [0, 12, 19, 26][n];
      for (let i = 0; i < p.length - 1; i++) {
        const [x0, y0] = p[i], [x1, y1] = p[i + 1], L = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2);
        for (let k = 0; k < L; k++) {
          const x = x0 + (x1 - x0) * k / L, y = y0 + (y1 - y0) * k / L;
          const flow = ((dist - t) % 12 + 12) % 12;
          const c = flow < 2 ? WHITE : flow < 4 ? P("#bfe6ff") : flow < 8 ? P("#6fbcea") : P("#3d84cc");
          S.dot(x, y, 0.1, c, 0.8);
          if (n === 0) S.dot(x + 0.8, y - 0.8, 0.1, flow < 4 ? wl[0] : water[0], 0.8);
          dist++;
        }
        if (i === p.length - 2) S.line([x1, y1, 0], [x1, y1, -6 + (t % 4 < 2 ? 0 : 1)], P(t % 6 < 3 ? "#bfe6ff" : "#6fbcea"), 1.5);
      }
    });
    if (t % 16 < 8) S.spark(ax + 1, ay + 1, 2, t % 16 < 4 ? 1 : 2, WHITE, P("#bfe6ff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alluvial_fan_iso;
},
function(){
const saw_blade_floor_iso = (() => {
  // 丸のこが走る罠床　12fps・48コマ（アイソメトリック立体）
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

  OY = 46;
  const stone = C("#959cb5", 0.55), stoneL = C("#c4cbdc", 0.45), mortar = C("#666c85", 0.5), dark = F("#14121f");
  const blade = C("#c4cbdc", 0.55), bladeL = C("#eef2fa", 0.4), bladeD = C("#666c85"), hub = C("#cf8d1e");
  const X = 19, Y = 15, Z = 10;
  const pos = p => 9 * Math.sin(p * Math.PI / 24);

  function still() {}

  function move(t, ph, S) {
    const bx = pos(t), back = t >= 12 && t < 36;
    const heat = x => {
      for (let k = 0; k < 20; k++) if (Math.abs(pos(t - k) - x) < 3) return k;
      return 99;
    };
    S.box(-X, X, -Y, Y, 0, Z, stone, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) < 2.8) {
          const age = heat(x);
          if (age < 16) return F(age < 3 ? (Math.abs(y) < 1 ? "#fff09a" : "#ffcb3d") : age < 6 ? "#f0513f" : age < 11 ? "#d02432" : "#6e0f1e");
          return dark;
        }
        if (Math.abs(y) < 4.2) return y < 0 ? mortar : stoneL;
        const row = Math.floor((y + 40) / 7);
        if ((y + 40) % 7 < 0.9 || (x + 40 + row * 5) % 10 < 0.9) return mortar;
        return ((Math.floor((x + 40 + row * 5) / 10) + row) % 3 === 0) ? stoneL : stone;
      }
      const u = nx > 0.5 ? y : x, row = Math.floor(z / 5);
      if (z % 5 < 0.9 || (u + 40 + row * 6) % 12 < 0.9) return mortar;
    });
    // 回転刃（溝から上だけ見える）
    const spin = t * Math.PI / 12 * (back ? -1 : 1);
    S.tube(1, bx, Z, -1.2, 1.2, 14.5, 14.5, blade, (x, y, z, nx, ny, nz) => {
      if (z < Z) return null;
      const dx = x - bx, dz = z - Z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + spin;
      const saw = (((a * 12 / (Math.PI * 2)) % 1) + 1) % 1;
      if (r > 11.5 + saw * 3) return null;
      if (r > 10.5) return bladeL;
      if (Math.abs(r - 8.3) < 0.6) return bladeD;
      if (r < 4) return r < 1.6 ? bladeD : hub;
      if (r > 5 && r < 7.5 && Math.cos(a * 3) > 0.8) return bladeD;
      if (Math.cos(a - 2.2) > 0.85) return bladeL;
    });
    // 火花
    const dir = back ? 1 : -1;
    for (let i = 0; i < 10; i++) {
      const k = (t * 2 + i * 5) % 11;
      const x = bx + dir * (13 + k * (0.6 + (i % 3) * 0.3)), y = 1 + (i % 3) * 1.5;
      const z = Z + 1 + k * (1 + (i % 4) * 0.45) - k * k * 0.12;
      if (x < -X + 1 || x > X - 1) continue;
      S.fx(x, y, z, P(k < 4 ? "#fff09a" : k < 8 ? "#ffcb3d" : "#f0513f"));
      S.fx(x - dir, y, z - 0.6, P(k < 6 ? "#ffcb3d" : "#d02432"));
    }
    S.spark(bx + dir * 13, 1.5, Z + 1, 1 + (t % 2), WHITE, P("#ffcb3d"));
    S.spark(bx - dir * 13, 1.5, Z, t % 3 === 0 ? 2 : 0, P("#fff09a"), P("#ffcb3d"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return saw_blade_floor_iso;
},
function(){
const star_road_iso = (() => {
  // 星屑でできた光の道　12fps・48コマ（アイソメトリック立体）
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

  OY = 46;
  const road = C("#1d2f5e", 0.45), road2 = C("#4b2f6b", 0.45), side = C("#2a5298"), side2 = C("#8d63b8");
  const gold = C("#ffcb3d", 0.4), cyan = C("#6fbcea", 0.4);
  const tiles = [[20, 2], [13.4, 5], [6.8, 3.5], [0.2, -0.5], [-6.4, -4], [-13, -4.5], [-19.6, -1.5]];
  const zOf = i => -6 + i * 4;

  function still() {}

  function move(t, ph, S) {
    const front = (t % 24) / 24 * 10;
    let k = 0;
    tiles.forEach(([x, y], i) => {
      const z = zOf(i), w = 9.5 - i * 0.7;
      const lit = ((front - i + 10) % 10) < 2.5;
      const stars = i % 2 ? [[-1, -w * 0.45, cyan], [1.5, w * 0.45, gold]] : [[0, -w * 0.3, gold], [-1.5, w * 0.55, cyan]];
      S.box(x - 3.6, x + 3.4, y - w, y + w, z - 3, z, i % 2 ? road2 : road, (px, py, pz, nx, ny, nz) => {
        if (nz > 0.5) {
          for (const [sx, sy, m] of stars) {
            const u = Math.abs(px - x - sx), v = Math.abs(py - y - sy);
            if (u + v < 1.3) return lit ? F("#ffffff") : F(m === gold ? "#fff09a" : "#bfe6ff");
            if (Math.sqrt(u) + Math.sqrt(v) < (lit ? 2.6 : 2.2)) return F(m === gold ? "#ffcb3d" : "#6fbcea");
          }
          if (Math.abs(py - y) > w - 1.3) return F((Math.floor(px * 0.5 + t / 4) % 2) ? "#6fbcea" : "#bfe6ff");
          if (((Math.round(px) * 7 + Math.round(py) * 11) % 13 + 13) % 13 === 0) return F("#959cb5");
          return;
        }
        if (pz > z - 1.2) return lit ? cyan : side2;
        return side;
      });
      // 灯る星が浮き上がる
      const [sx, sy, m] = stars[0];
      const up = lit ? 3 : 1.5;
      S.spark(x + sx, y + sy, z + up + 1, lit ? 3 : 1, lit ? WHITE : m[3], m[2]);
      k++;
    });
    // まわりの瞬き
    for (const [x, y, s] of [[10, 10, 0], [60, 13, 8], [12, 30, 16], [68, 40, 4], [45, 9, 12], [56, 68, 20], [25, 16, 6]]) {
      const q = (t + s) % 24, r = q < 4 ? 1 : q < 8 ? 2 : 0, c = P(q < 12 ? "#fff09a" : "#6fbcea");
      S.px(x, y, c);
      for (let j = 1; j <= r; j++) for (const [a, b] of [[j, 0], [-j, 0], [0, j], [0, -j]]) S.px(x + a, y + b, j > 1 ? P("#cf8d1e") : c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return star_road_iso;
},
function(){
const morse_lamp_iso = (() => {
  // 発光信号灯　12fps・48コマ（アイソメトリック立体）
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
  const teal = C("#1f8f8c", 0.5), tealL = C("#45c4b0", 0.45), tealD = C("#125a62"), steel = C("#959cb5"), steelL = C("#c4cbdc", 0.45), dark = C("#3c3f55"), ring = C("#a6ecd8", 0.4);
  const signal = [[2, 4], [7, 9], [12, 14], [18, 27], [31, 40]];
  const cx = -8, cy = -2, cz = 34;

  function still(S) {
    // 三脚
    for (const [x, y, m] of [[-19, -5, dark], [-2, -13, dark], [-3, 10, steel]]) {
      S.chain([[cx, cy, 18], [x, y, 1]], 1.7, 1.5, m);
      S.cyl(x, y, 0, 2, 2.4, 2.4, dark);
    }
    S.cyl(cx, cy, 16, 22, 2.8, 2.8, steelL);
    S.box(cx - 3, cx + 3, cy - 3, cy + 3, 20.5, 22.5, steel);
  }

  function move(t, ph, S) {
    const open = signal.some(([a, b]) => t >= a && t < b);
    // 灯の胴
    S.tube(0, cy, cz, cx - 8, cx + 6, 11, 11, teal, (x, y, z) => (x < cx - 6 ? tealD : x > cx + 3.5 ? tealL : undefined));
    S.tube(0, cy, cz, cx - 11, cx - 8, 6, 6, tealD);
    S.box(cx - 3, cx + 2, cy - 3, cy + 3, cz + 10, cz + 13.5, steel);
    for (const s of [-1, 1]) S.chain([[cx, cy + s * 12, cz], [cx, cy + s * 11, cz - 9], [cx, cy, 22]], 1.3, 1.3, steelL);
    S.ball(cx, cy + 12.4, cz, 2.2, steelL);
    // 正面の硝子と横しまの羽
    S.tube(0, cy, cz, cx + 6, cx + 8, 12, 12, ring, (x, y, z, nx) => {
      if (nx < 0.5) return;
      const r = Math.hypot(y - cy, z - cz);
      if (r > 10) return;
      const v = (((z - cz + 40) % 4) + 4) % 4;
      if (open) {
        if (v < 0.8) return F("#959cb5");
        return F(r < 6 ? "#ffffff" : "#fff09a");
      }
      return F(v < 1 ? "#474662" : v < 2 ? "#eef2fa" : v < 3 ? "#959cb5" : "#666c85");
    });
    // 遠くへ飛ぶ光
    for (const [a, b] of signal) {
      const len = b - a > 4 ? 10 : 4;
      const age = (t - a + 48) % 48;
      if (age > 12) continue;
      const head = cx + 12 + age * 2.2;
      for (let x = head - len; x <= head; x++) {
        if (x < cx + 10 || x > cx + 31) continue;
        const spread = (x - cx - 9) / 5;
        S.fx(x, cy, cz, WHITE); S.fx(x, cy, cz - 1, P("#fff09a"));
        S.fx(x, cy, cz + 2 + spread, P("#fff09a")); S.fx(x, cy, cz - 3 - spread, P("#fff09a"));
        if (len > 4 && Math.floor(x) % 2) { S.fx(x, cy, cz + 4 + spread, P("#ffcb3d")); S.fx(x, cy, cz - 5 - spread, P("#ffcb3d")); }
      }
    }
    if (open) S.spark(cx + 9, cy - 4, cz + 4, 3, WHITE, P("#fff09a"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morse_lamp_iso;
},
function(){
const super8_camera_iso = (() => {
  // 8ミリ撮影機　12fps・48コマ（アイソメトリック立体）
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
  const silver = C("#c4cbdc", 0.55), silverD = C("#959cb5", 0.55), black = C("#474662", 0.65), blackD = C("#2b2a3e", 0.5), red = C("#d02432"), brass = C("#cf7f42"), lensB = F("#3d84cc");

  function still() {}

  function move(t, ph, S) {
    const run = t >= 6 && t < 44;
    const dx = run ? (t % 2) : 0, dz = run ? ((t >> 1) % 2) : 0;
    const B = (x0, x1, y0, y1, z0, z1, m, pat) => S.box(x0 + dx, x1 + dx, y0, y1, z0 + dz, z1 + dz, m, pat);
    // 握り手
    S.hexa([[-12 + dx, -4, 1], [-4 + dx, -4, 1], [-4 + dx, 4, 1], [-12 + dx, 4, 1], [-5 + dx, -4.5, 24], [4 + dx, -4.5, 24], [4 + dx, 4.5, 24], [-5 + dx, 4.5, 24]], blackD,
      (x, y, z, nx, ny) => (ny > 0.5 && z > 5 && z < 19 && Math.floor(z) % 4 === 0 ? black : undefined));
    B(-13, -3, -4.5, 4.5, -1, 1.5, silverD);
    // 引き金と用心金
    const trig = run ? 1.5 : 0;
    S.chain([[2 + dx, 0, 22], [9 + dx, 0, 20], [8 + dx, 0, 13], [-1 + dx, 0, 13]], 0.9, 0.9, silverD);
    S.chain([[4 + dx - trig, 0, 22], [3 + dx - trig, 0, 17]], 1.3, 1, red);
    // 本体
    const spin = run ? t * Math.PI / 12 : 0;
    B(-14, 11, -6, 6, 24, 45, silver, (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return;
      const u = x - dx + 5, v = z - dz - 35, r = Math.hypot(u, v);
      if (r < 8.6) {
        if (r > 7.2) return black;
        if (r < 1.2) return black;
        if (r < 2.6) return silverD;
        const a = Math.atan2(v, u) + spin;
        if (Math.cos(a * 3) > 0.8) return silver;
        return r > 5.8 ? C("#733828") : brass;
      }
      if (z - dz < 26.5) return black;
      if (u > 10 && u < 14.5 && z - dz > 30 && z - dz < 43 && Math.floor(z - dz) % 3 === 0) return black;
      if (u > 10 && u < 13 && z - dz < 29) return F(run && t % 8 < 4 ? "#f0513f" : "#6e0f1e");
    });
    B(-11, 5, -4, 4, 45, 47, silverD);
    B(-7, -2, -2, 2, 47, 50, red);
    // 接眼部
    S.tube(0, 0, 37 + dz, -19 + dx, -14 + dx, 4.4, 4.4, blackD);
    S.tube(0, 0, 37 + dz, -22 + dx, -19 + dx, 5.4, 5.4, black);
    // 長いレンズ
    const L = (a, b, r, m, pat) => S.tube(0, 0, 35 + dz, a + dx, b + dx, r, r, m, pat);
    L(11, 15, 7.5, silverD);
    L(15, 20, 6, black, x => (Math.floor(x - dx) % 2 ? blackD : undefined));
    L(20, 22, 6.8, silver);
    L(22, 27, 8, blackD, (x, y, z, nx) => {
      if (nx < 0.5) return;
      const r = Math.hypot(y, z - 35 - dz);
      if (r > 6.6) return silverD;
      if (r > 5) return black;
      return Math.hypot(y - 1.6, z - 37 - dz) < 1.6 ? F("#ffffff") : r < 2.5 ? F("#2a5298") : lensB;
    });
    if (run) {
      const k = t % 6;
      if (k < 3) {
        for (const [x, y] of [[9 - k, 18 + k], [12 - k, 15 + k], [44 + k, 8 - k], [20 - k, 62 + k], [17 - k, 59 + k]]) {
          S.px(x, y, P("#959cb5")); S.px(x + 1, y - 1, P("#959cb5"));
        }
      }
    } else if (t < 4) S.spark(27 + dx, 3, 39, 2, WHITE, P("#bfe6ff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return super8_camera_iso;
},
function(){
const ebook_reader_iso = (() => {
  // 電子書籍リーダー　12fps・48コマ（アイソメトリック立体）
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

  OY = 45;
  const shell = C("#c4cbdc", 0.55), shellT = C("#c4cbdc", 0.4), skin = C("#fff0de", 0.45), cuff = C("#3d84cc"), nail = C("#ff9ab0", 0.3), stand = C("#666c85");
  const X = 14.5, Y = 20;
  // 傾けた板：u=横、v=手前方向、w=厚み
  const tz = v => 11 - v * 0.3;
  const Q = (u, v, w) => [u, v, tz(v) + w];

  function still(S) {
    S.hexa([[-9, -16, 0], [9, -16, 0], [9, 8, 0], [-9, 8, 0], Q(-9, -16, 0), Q(9, -16, 0), Q(9, 8, 0), Q(-9, 8, 0)], stand);
  }

  function move(t, ph, S) {
    const page = t >= 13 && t < 37 ? 1 : 0;
    const flash = (t >= 12 && t < 15) || (t >= 36 && t < 39);
    const paper = F(flash ? "#2b2a3e" : "#eef2fa"), ink = F(flash ? "#eef2fa" : "#474662"), mid = F(flash ? "#959cb5" : "#666c85"), pale = F(flash ? "#3c3f55" : "#959cb5");
    const mountain = (u, v, pu, pv, hw, base) => v <= base && v >= pv + Math.abs(u - pu) * (base - pv) / hw;
    S.hexa([Q(-X, -Y, 0), Q(X, -Y, 0), Q(X, Y, 0), Q(-X, Y, 0), Q(-X, -Y, 3), Q(X, -Y, 3), Q(X, Y, 3), Q(-X, Y, 3)], shell, (u, v, z, nx, ny, nz) => {
      if (nz < 0.5) return;
      if (Math.abs(u) > 12 || v < -17 || v > 15) {
        if (v > 16.5 && v < 18.5 && Math.abs(u) < 3) return F("#666c85");
        return shellT;
      }
      const row = Math.floor((v + 40) % 3.4);
      const text = (from, to, i) => v >= from && v < to && row === 0 && u > -9.5 + (i % 3 === 0 ? 2 : 0) && u < 9.5 - (i % 3 === 2 ? 7 : 0);
      const i = Math.floor((v + 40) / 3.4);
      if (!page) {
        if (mountain(u, v, -3, -14, 8, -3)) return v < -10.5 ? paper : mid;
        if (mountain(u, v, 5, -10, 6, -3)) return ink;
        if (Math.hypot(u - 6, v + 13) < 2.4) return pale;
        if (v > -3 && v < -2) return ink;
        if (text(0, 14, i)) return ink;
      } else {
        if (text(-16, 0, i)) return ink;
        if (mountain(u, v, 3, 2, 8, 12)) return v < 5.5 ? paper : ink;
        if (mountain(u, v, -5, 6, 5, 12)) return mid;
        if (v > 12 && v < 13) return ink;
      }
      return paper;
    });
    // 指
    let u = 10, v = 16, lift = 2.5, touch = false;
    if (t >= 6 && t < 12) { u = 9 - (t - 6) * 3; v = 10; lift = 0.5; touch = true; }
    else if (t >= 12 && t < 20) { u = -6 + (t - 12) * 2; v = 10 + (t - 12) * 0.75; lift = 4; }
    else if (t >= 30 && t < 36) { u = -5 + (t - 30) * 3; v = 10; lift = 0.5; touch = true; }
    else if (t >= 36 && t < 44) { u = 10; v = 14; lift = 3; }
    else lift = 2.5 + Math.sin(ph * 2);
    const tip = Q(u, v, 3 + 2 + lift);
    const mid1 = [u + 8, v, tip[2] + 1], end = [u + 14, v + 1, tip[2]];
    S.chain([tip, mid1], 2, 2.5, skin);
    S.chain([mid1, end], 2.8, 3, skin);
    S.ball(end[0] + 1, end[1], end[2], 3.6, cuff);
    S.ell(tip[0] - 0.3, tip[1] - 0.3, tip[2] + 1.6, 1.4, 1.4, 0.9, nail);
    if (touch) S.ring(u, v, tz(v) + 3.2, 4 + (t % 3), P("#3d84cc"), 0.6, 2.2, 5.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ebook_reader_iso;
}
]);
