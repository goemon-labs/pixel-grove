window.pixelBatch("3181-iso",[
function(){
const analog_ammeter_iso = (() => {
  // 電流計　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.512, SX = 0, SY = 17.01;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const BLK = C("#2c2c3a", 0.55), BLKL = C("#44445a", 0.5), WHT = C("#f6f2e4", 0.35), INK = F("#2a2030"), RED = C("#e22434", 0.55), RED2 = C("#ff5a60", 0.4), SIL = C("#c8cedc", 0.5), CASE = C("#34343f", 0.5);
function scene(ph) {
  let a;
  if (ph < 0.1) a = 0; else if (ph < 0.3) a = ease((ph - 0.1) / 0.2) * 1.12; else if (ph < 0.42) a = 1.12 - Math.sin((ph - 0.3) / 0.12 * Math.PI) * 0.09 - ease((ph - 0.3) / 0.12) * 0.08; else if (ph < 0.65) a = 1.04 + Math.sin((ph - 0.42) / 0.23 * Math.PI * 2) * 0.03; else if (ph < 0.88) a = 1.04 * (1 - ease((ph - 0.65) / 0.23)); else a = 0;
  const ang = -0.8 + a * 1.5;
  const YW = -0.42;
  xf(Rz(YW), [0, 0, 0], [0, 0, 0]);
  // 台座
  box(0, 0, 0, 34, 24, 5, BLK);
  box(0, 0, 5, 30, 20, 1.5, BLKL);
  // 斜めの本体
  const T = 0.62;
  const tp = [Math.sin(-YW) * 2 * 0 + Math.sin(YW) * 2, -Math.cos(YW) * 2, 6.5];
  xf(mul(Rz(YW), Rx(T)), [0, 0, 6.5], [-Math.sin(YW) * -2 * -1 * 0 + 2 * Math.sin(YW), -2 * Math.cos(YW), 6.5]);
  box(0, 0, 6.5, 30, 4, 22, CASE);
  box(0, 2.1, 8.5, 25, 0.4, 18, SIL);
  // 文字盤（白）と目盛り
  box(0, 2.5, 9.5, 23, 0.5, 16, WHT, { tex: (lx, ly, lz, nx, ny, nz) => {
    if (ny < 0.5) return null;
    const px = lx, pz = lz + 7;
    const r = Math.hypot(px, pz), th = Math.atan2(px, pz);
    if (r > 10 && r < 11.2 && Math.abs(th) < 0.95) return INK;
    if (r > 8.6 && r <= 10 && Math.abs(th) < 0.95) {
      const k = Math.abs(((th + 0.95) / 0.19) % 1);
      if (k < 0.2 || k > 0.8) return INK;
    }
    if (r < 2.2 && pz < 1) return null;
    return null;
  } });
  // 針
  const px0 = 0, pz0 = 9.5 + 2.5;
  seg(0, 3.2, 9.5 + 2.4, Math.sin(ang) * 10.4, 3.2, 9.5 + 2.4 + Math.cos(ang) * 10.4, 0.55, RED);
  sph(0, 3.2, 11.9, 1.5, 1.2, 1.5, RED2);
  xf(Rz(YW), [0, 0, 0], [0, 0, 0]);
  // 端子（赤と黒）
  for (const [x, c] of [[-7, RED], [7, BLK]]) {
    cyl(x, 8.5, 5, 2.4, 2.4, c);
    cyl(x, 8.5, 7.4, 1.4, 1.2, SIL);
  }
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return analog_ammeter_iso;
},
function(){
const school_globe_iso = (() => {
  // 学習用地球儀　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.159, SX = 0, SY = 22.31;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const WOOD = C("#8a5a34", 0.5), WOODD = C("#5c3a20", 0.5), GOLD = C("#e8b43a", 0.55), SEA = C("#2f78c8", 0.5), SEA2 = C("#4a96e0", 0.45), LAND = C("#3fa65a", 0.5), LAND2 = C("#82c060", 0.5), SAND = C("#c9a860", 0.5), ICE = C("#f4f8ff", 0.35), CLD = C("#ffffff", 0.3);
function scene(ph) {
  const spin = ph * TAU, T = 0.41;
  cyl(0, 0, 0, 14, 3, WOODD);
  cyl(0, 0, 3, 11, 2, WOOD);
  cyl(0, 0, 5, 2.2, 5, GOLD);
  const cz = 30, r = 15;
  const ax = [Math.sin(T), 0, Math.cos(T)], e1 = [-Math.cos(T), 0, Math.sin(T)];
  // 真鍮の半円弧
  const n = 30;
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + Math.PI * i / n, a1 = -Math.PI / 2 + Math.PI * (i + 1) / n;
    const p0 = [Math.cos(a0) * e1[0] + Math.sin(a0) * ax[0], Math.cos(a0) * e1[2] + Math.sin(a0) * ax[2]];
    const p1 = [Math.cos(a1) * e1[0] + Math.sin(a1) * ax[0], Math.cos(a1) * e1[2] + Math.sin(a1) * ax[2]];
    seg(p0[0] * 19.5, 0, cz + p0[1] * 19.5, p1[0] * 19.5, 0, cz + p1[1] * 19.5, 1.3, GOLD, { g: 7 });
  }
  // 弧の下端から台座へ
  seg(-ax[0] * 19.5, 0, cz - ax[2] * 19.5, 0, 0, 9, 1.2, GOLD);
  // 地球（斜めの軸で自転）
  const M = mul(Rx(0), mul(Ry(T), Rz(spin)));
  sph(0, 0, cz, r, r, r, SEA, { R: M, tex: (lx, ly, lz) => {
    const lat = Math.asin(lz / r), lon = Math.atan2(ly, lx);
    if (Math.abs(lat) > 1.3) return ICE;
    const cl = Math.sin(lon * 2 + lat * 3 + 2 * spin + 1) + Math.sin(lon * 3 - lat * 2 - 2 * spin);
    if (cl > 1.35 && Math.abs(lat) < 1.05) return CLD;
    const f = Math.sin(lon * 2 + 0.6) * Math.cos(lat * 1.5) + 0.55 * Math.sin(lon * 5 + lat * 3) + 0.35 * Math.sin(lat * 6 + lon);
    if (f > 0.42) return lat > 0.55 ? LAND2 : f > 1.0 ? SAND : LAND;
    return f > 0.3 ? SEA2 : null;
  } });
  sph(ax[0] * 16.2, 0, cz + ax[2] * 16.2, 1.6, 1.6, 1.6, GOLD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_globe_iso;
},
function(){
const pocket_loupe_iso = (() => {
  // 観察用ルーペ　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.425, SX = -14.61, SY = -6.41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const CASE = C("#2b2b38", 0.55), CASEL = C("#4a4a62", 0.5), SIL = C("#c8d0de", 0.5), SILD = C("#7d889e", 0.5), GLS = C("#bfe8f4", 0.35), GLSH = C("#ffffff", 0.2), GLSD = C("#8fc8de", 0.4);
function scene(ph) {
  let o;
  if (ph < 0.08) o = 0; else if (ph < 0.42) o = ease((ph - 0.08) / 0.34); else if (ph < 0.58) o = 1; else if (ph < 0.92) o = 1 - ease((ph - 0.58) / 0.34); else o = 0;
  // 黒い涙形ケース（平らに置く）：大きい丸と先細りの先端
  const cx = -6, cy = -6;
  cyl(cx, cy, 0, 11, 3.4, CASE);
  cyl(cx, cy, 3.4, 9.6, 0.8, CASEL);
  box(6, 6, 0, 13, 9, 3.4, CASE, { rz: Math.PI / 4 });
  box(6, 6, 3.4, 11.6, 7.6, 0.8, CASEL, { rz: Math.PI / 4 });
  cyl(13, 13, 0, 4.2, 3.4, CASE);
  cyl(13, 13, 3.4, 3.2, 0.8, CASEL);
  // 軸と腕とレンズ（くるりと開く）
  const px = 13, py = 13, pz = 4.2;
  const ang = Math.PI * 1.25 + o * Math.PI;
  const dx = Math.cos(ang), dy = Math.sin(ang), L = 16;
  cyl(px, py, pz - 0.2, 2.2, 1.6, SIL);
  seg(px, py, pz + 0.9, px + dx * L, py + dy * L, pz + 0.9, 1.5, SILD);
  const lx = px + dx * (L + 6), ly = py + dy * (L + 6);
  cyl(lx, ly, pz, 9.4, 2.2, SIL);
  cyl(lx, ly, pz + 2.2, 7.2, 0.8, GLS, { tex: (tx, ty, tz, nx, ny, nz) => {
    if (nz < 0.5) return null;
    const s = (lx + tx) - (ly + ty) + 60;
    const d = Math.abs(s - (ph * 130 - 30));
    if (d < 2.2) return GLSH;
    if (d < 4) return GLSD;
    return null;
  } });
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_loupe_iso;
},
function(){
const paint_bucket_iso = (() => {
  // 筆洗いバケツ　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.59, SX = 0, SY = 15.9;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const BLU = C("#2f7ce6", 0.5), BLUD = C("#1d4ea8", 0.5), WAT = C("#a8e2f8", 0.38), WATD = C("#7cc2e4", 0.42), WHT = C("#f6f6f2", 0.35), WTR2 = C("#c8eefc", 0.3), INSIDE = C("#1b4a96", 0.5);
function scene(ph) {
  const W = 13, t = 1.5, H = 16.5;
  // 底と壁
  box(0, 0, 0, W * 2, W * 2, 2, BLUD);
  box(0, W - t / 2, 2, W * 2, t, H - 2, BLU);
  box(W - t / 2, 0, 2, t, W * 2, H - 2, BLU);
  box(0, -W + t / 2, 2, W * 2, t, H - 2, BLU);
  box(-W + t / 2, 0, 2, t, W * 2, H - 2, BLU);
  // 水面
  const wl = 14.6;
  const rp = ph * 9;
  box(0, 0, 2, W * 2 - 2 * t - 0.2, W * 2 - 2 * t - 0.2, wl - 2, WAT, { tex: (lx, ly, lz, nx, ny, nz) => {
    if (nz < 0.5) return null;
    const cx = lx - 4, cy = ly - 3;
    const d = Math.hypot(cx, cy);
    const k = Math.abs(d - rp);
    if (k < 0.85 && rp < 8) return WTR2;
    const d2 = Math.hypot(lx + 5, ly + 6), k2 = Math.abs(d2 - ((rp + 4.5) % 9));
    if (k2 < 0.7) return WTR2;
    return null;
  } });
  // 仕切り
  box(0, 0, 2, 1.4, W * 2 - 2 * t, H - 3, BLU);
  // 持ち手（上で左右に揺れる）
  const sw = Math.sin(ph * TAU * 2) * 0.22;
  const N = 14, hs = [];
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * i / N;
    const x = -Math.cos(a) * (W - 0.6), z = Math.sin(a) * 15;
    hs.push([x, Math.sin(sw) * z, H - 1 + Math.cos(sw) * z]);
  }
  for (let i = 0; i < N; i++) seg(hs[i][0], hs[i][1], hs[i][2], hs[i + 1][0], hs[i + 1][1], hs[i + 1][2], 1.0, WHT, { g: 9 });
  sph(-W + 0.6, 0, H - 1, 1.5, 1.5, 1.5, WHT);
  sph(W - 0.6, 0, H - 1, 1.5, 1.5, 1.5, WHT);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paint_bucket_iso;
},
function(){
const plaster_bust_iso = (() => {
  // 石膏像　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.348, SX = 0, SY = 18.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const PL = C("#f2efe6", 0.38), PLD = C("#d8d3c4", 0.42), PLS = C("#a39b86", 0.5), BASE = C("#e6e1d2", 0.4);
function scene(ph) {
  const pos = ph * 90 - 25;
  const sw = (cx, cy) => (lx, ly, lz, nx, ny, nz) => {
    const s = (cx + lx) - (cy + ly) + (lz * 0.0);
    const d = Math.abs(s - (pos - 40));
    return d < 4.5 ? PLD : null;
  };
  const glow = (cx, cy, r) => (lx, ly, lz) => {
    const s = (cx + lx) - (cy + ly);
    const d = Math.abs(s - (pos - 40));
    return d < 3.6 ? C("#ffffff", 0.2) : (d < 8 ? PL : null);
  };
  // 四角い台座
  box(0, 0, 0, 26, 22, 5, BASE, { tex: glow(0, 0) });
  box(0, 0, 5, 22, 18, 2, PL, { tex: glow(0, 0) });
  // 胸・肩
  sph(0, 0, 14, 12, 7.6, 7.6, PL, { tex: glow(0, 0) });
  cone(0, 0, 8, 9.5, 7.5, 6, PL, { tex: glow(0, 0) });
  // 首
  cyl(0, 0.8, 17, 3.6, 7, PL, { tex: glow(0, 0.8) });
  // 頭（やや顔を左へ向ける）
  const hy = 1.6;
  sph(0, hy, 31, 8.2, 8, 9.6, PL, { tex: glow(0, hy) });
  sph(0, hy + 3.5, 28.2, 6.4, 5.6, 5.6, PL, { tex: glow(0, hy) });
  // 顔立ち：額のかげ・目のくぼみ・鼻・唇・あご
  box(0, hy + 7.4, 31.6, 11, 2.4, 1.6, PL);
  for (const s of [-1, 1]) sph(s * 3.3, hy + 7.6, 29.8, 2.2, 1.4, 1.3, PLS);
  seg(0, hy + 8.4, 30.6, 0, hy + 11.6, 25.4, 1.5, PL);
  sph(0, hy + 11.6, 25.2, 2.3, 2, 1.7, PL);
  box(0, hy + 8.2, 22.2, 5, 1.6, 1.1, PLS);
  sph(0, hy + 6.8, 18.8, 4, 2.4, 2.2, PL);
  // 巻き毛（頭の上と横だけ）
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; sph(Math.sin(a) * 7.4, hy - 1.5 + Math.cos(a) * 3, 38 - Math.abs(a) * 1.1, 3.0, 3.0, 2.6, PL, { tex: glow(0, 0) }); }
  for (let i = 0; i < 4; i++) sph(-6.2 + i * 4.1, hy + 6 + Math.cos(i * 2) * 0.6, 37.6, 2.7, 2.4, 2.2, PL, { tex: glow(0, 0) });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sph(s * 8.8, hy - 1.2 + k * 2.8, 30.5 - k * 1.2, 2.4, 2.7, 3.3, PL, { tex: glow(0, 0) });
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plaster_bust_iso;
},
function(){
const wooden_mannequin_iso = (() => {
  // デッサン人形　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.016, SX = -2.79, SY = 23.37;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const WOOD = C("#edc88f", 0.45), WOODJ = C("#d9a560", 0.5), WOODD = C("#b07a3c", 0.5), BASE = C("#8a5a30", 0.5), STEEL = C("#98a2b8", 0.5);
function scene(ph) {
  const up = ph < 0.12 ? 0 : ph < 0.34 ? ease((ph - 0.12) / 0.22) : ph < 0.62 ? 1 : ph < 0.9 ? 1 - ease((ph - 0.62) / 0.28) : 0;
  // 丸い台座と支え棒
  cyl(0, 0, 0, 14, 2.6, BASE);
  cyl(0, 0, 2.6, 11, 1.4, C("#a8703c", 0.5));
  cyl(-2, -3, 4, 0.9, 36, STEEL);
  // 足
  for (const s of [-1, 1]) {
    box(s * 3.4, 1.8, 4, 4, 8, 2.4, WOOD);
    sph(s * 3.4, 0, 8.2, 1.9, 1.9, 1.9, WOODJ);
    seg(s * 3.4, 0, 8.4, s * 3.6, 0, 17.4, 1.6, WOOD);
    sph(s * 3.6, 0, 18, 2.2, 2.2, 2.2, WOODJ);
    seg(s * 3.6, 0, 18, s * 3.8, 0, 28, 2.0, WOOD);
    sph(s * 3.8, 0, 28.6, 2.4, 2.4, 2.4, WOODJ);
  }
  // 骨盤・胴
  sph(0, 0, 31.5, 6.4, 3.6, 3.4, WOOD);
  sph(0, 0, 34.5, 3.2, 3.2, 3.2, WOODJ);
  sph(0, 0, 41, 6.4, 3.8, 6.4, WOOD);
  sph(0, 0, 47.4, 3, 3, 2.4, WOODJ);
  // 首と頭（球）
  cyl(0, 0, 47.5, 1.6, 4, WOODJ);
  sph(0, 0.6, 55, 4.8, 5, 5.6, WOOD);
  box(0, 5.2, 52.6, 0.1, 0.1, 0.1, WOODD);
  // 腕（左：垂れる／右：上げる）
  sph(-8.2, 0, 44.4, 2.2, 2.2, 2.2, WOODJ);
  seg(-8.2, 0, 44.4, -9.2, 0, 35, 1.5, WOOD);
  sph(-9.2, 0, 34.8, 1.8, 1.8, 1.8, WOODJ);
  seg(-9.2, 0, 34.8, -9.6, 0.4, 26.5, 1.3, WOOD);
  sph(-9.6, 0.4, 25.5, 1.7, 1.5, 2.2, WOOD);
  // 右腕（肩から外へ上がる）
  const sx = 8.2, sz = 44.4, th = up * 2.35 + (1 - up) * 0.12;
  const L1 = 9.6, L2 = 8.4;
  const ex = sx + Math.sin(th) * L1, ez = sz - Math.cos(th) * L1;
  const th2 = th + up * 0.7 + (1 - up) * 0.05;
  const hx = ex + Math.sin(th2) * L2, hz = ez - Math.cos(th2) * L2;
  sph(sx, 0, sz, 2.2, 2.2, 2.2, WOODJ);
  seg(sx, 0, sz, ex, 0, ez, 1.5, WOOD);
  sph(ex, 0, ez, 1.8, 1.8, 1.8, WOODJ);
  seg(ex, 0, ez, hx, 0.3, hz, 1.3, WOOD);
  sph(hx, 0.3, hz, 1.7, 1.5, 2.2, WOOD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_mannequin_iso;
},
function(){
const glockenspiel_iso = (() => {
  // 鉄琴　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.333, SX = 4.33, SY = 13.66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const SIL2 = C("#aab6d2", 0.5), WOOD = C("#a8683a", 0.5), WOODL = C("#c08450", 0.5), SIL = C("#cfd6e4", 0.5), SILH = C("#ffffff", 0.2), BLK = C("#26222e", 0.55), BLKH = C("#4a4458", 0.5);
function scene(ph) {
  const n = 8, sp = 4.6, x0 = -(n - 1) / 2 * sp;
  const len = i => 34 - i * 2.6;
  // 木枠（斜めのレール）
  for (const s of [-1, 1]) {
    const ya = s * (len(0) / 2 - 3.5), yb = s * (len(n - 1) / 2 - 3.5);
    seg(x0 - 4, ya, 2.4, -x0 + 4, yb, 2.4, 2.2, WOOD);
    box(x0 - 4, ya, 0, 3, 3, 3, WOODL);
    box(-x0 + 4, yb, 0, 3, 3, 3, WOODL);
  }
  // マレットが叩く音板と時刻
  const hit = [[1, 0.12], [4, 0.37], [2, 0.62], [5, 0.87]];
  const flash = new Array(n).fill(0), mal = [{ i: 1, k: 0 }, { i: 5, k: 0 }];
  for (const [i, t0] of hit) { const d = (ph - t0 + 1) % 1; if (d < 0.06) flash[i] = 1 - d / 0.06; }
  // 音板
  for (let i = 0; i < n; i++) {
    const x = x0 + i * sp, L = len(i);
    const c = flash[i] > 0 ? CM("#cfd6e4", "#ffffff", flash[i], 0.4) : (i % 2 ? SIL : SIL2);
    box(x, 0, 3.4 - flash[i] * 0.5, 3.8, L, 1.8, c);
    sph(x, L / 2 - 2.2, 5.4 - flash[i] * 0.5, 0.5, 0.5, 0.3, BLK);
    sph(x, -L / 2 + 2.2, 5.4 - flash[i] * 0.5, 0.5, 0.5, 0.3, BLK);
  }
  // 二本のマレット（上から交互に叩く）
  const mA = [[1, 0.12], [2, 0.62]], mB = [[4, 0.37], [5, 0.87]];
  for (const [list, off] of [[mA, 1], [mB, -1]]) {
    let xi = list[0][0], z = 14, best = 9;
    for (const [i, t0] of list) {
      const d = ((ph - t0 + 1.5) % 1) - 0.5;
      if (Math.abs(d) < best) { best = Math.abs(d); xi = i; z = d;}
    }
    const d = z, ad = Math.abs(d);
    const hz = 6.6 + Math.min(1, ad / 0.16) * 11;
    const px = x0 + xi * sp;
    const hy = off * 3 + (xi > 2 ? 1 : -1);
    sph(px, hy, hz, 2.1, 2.1, 2.1, BLK, { tex: (lx, ly, lz, nx, ny, nz) => (nx * 0.3 - ny * 0.4 + nz * 0.8 > 0.85 ? BLKH : null) });
    seg(px, hy, hz + 1, px + 2, hy - 4, hz + 11, 0.8, BLK);
    sph(px + 2, hy - 4, hz + 11, 1.2, 1.2, 1.2, BLKH);
  }
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glockenspiel_iso;
},
function(){
const school_handbell_iso = (() => {
  // ハンドベル　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.148, SX = 0, SY = 1.15;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const GOLD = C("#e8b232", 0.55), GOLDD = C("#a8741a", 0.5), BLK = C("#2a2630", 0.55), BLKH = C("#55506a", 0.5), WH = F("#ffffff"), INN = C("#5a3a10", 0.5);
function scene(ph) {
  const th = Math.sin(ph * TAU * 2) * 0.45;
  const pv = [0, 0, 44];
  xf(Ry(th), pv, [0, 0, 22]);
  // 持ち手（革ベルト付きの黒い柄）
  cyl(0, 0, 42, 2.6, 6, BLK);
  cyl(0, 0, 36, 1.9, 6, BLKH);
  cyl(0, 0, 28, 1.7, 8, BLK);
  sph(0, 0, 49, 2.9, 2.9, 2.4, BLK);
  // 金色の鐘（上すぼまり・下ひろがり）
  cone(0, 0, 28, 6.2, 4, 3, GOLD);
  cone(0, 0, 13, 9.6, 6.2, 15, GOLD);
  cone(0, 0, 7, 13.4, 9.6, 6, GOLD);
  cone(0, 0, 4.6, 14.6, 13.4, 2.4, GOLDD);
  cone(0, 0, 3.4, 14.8, 14.6, 1.2, GOLD);
  sph(0, 0, 4, 4.4, 4.4, 2.4, INN);
  xf();
  // 縁からのきらめき（振りの端で）
  const e = Math.abs(Math.sin(ph * TAU * 2));
  if (e > 0.9) {
    const side = Math.sin(ph * TAU * 2) > 0 ? 1 : -1;
    const c = tf(side * 0, 0, 0);
    const sx = 22 + Math.sin(th) * 0, bx = Math.sin(th) * (-22 + 22) ;
    const p = [[side * 16, 0, 2], [side * 20, 0, 7], [side * 12, 6, 0]];
    for (const q of p) { sph(q[0] * 1.0, q[1], q[2], 1.1, 1.1, 1.1, WH); }
  }
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_handbell_iso;
},
function(){
const sewing_kit_iso = (() => {
  // 裁縫セット　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.363, SX = -1.02, SY = 18.06;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const BOX = C("#8ec6ee", 0.45), BOXD = C("#5a9ad0", 0.5), IN = C("#2c4a9a", 0.5), LID = C("#a4d6f6", 0.42), LIDIN = C("#f4f8ff", 0.3), RED = C("#e8383c", 0.55), YEL = C("#f6c43a", 0.5), CRM = C("#f6ecd0", 0.4), PIN = C("#d84a62", 0.5), STEEL = C("#d8deea", 0.4), BLU = C("#3a62d8", 0.5), CLASP = C("#e8c04a", 0.5);
function scene(ph) {
  let o;
  if (ph < 0.1) o = 0; else if (ph < 0.4) o = ease((ph - 0.1) / 0.3); else if (ph < 0.5) o = 1; else if (ph < 0.56) o = 1 - ease((ph - 0.5) / 0.06) * 1.0; else o = 0;
  const open = 1.08 + o * 0.45 - (ph >= 0.56 ? 0 : 0);
  const lidA = ph < 0.5 ? open : (ph < 0.56 ? open : 1.08);
  const W = 30, D = 22, H = 8, t = 1.6;
  // 箱本体
  box(0, 0, 0, W, D, 2, BOXD);
  box(0, D / 2 - t / 2, 2, W, t, H - 2, BOX);
  box(W / 2 - t / 2, 0, 2, t, D, H - 2, BOX);
  box(0, -D / 2 + t / 2, 2, W, t, H - 2, BOX);
  box(-W / 2 + t / 2, 0, 2, t, D, H - 2, BOX);
  box(0, 0, 2, W - 2 * t, D - 2 * t, 1.2, IN);
  box(0, D / 2 + 0.2, 4.4, 4, 0.5, 3.4, CLASP);
  // 中身：赤・黄の糸巻きと赤い針山
  const spool = (x, y, c) => {
    cyl(x, y, 3.2, 3.9, 0.7, CRM);
    cyl(x, y, 3.9, 3, 6.4, c);
    cyl(x, y, 10.3, 3.9, 0.7, CRM);
  };
  spool(-7.5, -3, RED);
  spool(1.5, -4.5, YEL);
  spool(-5.5, 5, BLU);
  sph(8.5, 3.6, 6.4, 5.2, 5.2, 3.6, RED);
  for (const [a, b, c] of [[0.5, 0, 0], [-1.6, 1.6, 1], [1.5, -2, 1], [3, 1.4, 0], [-1, -3, 1]]) {
    const px = 8.5 + a * 1.9, py = 3.6 + b * 1.4;
    seg(px, py, 9.2, px + (c ? 1 : -1), py, 14, 0.4, STEEL);
    sph(px + (c ? 1 : -1), py, 14.4, 0.9, 0.9, 0.9, c ? YEL : PIN);
  }
  // ふた（奥の辺を軸に開く）
  const R = Rx(-lidA * 1);
  xf(Rx(lidA), [0, -D / 2, H], [0, -D / 2, H]);
  box(0, 0, H, W, D, 2, LID);
  box(0, 0, H - 0.01, W - 3, D - 3, 0.3, LIDIN);
  box(0, D / 2 - 1, H + 2, 6, 1, 1, CLASP);
  xf();
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sewing_kit_iso;
},
function(){
const kendo_men_iso = (() => {
  // 剣道の面　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.409, SX = 0, SY = 17.61;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const col = new Uint32Array(len), dkc = new Uint32Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function Cr(b, d) {
    const k = d || 0.58;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function C(h, d) { return Cr(rgb(h), d); }
  // 2色を割合kで混ぜた色の階段（色が変化する部品用）
  function CM(a, b, k, d) { return Cr(mix(rgb(a), rgb(b), k < 0 ? 0 : k > 1 ? 1 : k), d); }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  const TAU = Math.PI * 2, S2 = Math.SQRT1_2, CE = Math.cos(Math.PI / 6);
  const VW = [CE * S2, CE * S2, 0.5], VR = [S2, -S2, 0], VU = [-0.5 * S2, -0.5 * S2, CE];
  const LL = Math.hypot(0.3, 0.5, 0.8), LX = 0.3 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function pulse(ph, a, b) { return ease((ph - a) / (b - a)) * (1 - ease((ph - b) / (b - a + 1e-9))); }

  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  let P = [], GM = null;
  // まとめて回転・移動する：世界座標 = 移動先 + 回転 × (部品座標 − 回転中心)
  function xf(R, p, t) { GM = R ? { R, p: p || [0, 0, 0], t: t || p || [0, 0, 0] } : null; }
  function tf(x, y, z) {
    if (!GM) return [x, y, z];
    const d0 = x - GM.p[0], d1 = y - GM.p[1], d2 = z - GM.p[2], R = GM.R;
    return [GM.t[0] + R[0] * d0 + R[1] * d1 + R[2] * d2, GM.t[1] + R[3] * d0 + R[4] * d1 + R[5] * d2, GM.t[2] + R[6] * d0 + R[7] * d1 + R[8] * d2];
  }
  function mk(type, x, y, z, hx, hy, hz, rp, o) {
    o = o || {};
    let R = o.R || ID;
    if (!o.R && (o.rx || o.ry || o.rz)) R = mul(Rz(o.rz || 0), mul(Ry(o.ry || 0), Rx(o.rx || 0)));
    if (GM) { const c = tf(x, y, z); x = c[0]; y = c[1]; z = c[2]; R = mul(GM.R, R); }
    P.push({ t: type, c: [x, y, z], R, h: [hx, hy, hz], r: rp, tex: o.tex || null, a: o.a || 0, b: o.b || 0, bi: o.bi || 0, g: o.g !== undefined ? 1000 + o.g : P.length });
  }
  // 箱：中心(x,y)・底面z0・幅(x)w・奥行(y)d・高さh
  function box(x, y, z0, w, d, h, rp, o) { mk(0, x, y, z0 + h / 2, w / 2, d / 2, h / 2, rp, o); }
  // 楕円球：中心(x,y,z)・各軸の半径
  function sph(x, y, z, rx, ry, rz, rp, o) { mk(1, x, y, z, rx, ry, rz, rp, o); }
  // 円錐台：底面z0・下半径r0・上半径r1・高さh
  function cone(x, y, z0, r0, r1, h, rp, o) {
    const hz = h / 2, m = Math.max(r0, r1);
    mk(2, x, y, z0 + hz, m, m, hz, rp, Object.assign({}, o, { a: (r0 + r1) / 2, b: (r1 - r0) / (2 * hz) }));
  }
  function cyl(x, y, z0, r, h, rp, o) { cone(x, y, z0, r, r, h, rp, o); }
  // 2点間をつなぐ円柱（太さ＝半径r）
  function seg(x0, y0, z0, x1, y1, z1, r, rp, o) {
    let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(dz) > 0.9) { hx = 1; hz = 0; }
    let ax = hy * dz - hz * dy, ay = hz * dx - hx * dz, az = hx * dy - hy * dx;
    const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
    const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
    const R = [ax, bx, dx, ay, by, dy, az, bz, dz];
    const m = r, hl = l / 2;
    mk(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, m, hl, rp, Object.assign({}, o, { R, a: r, b: 0 }));
  }
  // 円周上に並べる小さな球でリングを作る
  function ring(x, y, z, rad, r, n, rp, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    for (let i = 0; i <= n; i++) {
      const a = s + (e - s) * i / n;
      sph(x + Math.cos(a) * rad, y + Math.sin(a) * rad, z, r, r, r, rp);
    }
  }

  function render() {
    dep.fill(1e9); oid.fill(-1);
    const T = 400, hs = size / 2;
    for (let pi = 0; pi < P.length; pi++) {
      const p = P[pi], R = p.R, cx = p.c[0], cy = p.c[1], cz = p.c[2];
      const hx = p.h[0], hy = p.h[1], hz = p.h[2];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const lx = (k & 1 ? hx : -hx), ly = (k & 2 ? hy : -hy), lz = (k & 4 ? hz : -hz);
        const wx = cx + R[0] * lx + R[1] * ly + R[2] * lz;
        const wy = cy + R[3] * lx + R[4] * ly + R[5] * lz;
        const wz = cz + R[6] * lx + R[7] * ly + R[8] * lz;
        const u = wx * VR[0] + wy * VR[1], v = wx * VU[0] + wy * VU[1] + wz * VU[2];
        const X = hs + SX + u * SC, Y = hs + SY - v * SC;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(size - 1, Math.ceil(x1));
      const iy0 = Math.max(0, Math.floor(y0)), iy1 = Math.min(size - 1, Math.ceil(y1));
      // 世界→部品ローカル（転置回転）
      const ox = T * VW[0] - cx, oy = T * VW[1] - cy, oz = T * VW[2] - cz;
      const o0x = R[0] * ox + R[3] * oy + R[6] * oz, o0y = R[1] * ox + R[4] * oy + R[7] * oz, o0z = R[2] * ox + R[5] * oy + R[8] * oz;
      const rux = R[0] * VR[0] + R[3] * VR[1], ruy = R[1] * VR[0] + R[4] * VR[1], ruz = R[2] * VR[0] + R[5] * VR[1];
      const rvx = R[0] * VU[0] + R[3] * VU[1] + R[6] * VU[2], rvy = R[1] * VU[0] + R[4] * VU[1] + R[7] * VU[2], rvz = R[2] * VU[0] + R[5] * VU[1] + R[8] * VU[2];
      const dx = -(R[0] * VW[0] + R[3] * VW[1] + R[6] * VW[2]), dy = -(R[1] * VW[0] + R[4] * VW[1] + R[7] * VW[2]), dz = -(R[2] * VW[0] + R[5] * VW[1] + R[8] * VW[2]);
      const type = p.t, A0 = p.a, B0 = p.b;
      for (let Y = iy0; Y <= iy1; Y++) {
        const v = -(Y + 0.5 - hs - SY) / SC;
        for (let X = ix0; X <= ix1; X++) {
          const u = (X + 0.5 - hs - SX) / SC;
          const qx = o0x + u * rux + v * rvx, qy = o0y + u * ruy + v * rvy, qz = o0z + u * ruz + v * rvz;
          let t = 1e9, nx = 0, ny = 0, nz = 0;
          if (type === 0) {
            let tn = -1e9, tf = 1e9, ax = 0;
            let i1 = (-hx - qx) / (dx || 1e-9), i2 = (hx - qx) / (dx || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 0; } if (i2 < tf) tf = i2;
            i1 = (-hy - qy) / (dy || 1e-9); i2 = (hy - qy) / (dy || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 1; } if (i2 < tf) tf = i2;
            i1 = (-hz - qz) / (dz || 1e-9); i2 = (hz - qz) / (dz || 1e-9);
            if (i1 > i2) { const s = i1; i1 = i2; i2 = s; }
            if (i1 > tn) { tn = i1; ax = 2; } if (i2 < tf) tf = i2;
            if (tn > tf) continue;
            t = tn;
            if (ax === 0) nx = dx > 0 ? -1 : 1; else if (ax === 1) ny = dy > 0 ? -1 : 1; else nz = dz > 0 ? -1 : 1;
          } else if (type === 1) {
            const sx = qx / hx, sy = qy / hy, sz = qz / hz, ex = dx / hx, ey = dy / hy, ez = dz / hz;
            const a = ex * ex + ey * ey + ez * ez, b = sx * ex + sy * ey + sz * ez, c = sx * sx + sy * sy + sz * sz - 1;
            const disc = b * b - a * c;
            if (disc < 0) continue;
            t = (-b - Math.sqrt(disc)) / a;
            nx = (qx + t * dx) / (hx * hx); ny = (qy + t * dy) / (hy * hy); nz = (qz + t * dz) / (hz * hz);
          } else {
            // 円錐台（z軸方向）：側面と上下のふた
            const a = A0, b = B0;
            const QA = dx * dx + dy * dy - b * b * dz * dz;
            const QB = 2 * (qx * dx + qy * dy - b * dz * (a + b * qz));
            const QC = qx * qx + qy * qy - (a + b * qz) * (a + b * qz);
            let best = 1e9, kind = 0;
            if (Math.abs(QA) > 1e-9) {
              const disc = QB * QB - 4 * QA * QC;
              if (disc >= 0) {
                const sq = Math.sqrt(disc);
                const r1 = (-QB - sq) / (2 * QA), r2 = (-QB + sq) / (2 * QA);
                const ta = r1 < r2 ? r1 : r2, tb = r1 < r2 ? r2 : r1;
                let zz = qz + ta * dz;
                if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = ta; kind = 1; }
                else {
                  zz = qz + tb * dz;
                  if (zz >= -hz && zz <= hz && a + b * zz > 0) { best = tb; kind = 1; }
                }
              }
            }
            if (dz !== 0) {
              const tt = (hz - qz) / dz, tbm = (-hz - qz) / dz;
              let tx = qx + tt * dx, ty = qy + tt * dy;
              const rt = a + b * hz;
              if (tt < best && tx * tx + ty * ty <= rt * rt) { best = tt; kind = 2; }
              tx = qx + tbm * dx; ty = qy + tbm * dy;
              const rb = a - b * hz;
              if (tbm < best && tx * tx + ty * ty <= rb * rb) { best = tbm; kind = 3; }
            }
            if (kind === 0) continue;
            t = best;
            if (kind === 1) { nx = qx + t * dx; ny = qy + t * dy; nz = -b * (a + b * (qz + t * dz)); }
            else nz = kind === 2 ? 1 : -1;
          }
          const idx = Y * size + X;
          if (t >= dep[idx]) continue;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          let rp = p.r;
          if (p.tex) {
            const r2 = p.tex(qx + t * dx, qy + t * dy, qz + t * dz, nx, ny, nz);
            if (r2) rp = r2;
          }
          const wnx = R[0] * nx + R[1] * ny + R[2] * nz, wny = R[3] * nx + R[4] * ny + R[5] * nz, wnz = R[6] * nx + R[7] * ny + R[8] * nz;
          const l = wnx * LX + wny * LY + wnz * LZ + p.bi;
          const lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.4 ? 2 : l > 0.15 ? 1 : 0;
          dep[idx] = t; oid[idx] = p.g; col[idx] = rp[lv]; dkc[idx] = rp[0];
        }
      }
    }
    // 手前の部品の縁に、その部品自身の最暗色で細い輪郭を入れる
    const out = new Uint32Array(len);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (oid[i] < 0) continue;
        let c = col[i];
        const t0 = dep[i], o0 = oid[i];
        if (x > 0 && oid[i - 1] >= 0 && oid[i - 1] !== o0 && dep[i - 1] > t0 + 2.5) c = dkc[i];
        else if (x < size - 1 && oid[i + 1] >= 0 && oid[i + 1] !== o0 && dep[i + 1] > t0 + 2.5) c = dkc[i];
        else if (y > 0 && oid[i - size] >= 0 && oid[i - size] !== o0 && dep[i - size] > t0 + 2.5) c = dkc[i];
        else if (y < size - 1 && oid[i + size] >= 0 && oid[i + size] !== o0 && dep[i + size] > t0 + 2.5) c = dkc[i];
        out[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (out[i]) { px[i] = out[i]; continue; }
        px[i] = ((x > 0 && out[i - 1]) || (x < size - 1 && out[i + 1]) || (y > 0 && out[i - size]) || (y < size - 1 && out[i + size])) ? OUT : 0;
      }
    }
  }

const NAVY = C("#26356e", 0.5), NAVYL = C("#3a4f94", 0.48), NAVYD = C("#161d44", 0.5), RED = C("#e02c3c", 0.55), SIL = C("#d0d8e6", 0.45), SILD = C("#8e98b0", 0.5), IN = F("#1a1626");
function scene(ph) {
  const sw = Math.sin(ph * TAU * 2) * 0.1;
  const pos = ph * 130 - 40;
  const grille = (cx, cy, cz) => (lx, ly, lz) => {
    const s = (cx + lx) * 1.0 - (cy + ly) * 1.0 + (cz + lz) * 0.9;
    return Math.abs(s - pos) < 3.2 ? C("#ffffff", 0.2) : null;
  };
  const YW = -0.5, RZ = Rz(YW);
  const rot = p => [RZ[0] * p[0] + RZ[1] * p[1], RZ[3] * p[0] + RZ[4] * p[1], p[2]];
  xf(RZ, [0, 0, 0], [0, 0, 0]);
  // 頭の布団（紺の丸い帽子部分）
  sph(0, -2, 22, 13.5, 12, 10.5, NAVY);
  box(0, -9, 14, 24, 4, 8, NAVYD);
  // 面の内側（暗い顔の穴）
  sph(0, 6, 17, 10.4, 7, 9.5, IN);
  // 面金：縦棒
  const zt = 24.5, zb = 6;
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.1, ysurf = 13.4 - Math.abs(x) * Math.abs(x) * 0.028;
    seg(x, ysurf, zt - Math.abs(x) * 0.12, x * 0.78, ysurf + 1.6, zb + Math.abs(x) * 0.35, 0.55, SIL, { tex: grille(0, 0, 0), g: 3 });
  }
  // 面金：横棒
  for (let k = 0; k < 6; k++) {
    const z = zt - 1 - k * 3.4;
    let prev = null;
    for (let i = -5; i <= 5; i++) {
      const x = i * 2.1, ys = 13.4 - Math.abs(x) * Math.abs(x) * 0.028 + (z < 12 ? 1.6 * (1 - (z - zb) / 6) : 0);
      if (prev) seg(prev[0], prev[1], z, x, ys, z, 0.6, SIL, { tex: grille(0, 0, 0), g: 3 });
      prev = [x, ys];
    }
  }
  // 面金の枠（上と下）
  box(0, 12.2, 25.6, 20.5, 1.6, 2, SILD);
  sph(0, 14.4, 5.2, 7.6, 3, 2, SILD);
  // 赤い飾り（額の布）
  box(0, 7.4, 22.4, 18, 1.6, 2.2, RED);
  // 左右の面垂れ（わずかに揺れる）
  for (const s of [-1, 1]) {
    xf(mul(RZ, Ry(sw * s)), [s * 12, 0, 18], rot([s * 12, 0, 18]));
    box(s * 15.5, 0, 3, 7.2, 13, 15, NAVYL);
    box(s * 15.5, 0, 3, 7.4, 13.2, 1.6, RED);
    box(s * 15.5, 0, 9.2, 7.4, 13.2, 1.2, RED);
    xf(RZ, [0, 0, 0], [0, 0, 0]);
  }
  // 垂（のど）
  box(0, 13.8, 3, 11, 3.6, 4.4, NAVYL);
  box(0, 14.2, 3, 11.2, 3.8, 1.2, RED);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kendo_men_iso;
}
]);
