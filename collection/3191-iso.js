window.pixelBatch("3191-iso",[
function(){
const kyudo_bow_iso = (() => {
  // 弓道の和弓　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.06, SX = -5.83, SY = 32.07;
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

const LAC = C("#2a2630", 0.55), LACH = C("#5a5470", 0.5), GRP = C("#f4efe2", 0.38), BAND = C("#7a4a2a", 0.5), STR = F("#f8f4ea"), STRD = C("#cfc7b0", 0.4);
function scene(ph) {
  const pull = ph < 0.1 ? 0 : ph < 0.34 ? ease((ph - 0.1) / 0.24) : ph < 0.4 ? 1 : ph < 0.43 ? 1 - ease((ph - 0.4) / 0.03) * 1.12 : ph < 0.7 ? -0.12 * Math.cos((ph - 0.43) * TAU * 5.5) * Math.max(0, 1 - (ph - 0.43) / 0.27) : 0;
  const lat = [0.62, -0.62], Z = 64;
  // 弓の曲線（後ろへ反った細長い和弓）
  const pt = s => {
    const z = 3 + Z * s;
    const bulge = -6.5 * Math.sin(Math.PI * Math.pow(s, 0.85)) + (s < 0.33 ? 0 : 0);
    return [bulge * 0.707, -bulge * 0.707, z];
  };
  const n = 30, pts = [];
  for (let i = 0; i <= n; i++) pts.push(pt(i / n));
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1], s = (i + 0.5) / n;
    const rr = 1.5 - Math.abs(s - 0.5) * 0.35;
    const wrap = s > 0.32 && s < 0.46;
    seg(a[0], a[1], a[2], b[0], b[1], b[2], wrap ? 1.9 : rr, wrap ? GRP : LAC, { g: 2 });
  }
  for (const s of [0.2, 0.5, 0.78]) { const p = pt(s); sph(p[0], p[1], p[2], 1.9, 1.9, 0.9, BAND); }
  // 弦（弦をひくと中央が後ろに引かれる）
  const t0 = pts[0], t1 = pts[n];
  const m = [0.5 * (t0[0] + t1[0]), 0.5 * (t0[1] + t1[1]), 0.5 * (t0[2] + t1[2])];
  const dd = pull * 14 + 5.2;
  const mx = m[0] + 0.707 * dd, my = m[1] - 0.707 * dd, mz = pt(0.38)[2] + 3;
  seg(t0[0], t0[1], t0[2], mx, my, mz, 0.5, STR, { g: 4 });
  seg(mx, my, mz, t1[0], t1[1], t1[2], 0.5, STR, { g: 4 });
  sph(t0[0], t0[1], t0[2], 1.2, 1.2, 1.2, STRD);
  sph(t1[0], t1[1], t1[2], 1.2, 1.2, 1.2, STRD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kyudo_bow_iso;
},
function(){
const line_marker_iso = (() => {
  // ライン引き　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.393, SX = 10.1, SY = 25.42;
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

const BLU = C("#2e7ae6", 0.5), BLUD = C("#1c4aa4", 0.5), BLK = C("#2a2630", 0.55), BLKL = C("#4e4a60", 0.5), SIL = C("#c8d0de", 0.45), WH = C("#ffffff", 0.2), LIME = C("#f4f6f8", 0.3), LIMED = C("#c8d0dc", 0.4), INS = C("#e8ecf2", 0.3), BLUL = C("#58a0f4", 0.45);
function scene(ph) {
  const roll = ph * TAU * 2;
  const bob = Math.sin(ph * TAU * 4) * 0.25;
  const wheel = (y) => {
    const R = 7;
    cyl(0, y, 0, 0.1, 0.1, BLK);
    cone(-2, y, 0, R, R, 3.4, BLK, { rx: Math.PI / 2, tex: (lx, ly, lz, nx, ny, nz) => {
      if (Math.abs(nz) > 0.7) return null;
      const a = Math.atan2(ly, lx) + roll;
      return Math.sin(a * 6) > 0.35 ? BLKL : null;
    } });
  };
  // 車輪（軸は左右）
  for (const s of [-1, 1]) {
    const y = s * 9.2;
    cyl(-2, y, 0, 0.01, 0.01, BLK);
    mk(2, -2, y + s * 0, 7.2, 7, 7, 1.8, BLK, { rx: Math.PI / 2, a: 7, b: 0, tex: (lx, ly, lz, nx, ny, nz) => {
      if (Math.abs(nz) > 0.7) return Math.hypot(lx, ly) < 3.2 ? SIL : null;
      const a = Math.atan2(ly, lx) - roll;
      return Math.sin(a * 5) > 0.4 ? BLKL : null;
    } });
  }
  // 車軸
  seg(-2, -10, 7.2, -2, 10, 7.2, 0.9, SIL);
  // 青い粉入れ（ホッパー）
  box(-2, 0, 9 + bob, 22, 12, 9, BLU);
  box(-2, 0, 18 + bob, 24, 14, 1.6, BLUD);
  box(-2, 0, 19.6 + bob, 19, 9, 0.6, INS);
  box(-2, 6.1, 11 + bob, 18, 0.3, 4, BLUL);
  // 底の出口（右手前）
  box(9.8, 0, 6.6 + bob, 4, 6, 2.6, BLUD);
  // 押し手（長い柄）
  seg(-12, 0, 12 + bob, -29, 0, 30 + bob, 1.2, SIL);
  seg(-29, -7, 30 + bob, -29, 7, 30 + bob, 1.2, BLK);
  // 石灰粉がふわっと出て消える
  for (let i = 0; i < 6; i++) {
    const s = ((ph * 2 + i / 6) % 1);
    const r = 0.8 + Math.sin(s * Math.PI) * 2.6;
    sph(11 + s * 1.5 - 9 * s, (i % 2 ? 1.4 : -1.4) * s, 6.2 - s * 4 + Math.sin(s * Math.PI) * 4, r, r, r, LIME);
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
return line_marker_iso;
},
function(){
const gym_mat_iso = (() => {
  // 体操マット　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.216, SX = 0, SY = 4.26;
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

const CAN2 = C("#dcc38e", 0.5), CAN3 = C("#c9ab74", 0.55), CAN = C("#ead5a6", 0.5), CAND = C("#c9ab74", 0.5), GRN = C("#2f9a58", 0.6), GRD = C("#1c5e36", 0.5);
function scene(ph) {
  const dip = pulse(ph, 0.12, 0.38) * 5 + pulse(ph, 0.55, 0.72) * 1.5;
  const W = 44, D = 26, nx = 16, ny = 9, tw = W / nx, td = D / ny, H = 8;
  box(0, 0, 0, W, D, 2, CAND, { g: 1 });
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = -W / 2 + tw * (i + 0.5), y = -D / 2 + td * (j + 0.5);
    const g = Math.exp(-((x / 10) * (x / 10) + (y / 6.5) * (y / 6.5)));
    const edgeLine = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
    const dd = dip * g; box(x, y, 2, tw + 0.1, td + 0.1, H - 2 - dd, dd > 3 ? CAN3 : dd > 1.3 ? CAN2 : CAN, { g: 1 });
  }
  // 側面の持ち手ループ
  box(-8, D / 2 + 0.6, 3, 8, 1.6, 2.6, GRN);
  box(-8, D / 2 + 0.7, 3.6, 5, 1.6, 1.2, GRD);
  box(W / 2 + 0.6, 4, 3, 1.6, 8, 2.6, GRN);
  box(W / 2 + 0.7, 4, 3.6, 1.6, 5, 1.2, GRD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gym_mat_iso;
},
function(){
const ball_cart_iso = (() => {
  // ボールかご　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.278, SX = 0, SY = 18.21;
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

const PIPE = C("#c4ccdc", 0.5), PIPED = C("#8890a8", 0.5), NET = C("#2c68d8", 0.5), NETL = C("#5a94f0", 0.45), WH = C("#f8f6ee", 0.35), YEL = C("#f8d030", 0.5), BLU = C("#2a58c8", 0.5), WHL = C("#2c2a34", 0.55), IN = C("#14308a", 0.5);
function scene(ph) {
  const bob = Math.max(0, Math.sin(ph * TAU * 2)) * 1.5;
  const bulge = Math.sin(ph * TAU * 2 - 0.5) * 0.7;
  const W = 28, D = 20;
  // 脚（折りたたみ式のパイプ）
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    seg(sx * (W / 2 - 1.5), sy * (D / 2 - 1.5), 22, sx * (W / 2 + 2), sy * (D / 2 + 2), 3.4, 1.0, PIPE);
    sph(sx * (W / 2 + 2), sy * (D / 2 + 2), 2.4, 1.9, 1.9, 1.9, WHL);
  }
  // 下の横バー
  for (const sx of [-1, 1]) seg(sx * (W / 2 + 0.8), -D / 2 - 0.8, 9, sx * (W / 2 + 0.8), D / 2 + 0.8, 9, 0.8, PIPED);
  for (const sy of [-1, 1]) seg(-W / 2 - 0.8, sy * (D / 2 + 0.8), 9, W / 2 + 0.8, sy * (D / 2 + 0.8), 9, 0.8, PIPED);
  // 網かご（側面は網目模様）
  const net = (lx, ly, lz) => ((Math.floor((lx + lz + 100) / 3) + Math.floor((lz - lx + 100) / 3)) % 2) ? NETL : null;
  const net2 = (lx, ly, lz) => ((Math.floor((ly + lz + 100) / 3) + Math.floor((lz - ly + 100) / 3)) % 2) ? NETL : null;
  box(0, 0, 21, W, D, 1.5, NET);
  box(0, D / 2 - 0.6 + bulge, 22, W, 1.2, 12, NET, { tex: net });
  box(W / 2 - 0.6 + bulge, 0, 22, 1.2, D, 12, NET, { tex: net2 });
  box(0, -D / 2 + 0.6, 22, W, 1.2, 12, NET, { tex: net });
  box(-W / 2 + 0.6, 0, 22, 1.2, D, 12, NET, { tex: net2 });
  box(0, 0, 22, W - 2.4, D - 2.4, 1, IN);
  // ボール
  const pos = [[-8, -4, 0], [0, -5, 1], [8, -4, 2], [-8, 4, 3], [0, 3.5, 4], [8, 4, 5], [-4, 0, 6], [4, 0, 7]];
  pos.forEach((p, i) => {
    const bz = 32 + (i > 5 ? 3.6 : 0) + Math.max(0, Math.sin(ph * TAU * 2 + i * 0.9)) * 1.4 + bob * (i % 3 ? 0.5 : 1) * 0.4;
    sph(p[0], p[1], bz, 4.4, 4.4, 4.4, WH, { tex: (lx, ly, lz) => {
      const lon = Math.atan2(ly, lx) + i, lat = lz / 4.4;
      const b = Math.sin(lon * 3 + lat * 1.2);
      if (b > 0.5) return YEL; if (b < -0.55) return BLU; return null;
    } });
  });
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ball_cart_iso;
},
function(){
const starter_pistol_iso = (() => {
  // 競技用ピストル　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.531, SX = -9.57, SY = 0.77;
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

const SIL = C("#cdd4e2", 0.5), SILD = C("#8892aa", 0.5), BLK = C("#26222e", 0.55), BLKL = C("#4c465c", 0.5), WH = C("#ffffff", 0.18), SMK = C("#fdfdfd", 0.2), FLS = F("#ffe85a");
function scene(ph) {
  const trig = pulse(ph, 0.08, 0.2), rec = pulse(ph, 0.2, 0.3);
  const T = 0.5;
  xf(Ry(-T), [0, 0, 0], [0, 0, 0]);
  // 銃身とスライド
  seg(6, 0, 5.2, 24, 0, 5.2, 2.0, SILD);
  box(-2 - rec * 1.2, 0, 3, 22, 5.2, 5.6, SIL);
  box(-2 - rec * 1.2, 0, 8.6, 22, 2.4, 0.9, SILD);
  box(-12 - rec * 1.2, 0, 8.6, 2.2, 2.4, 1.8, SILD);
  sph(24.2, 0, 5.2, 0.9, 1.2, 1.2, BLK);
  // フレームとグリップ
  box(-1, 0, -1.2, 20, 4.4, 4.4, SILD);
  box(-9, 0, -14, 6.6, 4.8, 14, BLK, { ry: 0.0 });
  box(-9.2, 0, -14.4, 7, 5.2, 1.4, BLKL);
  // 引き金と用心金
  box(4.4 - trig * 1.4, 0, -4.4, 1.2, 1.2, 3.4, SILD);
  box(2, 0, -6.4, 8, 1.4, 1.2, SILD);
  box(-1.8, 0, -6.4, 1.2, 1.4, 5, SILD);
  box(5.8, 0, -6.4, 1.2, 1.4, 3, SILD);
  xf();
  // 煙玉
  const s = (ph - 0.16 + 1) % 1;
  if (s < 0.5) {
    const m = tf(25, 0, 5.2);
    const k = s / 0.5, r = 1.2 + Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.5) * 6 * (1 - ease((k - 0.7) / 0.3));
    if (r > 0.3) sph(m[0] + 3 * k, m[1], m[2] + 4 + k * 18, r, r, r, SMK);
    if (k < 0.12) sph(m[0] + 2, m[1], m[2] + 1, 3.6, 3.6, 3.6, FLS);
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
return starter_pistol_iso;
},
function(){
const tamaire_basket_iso = (() => {
  // 玉入れのかご　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 0.984, SX = -0.25, SY = 21.65;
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

const POLE = C("#f4f4f2", 0.4), POLED = C("#c8cbd6", 0.45), RIM = C("#e02a3a", 0.55), NETC = C("#f6f8fc", 0.38), NETD = C("#b6bed2", 0.45), BALL = C("#ff3a3a", 0.5), INSIDE = C("#8890aa", 0.5), FOOT = C("#9aa2b8", 0.5);
function scene(ph) {
  const hit = ph > 0.5 ? ph - 0.5 : 0;
  const sway = ph > 0.5 ? Math.sin(hit * TAU * 3.5) * 0.16 * Math.max(0, 1 - hit / 0.5) : 0;
  // 支柱と脚
  cyl(0, 0, 0, 11, 2.4, FOOT);
  cyl(0, 0, 2, 1.9, 30, POLE);
  const zp = 32, piv = [0, 0, zp];
  xf(Rx(sway), piv, piv);
  cyl(0, 0, zp - 0.1, 2.6, 2.6, POLED);
  // 網かご（下がすぼまる円錐）
  const netTex = (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.6) return INSIDE;
    const a = Math.atan2(ly, lx) * 6;
    return (Math.floor(a + 100) + Math.floor(lz / 2.6 + 100)) % 2 ? NETD : null;
  };
  cone(0, 0, zp + 2.4, 4.5, 12, 18, NETC, { tex: netTex });
  // 赤い縁
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * TAU, b = (i + 1) / 28 * TAU;
    seg(Math.cos(a) * 12, Math.sin(a) * 12, zp + 20.4, Math.cos(b) * 12, Math.sin(b) * 13, zp + 20.4, 1.4, RIM, { g: 4 });
  }
  xf();
  // 赤い玉：下から弧を描いて飛び込む
  if (ph < 0.46) {
    const k = ph / 0.46;
    const S = [28, 24, 8], E = [0, 0, zp + 22];
    const x = S[0] + (E[0] - S[0]) * k, y = S[1] + (E[1] - S[1]) * k;
    const z = S[2] + (E[2] - S[2]) * k + Math.sin(k * Math.PI) * 16;
    const r = 3.8 * Math.min(1, k * 8);
    if (r > 1) sph(x, y, z, r, r, r, BALL);
  } else if (ph < 0.56) {
    const k = (ph - 0.46) / 0.1;
    const z = zp + 22 - k * 9;
    sph(0, 0, z, 3.8, 3.8, 3.8, BALL);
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
return tamaire_basket_iso;
},
function(){
const cheering_megaphone_iso = (() => {
  // 応援メガホン　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.292, SX = 0, SY = 20.67;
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

const RED = C("#e0243a", 0.55), REDD = C("#9a1228", 0.5), BLU = C("#2462e0", 0.55), BLUD = C("#143c9c", 0.5), WH = C("#f8f8f4", 0.35), WHB = C("#c8cee0", 0.4), SIL = C("#d0d8e6", 0.45);
function scene(ph) {
  // 二回パチンと打ち合わせる
  const c = pulse(ph, 0.12, 0.3) + pulse(ph, 0.5, 0.68);
  const th = 0.5 - Math.min(1, c) * 0.38;
  const pos = (ph * 150) - 40;
  const mega = (s, main, dark, light) => {
    // s=+1：右側（赤）、s=-1：左側（青）。画面の左右方向（x−y）へ倒す
    const R = Rax(1, 1, 0, -s * th);
    xf(R, [0, 0, 0], [s * 2.2 * 0.707, -s * 2.2 * 0.707, 0]);
    const tx = (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.6) return dark;
      const q = lz + 17;
      const spos = ((pos + (s > 0 ? 0 : 40)) % 200) / 2.2 - 8;
      if (Math.abs(q - spos) < 2.6) return light;
      if (q > 13 && q < 18) return WH;
      return null;
    };
    cone(0, 0, 0, 3.4, 9.2, 34, main, { tex: tx, bi: 0.25 });
    cone(0, 0, 34, 9.4, 9.9, 1.8, dark);
    cone(0, 0, -2, 3.8, 3.4, 2, WH);
    box(5.6, 0, 6, 1.4, 4, 3, WHB);
    xf();
  };
  mega(1, RED, REDD, C("#ff8a96", 0.4));
  mega(-1, BLU, BLUD, C("#8ab8ff", 0.4));
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheering_megaphone_iso;
},
function(){
const euphonium_horn_iso = (() => {
  // ユーフォニアム　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.069, SX = 0.27, SY = 32.07;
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

const CAP = F("#5c3a0c"), GOLD = C("#e8b030", 0.5), GOLDD = C("#a8701a", 0.5), SIL = C("#d4dae8", 0.45), PEARL = C("#f6f0dc", 0.4), INN = C("#7a4a10", 0.5), HI = C("#fff4c8", 0.2);
function scene(ph) {
  const pos = ph * 120 - 30;
  // 上向きの大きな朝顔（ベル）
  cone(-9, -6, 24, 3.4, 14, 28, GOLD, { bi: 0.5, tex: (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.6) return CAP;
    return Math.abs(lz * 1.6 + (lx + ly) * 1.0 - pos + 25) < 3.4 ? HI : null;
  } });
  cone(-9, -6, 51.2, 14.2, 14.8, 1.6, GOLDD, { bi: 0.5 });
  // 丸く巻かれた管（二重のリング）
  ring3(0, 0, 20, 14.5, 2.2, 0);
  ring3(0, 0, 20, 9.6, 2.0, 0.4);
  ring3(0, 3.8, 20, 12, 2.0, 0.2);
  seg(-9, -6, 25, -9, -4, 21, 2.2, GOLD);
  // 三つの銀ピストン（順に押し下がる）
  const dn = [pulse(ph, 0.1, 0.22), pulse(ph, 0.26, 0.38), pulse(ph, 0.42, 0.54)];
  for (let i = 0; i < 3; i++) {
    const x = 13, y = -6 + i * 6;
    cyl(x, y, 14, 3, 14, GOLD);
    cyl(x, y, 28, 2.2, 1.2, GOLDD);
    const d = dn[i] * 3.4;
    cyl(x, y, 29 - d, 1.0, 5.6, SIL);
    cyl(x, y, 34.6 - d, 2.3, 1.4, SIL);
    cyl(x, y, 36 - d, 1.7, 0.8, PEARL);
  }
  // 吹き口へのパイプ
  seg(13, 10, 20, 20, 16, 30, 1.4, GOLD);
  cone(20, 16, 29, 1.5, 2.8, 4, SIL, { rx: 0 });
  seg(-4, 4, 14, 13, 10, 20, 1.6, GOLD);
}
function ring3(x, y, z, rad, r, hue) {
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU;
    seg(x + Math.cos(a) * rad, y, z + Math.sin(a) * rad, x + Math.cos(b) * rad, y, z + Math.sin(b) * rad, r, GOLD, { g: 6 + Math.round(hue * 10) });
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
return euphonium_horn_iso;
},
function(){
const shogi_clock_iso = (() => {
  // 対局時計　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.319, SX = 0, SY = 7.58;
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

const WOOD = C("#6a3a22", 0.5), WOODL = C("#8a5634", 0.5), WOODD = C("#46261a", 0.5), WHT = C("#f6f0e0", 0.35), INK = F("#241a28"), RED = C("#e02830", 0.55), REDD = C("#8e1018", 0.5), SIL = C("#d0d8e6", 0.45), GOLD = C("#e0b24a", 0.5), HND = F("#1c1624");
function scene(ph) {
  // 右のボタンが押されると左が上がる（その逆もある）
  const sr = pulse(ph, 0.1, 0.22) * 0 + (ph > 0.12 && ph < 0.56 ? 1 : 0) * 0;
  const rDown = ph < 0.1 ? 0 : ph < 0.16 ? ease((ph - 0.1) / 0.06) : ph < 0.58 ? 1 : ph < 0.64 ? 1 - ease((ph - 0.58) / 0.06) : 0;
  const lUp = rDown;
  const lDown = 1 - lUp;
  const ctrR = 0.5 * rDown;
  const W = 44, D = 17, H = 12;
  box(0, 0, 0, W + 2, D + 2, 2, WOODD);
  box(0, 0, 2, W, D, H - 2, WOOD);
  box(0, 0, H, W + 1, D + 1, 1.4, WOODL);
  // 前面（+y）に丸い時計二つ
  for (const s of [-1, 1]) {
    const x = s * 10.5, f = D / 2;
    cyl(x, f, 0, 0.1, 0.1, SIL);
    mk(2, x, f + 0.5, 7.4, 7.6, 7.6, 0.6, SIL, { rx: -Math.PI / 2, a: 7.6, b: 0 });
    mk(2, x, f + 1.1, 7.4, 6.4, 6.4, 0.4, WHT, { rx: -Math.PI / 2, a: 6.4, b: 0, tex: (lx, ly, lz, nx, ny, nz) => {
      const rr = Math.hypot(lx, ly);
      if (Math.abs(nz) < 0.5) return null;
      if (rr > 5.1 && rr < 6.2) { const a = Math.atan2(ly, lx); if (Math.abs(((a / (TAU / 12)) % 1)) < 0.13 || Math.abs(((a / (TAU / 12)) % 1)) > 0.87) return INK; }
      return null;
    } });
    // 針（短針と長針）
    const act = s > 0 ? 0 : 1;
    const run = s < 0 ? (ph > 0.64 || ph < 0.1 ? 1 : 0) : (ph > 0.16 && ph < 0.58 ? 1 : 0);
    const tprog = s > 0 ? (ph < 0.16 ? 0 : ph < 0.58 ? (ph - 0.16) / 0.42 : 1) : (ph < 0.1 ? (ph + 0.36) / 0.46 : ph > 0.64 ? (ph - 0.64) / 0.46 : 1);
    const la = s > 0 ? ph * TAU * 0 + 1.2 + tprog * 0.55 : 2.6 + tprog * 0.55;
    const ha = s > 0 ? 4.0 + tprog * 0.14 : 0.4 + tprog * 0.14;
    seg(x, f + 1.7, 7.4, x + Math.sin(la) * 5, f + 1.7, 7.4 + Math.cos(la) * 5, 0.5, HND);
    seg(x, f + 1.7, 7.4, x + Math.sin(ha) * 3.2, f + 1.7, 7.4 + Math.cos(ha) * 3.2, 0.75, HND);
    sph(x, f + 1.8, 7.4, 0.9, 0.5, 0.9, GOLD);
  }
  // 上の赤いボタン二つ
  for (const s of [-1, 1]) {
    const up = s > 0 ? 1 - rDown : lUp;
    const dz = (1 - up) * 2.4;
    const x = s * 11;
    cyl(x, -1, H + 1.4, 5, 1.2, SIL);
    cyl(x, -1, H + 2.6 - dz, 4, 3.6, RED);
    cyl(x, -1, H + 6.2 - dz, 4, 0.9, C("#ff6a72", 0.4));
  }
  // 中央のつまみ
  cyl(0, 1, H + 1.4, 1.8, 1, GOLD);
}


  return function(frame = 0) {
    P = []; GM = null;
    scene((((frame % N) + N) % N) / N);
    render();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shogi_clock_iso;
},
function(){
const championship_flag_iso = (() => {
  // 優勝旗　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 60, SC = 1.192, SX = 0, SY = 32.48;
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

const FLAG = C("#b8142c", 0.55), FLAGL = C("#d82840", 0.5), GOLD = C("#f0bc3c", 0.55), GOLDD = C("#a87414", 0.5), CORD = C("#e8c050", 0.5);
function scene(ph) {
  const YW = -0.55, RZ = Rz(YW);
  xf(RZ, [0, 0, 0], [0, 0, 0]);
  const W = 38, Hf = 30, zt = 44, zb = zt - Hf, n = 30, sw = W / n;
  // 金の竿と先端
  seg(-W / 2 - 4, 0, zt + 5, W / 2 + 4, 0, zt + 5, 1.5, GOLD);
  sph(-W / 2 - 4.6, 0, zt + 5, 2.5, 2.5, 2.5, GOLD);
  sph(W / 2 + 4.6, 0, zt + 5, 2.5, 2.5, 2.5, GOLD);
  cone(-W / 2 - 4.6, 0, zt + 7, 1.8, 0.2, 5, GOLD);
  cone(W / 2 + 4.6, 0, zt + 7, 1.8, 0.2, 5, GOLD);
  // 旗布（左から右へ波打つ）
  const wave = (x) => Math.sin(x * 0.28 - ph * TAU * 2) * 4.8 * (0.35 + 0.65 * (x + W / 2) / W);
  const dwave = (x) => Math.atan(Math.cos(x * 0.28 - ph * TAU * 2) * 4.8 * 0.28 * (0.35 + 0.65 * (x + W / 2) / W));
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + sw * (i + 0.5), y = wave(x);
    const tex = (lx, ly, lz, nx, ny, nz) => {
      const z = zb + Hf / 2 + lz;
      if (z > zt - 2.2 || z < zb + 2.4) return GOLD;
      if (Math.abs(x) > W / 2 - 3.2) return GOLD;
      if (Math.hypot(x, z - (zb + Hf / 2)) < 7.2 && Math.hypot(x, z - (zb + Hf / 2)) > 5.4) return GOLD;
      if (Math.hypot(x, z - (zb + Hf / 2)) < 2.4) return GOLD;
      return null;
    };
    box(x, y, zb, sw + 0.7, 1.5, Hf, FLAG, { rz: dwave(x), tex, g: 20 });
    // 金の房（下端）
    if (i % 2 === 0) {
      seg(x, y, zb, x, y, zb - 4, 0.8, GOLD);
      sph(x, y, zb - 4.4, 1.0, 1.0, 1.0, GOLDD);
    }
    // 吊る紐
    if (i % 7 === 3) seg(x, y, zt, x, 0, zt + 5, 0.55, CORD);
  }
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
return championship_flag_iso;
}
]);
