window.pixelBatch("4071-iso",[
function(){
const american_football_iso = (() => {
  // アメフトボール　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 65;
  const brown = R5("#3c140c", "#642410", "#8c3818", "#b45424", "#dc7c3c");
  const white = R5("#8c90b4", "#c6cae2", "#eef0fa", "#ffffff");
  const groove = brown.slice(0, 1).concat(brown.slice(0, 4));

  function build(t, S, ph) {
    const bob = Math.sin(ph * 2) * 2, spin = ph * 2;
    const L = 25, W = 14.5, cz = 29 + bob;
    // 長軸を右上へ向け、軸まわりにらせん回転
    const axis = mul(Rz(-0.62), Ry(-0.5));
    S.rot(mul(axis, Rx(spin)), [0, 0, cz]);
    const leather = (x, y, z) => {
      const ax = Math.abs(x);
      if (ax > 14.8 && ax < 18.2) return white;
      const r = Math.hypot(y, z - cz), a = Math.atan2(y, z - cz);
      // 縫い目（上側）
      if (ax < 10.5 && r > 8) {
        if (Math.abs(a) < 0.11) return white;
        if (Math.abs(a) < 0.4 && Math.floor(x / 2.1 + 40) % 2 === 0) return white;
      }
      for (let k = 1; k < 4; k++) {
        let d = a - k * Math.PI / 2;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 0.08) return groove;
      }
      return (Math.round(x * 1.7) * 5 + Math.round(y * 1.7) * 3 + Math.round(z * 1.7)) % 13 === 0 ? groove : brown;
    };
    S.ell(0, 0, cz, L, W, W, brown, leather);
    // とがった先端
    const tip = d => {
      const M = mul(axis, Ry(d * Math.PI / 2));
      const p = [d * 19.2, 0, cz];
      S.rot(M, p, [axis[0] * d * 19.2 - p[0], axis[3] * d * 19.2, axis[6] * d * 19.2]);
      S.cyl(d * 19.2, 0, cz, cz + 9, 8.6, 0.8, brown);
      S.rot(mul(axis, Rx(spin)), [0, 0, cz]);
    };
    tip(1);
    tip(-1);
    S.rot();
    // 風を切る線
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 6) % 24) / 24;
      const base = [[13, 50], [20, 58], [31, 65], [44, 70]][i];
      const x = base[0] + 4 - k * 7, y = base[1] + k * 3.5 + bob * 0.5;
      for (let j = 0; j < 7 - Math.floor(k * 4); j++) S.pix(x - j, y + Math.round(j * 0.5), C(j < 2 ? "#ffffff" : "#8cb4e8"));
    }
    if (t % 24 < 8) S.spark(17, 15, t % 24 < 4 ? 2 : 3, WHITE, C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(64, 62, 2, WHITE, C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return american_football_iso;
},
function(){
const boccia_ball_iso = (() => {
  // ボッチャボール　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 46;
  const red = R5("#54081c", "#8c1028", "#c01c34", "#e83c44", "#ff7c74");
  const blue = R5("#0c1c54", "#14348c", "#2054c0", "#3c80e8", "#80b8ff");
  const white = R5("#8890b4", "#bcc4dc", "#e4e8f4", "#ffffff");
  const floor = R5("#6c7498", "#8c94b4", "#a8b0cc", "#c4cce0", "#dce2f0");

  function build(t, S, ph) {
    // コート用の敷きマット
    S.box(0, 0, 1.2, 17, 17, 1.2, floor, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.max(Math.abs(x), Math.abs(y)) > 15 ? floor.slice(1).concat(floor[4]) : floor));
    const top = 2.4;
    // 縫い合わせのある柔らかな革球
    const ball = (x, y, r, mat, rot) => {
      x *= 0.9; y *= 0.9; r *= 0.92;
      const cz = top + r;
      S.ell(x, y, top + 0.3, r * 0.95, r * 0.95, 0.5, floor.slice(0, 1).concat(floor[0], floor[0], floor[1], floor[1]));
      const seams = [0, 1].map(k => [Math.cos(rot + k * 1.7) * 0.8, Math.sin(rot + k * 1.7) * 0.8, k ? -0.6 : 0.6]);
      S.ball(x, y, cz, r, mat, (lx, ly, lz) => {
        const nx = (lx - x) / r, ny = (ly - y) / r, nz = (lz - cz) / r;
        for (const s of seams) if (Math.abs(nx * s[0] + ny * s[1] + nz * s[2]) < 0.075) return mat.slice(0, 1).concat(mat.slice(0, 4));
        return mat;
      });
      const hx = x - r * 0.1, hy = y + r * 0.4, hz = cz + r * 0.76;
      const c = mat[4];
      S.dot(hx, hy, hz, c, 4); S.dot(hx + 1, hy - 1, hz, c, 4); S.dot(hx, hy, hz + 0.8, WHITE, 5);
    };
    // 奥の球
    ball(-11.5, -4, 7.2, blue, 0.6);
    ball(-2, -11.5, 7, red, 2.2);
    ball(12.5, -6.5, 7, blue, 1.4);
    // 白い目標球
    const nudge = t >= 20 && t < 26 ? [1, 2, 2, 1, 1, 0][t - 20] : 0;
    ball(4 + nudge * 0.8, 1.5 - nudge * 0.6, 4.8, white, 0.3 + nudge * 0.25);
    // 転がって寄り添う赤球
    const k = t < 20 ? t / 20 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const e = t < 20 ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k);
    const x = 11 - 15 * e, y = 12.5 - 2.5 * e;
    ball(x, y, 7.4, red, e * 6);
    // 転がりの線
    if (t > 1 && t < 15) {
      for (let j = 0; j < 3; j++) {
        const p = S.proj(x * 0.9, y * 0.9, top + 3 + j * 4.5);
        for (let i = 0; i < 5 - (j % 2); i++) S.pix(p[0] + 9 + i, p[1] + i * 0.4, C(i < 2 ? "#ffffff" : "#ff8c80"));
      }
    }
    if (t >= 19 && t < 29) {
      const p = S.proj(-1, 5, 16);
      S.spark(p[0] + (t > 23 ? 1 : 0), p[1], t < 22 ? 2 : t < 26 ? 4 : 2, WHITE, C("#ffcb3d"));
    }
    if (t % 24 < 8) S.spark(10, 18, t % 24 < 4 ? 1 : 2, WHITE, C("#80b8ff"));
    if ((t + 12) % 24 < 8) S.spark(69, 18, 2, WHITE, C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return boccia_ball_iso;
},
function(){
const climbing_wall_iso = (() => {
  // ボルダリング壁　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 57;
  const wood = R5("#5c3818", "#8c5c38", "#b07c4c", "#d09c68", "#e8bc88");
  const post = R5("#30344c", "#444c6c", "#5c6488", "#848cac");
  const mat = R5("#0c1c54", "#14307c", "#2458c0", "#3c94f4", "#84c0ff");
  const cols = {
    r: R5("#7c0c20", "#c01c30", "#f0404a", "#ffa0a0"),
    y: R5("#8a5412", "#cf8d1e", "#ffd83c", "#fff6a8"),
    g: R5("#0c4c2c", "#1c8444", "#3cc45c", "#a0f4a0"),
    b: R5("#14307c", "#2458c0", "#3c94f4", "#a8d8ff")
  };
  // [横, 高さ, 色, 光る順]
  const holds = [[-9, 9, "g", 0], [1, 14, "y", 1], [-7, 20, "r", 2], [4, 25, "b", 3], [-3, 31, "y", 4], [7, 33.5, "g", 5], [1, 37.5, "r", 6], [11, 12, "b", -1], [11, 22, "r", -1], [-11, 33.5, "b", -1], [12, 30, "y", -1], [-12, 27, "r", -1]];

  function build(t, S, ph) {
    const F = -3; // 板の表面
    // 傾いた板壁（上が奥へ倒れる）と裏の支柱
    const M = Rx(0.24);
    S.box(-13, -16, 15, 1.6, 1.6, 15, post);
    S.box(13, -16, 15, 1.6, 1.6, 15, post);
    S.rot(M, [0, F, 3]);
    S.box(0, F - 2, 22, 16.5, 2, 19, wood, (x, y, z, nx, ny) => {
      if (ny < 0.9) return wood;
      if (Math.abs(Math.abs(x) - 5.5) < 0.5 || Math.abs(z - 18) < 0.5 || Math.abs(z - 33) < 0.5) return wood.slice(0, 1).concat(wood.slice(0, 4));
      if ((Math.round(x) * 7 + Math.round(z) * 11 + 990) % 29 === 0) return wood.slice(0, 2).concat(wood.slice(1, 4));
      return (x < -5.5) === (z > 33) ? wood.slice(1).concat(wood[4]) : wood;
    });
    // ホールド（下から順に光る）
    const step = Math.floor(t / 6);
    holds.forEach(q => {
      const c = cols[q[2]], lit = q[3] === step, x = q[0], z = q[1];
      const m = lit ? c.slice(2).concat(c[4], c[4]) : c;
      S.ell(x, F + 0.5, z, 3, 2.2, 2.1, m);
      S.ell(x + (q[3] % 2 ? 1.6 : -1.6), F + 0.3, z + 0.9, 1.9, 1.8, 1.6, m);
      if (lit) {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6;
          S.dot(x + Math.cos(a) * 4.6, F + 1, z + Math.sin(a) * 3.8, WHITE, 3);
        }
        const p = S.proj(x + 3.4, F + 3, z + 3);
        S.spark(p[0], p[1], t % 6 < 3 ? 2 : 3, WHITE, c[2]);
      }
    });
    // チョークの粉
    const src = holds[step < 7 ? step : 6];
    for (let i = 0; i < 14; i++) {
      const k = ((t + i * 11) % 24) / 24;
      if (k >= 0.75) continue;
      const p = S.proj(src[0], F + 3, src[1]), a = i * 2.4;
      const x = p[0] + Math.cos(a) * (3 + k * 9), y = p[1] + Math.sin(a) * (2 + k * 5) + k * 4;
      S.pix(x, y, WHITE);
      if (k < 0.35) S.pix(x + 1, y, C("#eef2ff"));
    }
    S.rot();
    // 青いマット
    S.box(0, 4.5, 3, 17.5, 9, 3, mat, (x, y, z, nx, ny, nz) => {
      if (Math.abs(Math.abs(x) - 6) < 0.6) return mat.slice(0, 1).concat(mat.slice(0, 4));
      return nz > 0.9 && (Math.abs(x) > 16.6 || y > 12.1) ? mat.slice(1).concat(mat[4]) : mat;
    });
    // 舞い上がる粉のかたまり
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48, r = Math.round(1 + Math.sin(k * Math.PI) * 2);
      const p = S.proj([-13, 14, -2][i] + k * 2, [11, 8, 13][i] - k * 2, 8 + k * 9);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r && (x + y + 20) % 2 === 0) S.pix(p[0] + x, p[1] + y, C(y < 0 ? "#ffffff" : "#dce4fa"));
      }
    }
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return climbing_wall_iso;
},
function(){
const judo_uniform_iso = (() => {
  // 柔道着と黒帯　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 45;
  const white = R5("#9094b8", "#bcc0da", "#dee0ee", "#f4f4fa", "#ffffff");
  const crease = R5("#5c5c84", "#9094b8", "#bcc0da", "#dee0ee", "#f4f4fa");
  const black = R5("#08060c", "#181420", "#2c2638", "#48405c", "#6c648c");
  const hem = R5("#3c3c64", "#5c5c84", "#8488ac", "#a8acc8", "#c8cce0");
  const gold = R5("#8a5412", "#b8861c", "#e8b838", "#ffe078");
  const silver = R5("#686c88", "#9094a8", "#c8c8d8", "#f0f0f8");

  function build(t, S, ph) {
    // 下の折りたたみ（ズボン）
    S.box(0, 0, 3.5, 17.5, 16.5, 3.5, white, (x, y, z, nx, ny, nz) => (nz < 0.9 && Math.abs(z - 3.5) < 0.6 ? crease : white));
    // 上着：上面にえりの重なりと刺し子
    S.box(0, 0, 10.5, 16.5, 15.5, 3.5, white, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return Math.abs(z - 9.5) < 0.6 || Math.abs(z - 11.8) < 0.5 ? crease : white;
      // 左右のえりが手前で交差する（奥が首元）
      const left = x - (y + 16) * 0.42 + 6, right = x + (y + 16) * 0.42 - 6;
      if (Math.abs(left) < 3) return Math.abs(left) > 1.9 ? hem : white.slice(1).concat(white[4]);
      if (Math.abs(right) < 3 && left > 0) return Math.abs(right) > 1.9 ? hem : white.slice(1).concat(white[4]);
      if (y < -6 && left > 0 && right < 0) return crease;
      return (Math.round(x) + Math.round(y)) % 4 === 0 && Math.round(y) % 2 === 0 ? crease.slice(1).concat(crease[4]) : white;
    });
    // 固く結んだ黒帯
    S.box(0, 3.5, 8, 18, 4.2, 7.4, black, (x, y, z, nx, ny, nz) => (nz > 0.9 && (Math.round(x) + 60) % 4 === 0 && Math.abs(y - 3.5) < 1.5 ? black.slice(1).concat(black[4]) : black));
    // 帯の端（平たい帯が前面に垂れて揺れる）
    const a = Math.sin(ph * 2) * 2.2, b = Math.sin(ph * 2 - 1.3) * 2.2;
    const F = 16.7;
    const tail = (x0, x1, y1, z1, tip) => {
      const strap = (p, q, mat) => S.ypr(p[1], p[1] + 1.6, [[p[0] - 2.9, p[2]], [p[0] + 2.9, p[2]], [q[0] + 2.9, q[2]], [q[0] - 2.9, q[2]]], mat);
      const at = k => [x0 + (x1 - x0) * k, F + (y1 - F) * k, 15 + (z1 - 15) * k];
      S.vpr(14, 16.4, [[-2.9, 9], [2.9, 9], [x0 + 2.9, F + 1.6], [x0 - 2.9, F + 1.6]], black);
      strap(at(0), at(0.64), black);
      strap(at(0.64), at(0.86), tip);
      strap(at(0.86), at(1), black);
    };
    S.over(true);
    tail(-6.5, -10.5 + a, F, 1.5, gold);
    tail(6.5, 12.5 + b, F + 0.6, 2.5, silver);
    // 固い結び目
    S.ell(0, 9, 17.6, 4.6, 4.4, 2.8, black, (x, y, z) => (Math.abs(x - (y - 9)) < 0.7 ? black.slice(1).concat(black[4]) : black));
    for (const d of [-1, 1]) S.ell(d * 4.6, 9 - d * 1.5, 16.8, 3, 3.4, 1.9, black);
    S.over(false);
    // 気合の光
    const burst = (x, y, off) => {
      const k = (t + off) % 24;
      if (k >= 14) return;
      const r = 2 + k * 0.3;
      for (let i = 0; i < 6; i++) {
        const g = i * Math.PI / 3 + off;
        for (let j = 0; j < (k < 8 ? 3 : 2); j++) S.pix(x + Math.cos(g) * (r + j), y + Math.sin(g) * (r + j), C(j ? "#ffcb3d" : "#ff8c20"));
      }
      if (k < 8) S.spark(x, y, k < 4 ? 2 : 1, C("#fffbd0"), C("#ffcb3d"));
    };
    burst(17, 18, 0);
    burst(63, 18, 12);
    burst(40, 11, 6);
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return judo_uniform_iso;
},
function(){
const flower_clock_iso = (() => {
  // 花時計　12fps・48コマ（2:1アイソメ立体）
  // 視線(1,1,1)で立体との交点を求め、上面・左面・右面の明暗を描き分ける。
  const OX = 40;
  const OY = 55;
  const stone = R5("#4c5070", "#6c7090", "#9498b4", "#c0c4d8", "#e4e8f4");
  const soil = R5("#301c10", "#4c2c1c", "#70442c", "#946040");
  const leafc = R5("#0c4020", "#1c6c30", "#34983c", "#68c44c");
  const red = R5("#64101c", "#b81830", "#e43440", "#f4484c", "#ff9090");
  const yellow = R5("#a85008", "#d86c10", "#e8a818", "#ffe048", "#fff6a0");
  const purple = R5("#3c1460", "#6c2c9c", "#8c44c0", "#a85cd8", "#d0a0f4");
  const gold = R5("#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a");
  const wingA = R5("#14609c", "#2480d0", "#38b8f0", "#80dcff", "#c8f4ff");
  const bodyC = flat("#3c2c4c");

  function build(t, S, ph) {
    const R = 23;
    // 土台の縁石（手前を低くした斜面）
    S.cyl(0, 0, 0, 7, 22.5, 22.5, stone, (x, y, z) => {
      const a = Math.atan2(x, y);
      return Math.abs(((a * 16 / Math.PI + 32) % 2) - 1) < 0.12 || z > 6 ? stone.slice(0, 1).concat(stone.slice(0, 4)) : stone;
    });
    // 斜めの文字盤（手前下がり）
    const M = mul(Rz(-Math.PI / 4), mul(Rx(-0.36), Rz(Math.PI / 4)));
    S.rot(M, [0, 0, 16]);
    S.cyl(0, 0, 9, 16, R + 0.5, R + 0.5, stone, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return stone;
      const r = Math.hypot(x, y);
      return r > 21 ? stone.slice(1).concat(stone[4]) : r > 19.8 ? soil : leafc.slice(0, 1).concat(leafc[0], leafc[1], leafc[2], leafc[3]);
    });
    // 画面上の向き（右と下）を盤の座標に直して配置する
    const at = (a, r, h) => {
      const u = Math.sin(a) * r, v = -Math.cos(a) * r;
      return [(u + v) * 0.707, (v - u) * 0.707, 16 + h];
    };
    const bloom = (a, r, mat, size) => {
      const p = at(a, r, 0.6);
      S.ell(p[0], p[1], p[2], size, size, size * 0.7, mat);
      S.dot(p[0], p[1], p[2] + size * 0.8, mat === yellow ? C("#d86c10") : C("#ffe060"), 3);
    };
    for (let i = 0; i < 22; i++) bloom(i * Math.PI / 11, 18, red, 2.6);
    for (let i = 0; i < 15; i++) bloom(i * Math.PI * 2 / 15 + 0.15, 12.6, yellow, 2.3);
    for (let i = 0; i < 9; i++) bloom(i * Math.PI * 2 / 9, 6.8, purple, 2.3);
    // 緑の目盛り
    for (let i = 0; i < 12; i++) {
      const p = at(i * Math.PI / 6, 15.4, 1.6);
      S.ball(p[0], p[1], p[2], 1.3, leafc.slice(2).concat(leafc[4], leafc[4]));
    }
    // 白い針
    const hand = (a, len, r) => S.chain([at(a, -2, 4), at(a, len, 4)], r, r * 0.65, flat("#ffffff"), null, 0.7);
    S.over(true);
    hand(-Math.PI / 3, 10, 1.3);
    hand(Math.PI / 3, 15, 1.1);
    hand(ph, 18, 0.75);
    const c = at(0, 0, 5);
    S.ball(c[0], c[1], c[2], 2.6, gold);
    S.rot();
    // 舞う蝶
    const u = Math.sin(ph + 1) * 17, z = 40 + Math.sin(ph * 2) * 3;
    const bx = u * 0.707, by = -u * 0.707;
    const flap = [0.1, 0.55, 1.05, 0.55][Math.floor(t / 2) % 4];
    for (const d of [-1, 1]) {
      S.rot(mul(Rz(-Math.PI / 4), Ry(-d * flap)), [bx, by, z]);
      S.ell(bx + d * 4.6, by - 1.2, z, 4.4, 3.4, 1, wingA, (x, y) => (Math.hypot(x - bx - d * 5.4, y - by + 1.6) < 1.6 ? wingA.slice(3).concat(wingA[4], wingA[4], wingA[4]) : wingA));
      S.ell(bx + d * 3.2, by + 2.8, z, 2.8, 2.4, 1, wingA.slice(0, 1).concat(wingA.slice(0, 4)));
    }
    S.rot(Rz(-Math.PI / 4), [bx, by, z]);
    S.ell(bx, by, z, 1.3, 4.2, 1.3, bodyC);
    S.rot();
    S.over(false);
    S.line([bx - 1, by + 2.5, z + 1], [bx - 3, by + 4, z + 4], bodyC[0], 1010);
    S.line([bx + 1, by + 2.5, z + 1], [bx + 1, by + 5, z + 4], bodyC[0], 1010);
    if (t % 24 < 8) S.spark(10, 22, t % 24 < 4 ? 1 : 2, WHITE, C("#ffcb3d"));
    if ((t + 12) % 24 < 8) S.spark(70, 62, 2, WHITE, C("#ffcb3d"));
  }

  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 5段階の色の階段（0=影 … 2=左面 … 3=上面 … 4=光）
  function ramp(h, d = 0.56) {
    const b = rgb(h), dk = [36, 18, 52], lt = [255, 248, 226];
    return [mix(b, dk, d), mix(b, dk, d * 0.5), b, mix(b, lt, 0.28), mix(b, lt, 0.6)].map(pack);
  }
  function R5(...a) {
    const c = a.map(rgb);
    while (c.length < 5) c.push(mix(c[c.length - 1], [255, 255, 255], 0.5));
    return c.map(pack);
  }
  function C(h) { return pack(rgb(h)); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], curM = null, curT = null, bias = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.b = bias; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, z0, z1, axis, mat, pat) { // axis: 押し出す軸（0=x,1=y,2=z）
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = [0, 0, 0];
      n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      for (const w of [z0, z1]) {
        const c = [0, 0, 0]; c[u] = p[0]; c[v] = p[1]; c[axis] = w;
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      }
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], z1, -n[0], -n[1], -n[2], -z0);
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }

  const S = {
    // 回転：pivot を中心に M で回してから move だけ動かす。引数なしで解除
    rot(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    over(on) { bias = on ? 1000 : 0; }, // ガラス越しの中身などを手前に描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax0, ay0, ax1, ay1, mat, pat) { // 角すい台（屋根など）
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (const [ux, uy, a0, a1] of [[1, 0, ax0, ax1], [-1, 0, ax0, ax1], [0, 1, ay0, ay1], [0, -1, ay0, ay1]]) {
        const l = Math.hypot(h, a0 - a1), nx = ux * h / l, ny = uy * h / l, nz = (a0 - a1) / l;
        pl.push(nx, ny, nz, nx * (cx + ux * a0) + ny * (cy + uy * a0) + nz * z0);
      }
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax0, ax1), Math.max(ay0, ay1), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[nx,ny,nz,d] は n・p<=d 側だけ残す
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・腕・茎）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) {
      const p = world(x, y, z);
      return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2]), p[0] + p[1] + p[2] + bias];
    },
    dot(x, y, z, c, lift = 2) { const p = S.proj(x, y, z); marks.push([p[0], p[1], c, p[2] + lift]); },
    line(a, b, c, lift = 2) { // 立体上の細い線
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) marks.push([Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + lift]);
    },
    pix(x, y, c) { marks.push([Math.round(x), Math.round(y), c, 1e9]); }, // 画面座標
    spark(x, y, r, c, c2) {
      S.pix(x, y, c);
      for (let k = 1; k <= r; k++) {
        const u = k === r && r > 1 && c2 ? c2 : c;
        S.pix(x - k, y, u); S.pix(x + k, y, u); S.pix(x, y - k, u); S.pix(x, y + k, u);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const top = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const cx = ux + zb * dx, cy = uy + zb * dy, cr = w0 + kk * dz * zb;
      if (cr >= 0 && cx * cx + cy * cy <= cr * cr) { s = zb; hnx = 0; hny = 0; hnz = top; }
      else { // 側面：範囲内でいちばん手前の交点
        s = -1e9;
        for (const v of [(-B - sq) / A, (-B + sq) / A]) if (v > s && v >= za && v <= zb && w0 + kk * dz * v >= 0) s = v;
        if (s === -1e9) return false;
        const x = ux + s * dx, y = uy + s * dy, r = w0 + kk * dz * s;
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      let cutHit = false;
      const k = p.cut;
      if (k) {
        const den = k[0] * dx + k[1] * dy + k[2] * dz, num = k[3] - (k[0] * ox + k[1] * oy + k[2] * oz), low = (-B - Math.sqrt(D)) / A;
        if (den > 1e-9) { const v = num / den; if (v < low) return false; if (v < s) { s = v; cutHit = true; } }
        else if (den < -1e-9) { if (num / den > s) return false; }
        else if (num < 0) return false;
      }
      if (cutHit) { const l = Math.hypot(k[0], k[1], k[2]); hnx = k[0] / l; hny = k[1] / l; hnz = k[2] / l; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function render(t) {
    prims = []; marks = []; curM = null; curT = null; bias = 0;
    build(t, S, t * Math.PI * 2 / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs + p.b;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9763)];
          lin[i] = r[0];
        }
      }
    }
    // 立体の輪郭と、手前にある部品の縁の線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, Rr = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[L] || col[Rr] || col[U] || col[D] ? OUT : 0; continue; }
        const d = dep[i] + 6.5, o = oid[i];
        const edge = (col[L] && oid[L] !== o && dep[L] > d) || (col[Rr] && oid[Rr] !== o && dep[Rr] > d) ||
          (col[U] && oid[U] !== o && dep[U] > d) || (col[D] && oid[D] !== o && dep[D] > d);
        px[i] = edge ? lin[i] : col[i];
      }
    }
    for (const [x, y, c, d] of marks) {
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (d >= dep[i]) px[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flower_clock_iso;
},
function(){
const photo_cutout_board_iso = (() => {
  // 顔はめ看板　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 59, K = 0.88, EDGE = 6;
  const wood = ramp("#a9683a"), woodD = ramp("#7a4526"), sky = ramp("#6fc0ee", 0.35), sky2 = ramp("#b6e6fb", 0.3);
  const fuji = ramp("#3f5fa8"), snow = flat("#ffffff"), sand = ramp("#fff3dc", 0.3), red = ramp("#d02432"), redD = ramp("#a3162a");
  const gold = ramp("#ffcb3d"), hair = ramp("#2b2440", 0.4), skin = ramp("#ffd8b4", 0.3), pink = ramp("#ff93a0", 0.3), dark = flat("#3a2016");
  const BK = hex("#251728"), MOUTH = hex("#a3162a"), CHEEK = hex("#ff93a0"), SHINE = hex("#ffffff");
  const FY = 2, HZ = 28, HR = 9.6;

  function paint(x, z) {
    const hx = x, hz = z - HZ, d = Math.hypot(hx, hz);
    if (d < HR) return dark;
    if (d < HR + 1.6) return woodD;
    // 髪
    if (Math.hypot(x, (z - 31) * 1.05) < 15 || Math.hypot(x, z - 42) < 7) {
      for (const [fx, fz] of [[11, 37], [-9, 40], [13, 31]]) if (Math.hypot(x - fx, z - fz) < 2.6) return Math.hypot(x - fx, z - fz) < 1.1 ? gold : pink;
      if (z > 38 && z < 40 && x < -3 && x > -12) return gold;
      return hair;
    }
    // 扇
    const fd = Math.hypot(x - 15, z - 11);
    if (fd < 10 && z - 11 > Math.abs(x - 15) * 0.55) return (Math.abs(x - 15) < 0.8 || Math.abs(Math.abs(x - 15) - (z - 11) * 0.7) < 0.8) ? woodD : gold;
    // 着物
    const w = 8 + (21 - z) * 0.85;
    if (z < 21 && Math.abs(x) < w) {
      if (Math.abs(x) < (z - 14) * 0.9) return snow;
      if (z > 9 && z < 14 && Math.abs(x) < 10) return z > 13 || Math.abs(z - 11.5) < 0.7 ? red : gold;
      for (const [kx, kz] of [[-12, 6], [-5, 4], [8, 6], [-9, 14], [12, 4]]) if (Math.abs(x - kx) + Math.abs(z - kz) < 2.2) return snow;
      return x > 9 ? redD : red;
    }
    // 富士山
    const top = 38 - Math.max(0, Math.abs(x + 11) - 2) * 1.5;
    if (z < top && z > 12) return z > 31 + ((Math.floor((x + 40) / 2) % 2) * 2) ? snow : fuji;
    if (Math.hypot(x - 13, z - 39) < 4.4) return red;
    if (z < 13) return (Math.floor(x + z * 3 + 90) % 11 === 0) ? woodD : sand;
    return z > 30 ? sky : sky2;
  }

  // 画面の点を板の表面(y = FY)に戻して、穴の内側かを調べる
  function inHole(X, Y) {
    const sx = (X + 0.5 - OX) / K, sy = (Y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, k = FY - Y0;
    return Math.hypot(X0 + k, k - HZ) < HR - 0.4;
  }
  const clip = (mat, fn) => function(lx, ly, lz) {
    const d = ly - FY;
    if (Math.hypot(lx - d, lz - d - HZ) >= HR - 0.3) return null;
    return fn ? fn(lx, ly, lz) : mat;
  };

  function still(s) {
    for (const x of [-18, 18]) {
      s.box(x, 0, 1.6, 2.4, 8, 1.6, woodD);
      s.box(x, -1, 8, 1.6, 1.6, 6, woodD);
    }
    s.box(0, 0, 24, 22, FY, 20, wood, (lx, ly, lz, nx, ny) => (ny > 0.5 ? paint(lx, lz) : wood));
    // 木枠（手前に少し張り出す）
    s.box(0, 1, 46, 24, 2.2, 2, wood);
    s.box(0, 1, 5, 24, 2.2, 1.6, wood);
    for (const x of [-22.5, 22.5]) s.box(x, 1, 25, 1.6, 2, 19, wood, (lx, ly, lz) => (Math.abs(lz - 33) < 0.6 || Math.abs(lz - 15) < 0.6 ? woodD : wood));
  }

  function build(f, s) {
    const t = f / N, v = (t + 0.45) % 1;
    const k = v < 0.12 ? 0 : v < 0.3 ? (v - 0.12) / 0.18 : v < 0.75 ? 1 : v < 0.92 ? 1 - (v - 0.75) / 0.17 : 0;
    const dy = Math.round((1 - ease(k)) * 20);
    const smile = k > 0.99 && v > 0.4;
    const o = 8, cz = HZ + o - dy - 0.5;
    s.ell(o, FY + o, cz, 8.4, 8.4, 8.8, skin, clip(skin, (lx, ly, lz) => (lz - cz > 4.6 + Math.sin((lx - ly) * 0.8) ? wood : skin)));
    const cx = Math.round(OX - 2 * K), cy = Math.round(OY - (1 + HZ - dy) * K);
    const P = (x, y, c) => { if (inHole(cx + x, cy + y)) s.pix(cx + x, cy + y, c); };
    // 顔は板の傾き（右下がり）に合わせる
    for (const [ex, ey] of [[-4, -1], [3, 2]]) {
      if (smile) { P(ex - 1, ey + 1, BK); P(ex, ey, BK); P(ex + 1, ey + 1, BK); }
      else { for (let j = -1; j < 2; j++) { P(ex, ey + j, BK); P(ex + 1, ey + j, BK); } P(ex, ey - 1, SHINE); }
    }
    for (let x = 0; x < 3; x++) { P(-6 + x, 2, CHEEK); P(4 + x, 6, CHEEK); }
    if (smile) { for (const [x, y] of [[-2, 3], [-1, 4], [0, 5], [1, 5], [2, 5], [-1, 3], [0, 4], [1, 4]]) P(x, y, MOUTH); }
    else { P(-1, 4, MOUTH); P(0, 5, MOUTH); P(1, 5, MOUTH); }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return photo_cutout_board_iso;
},
function(){
const fire_watchtower_iso = (() => {
  // 火の見櫓　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 24, OX = 40, OY = 63, K = 0.86, EDGE = 5;
  const iron = ramp("#b34a2e"), ironD = ramp("#7d3226"), stone = ramp("#9a9aa8"), roof = ramp("#4f6288"), roofD = ramp("#33405c");
  const wood = ramp("#de7040"), bell = ramp("#7f98bd", 0.6), band = ramp("#cf8d1e"), gold = ramp("#ffcb3d");
  const O1 = hex("#ffcb3d"), O2 = hex("#cf8d1e"), O3 = hex("#fff09a");

  function still(s) {
    s.box(0, 0, 1.5, 13, 13, 1.5, stone, (lx, ly, lz) => (lz > 2.4 && (Math.abs(lx) % 9 < 1 || Math.abs(ly) % 9 < 1) ? ramp("#7c7c8e") : stone));
    const leg = (z) => 11 - (z - 3) * 0.24;
    const corner = (sx, sy, z) => [sx * leg(z), sy * leg(z), z];
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.rod(corner(sx, sy, 3), corner(sx, sy, 27), 1.5, 1.3, iron);
    // 手前二面の筋交いと横桟
    for (const [z0, z1] of [[3, 11], [11, 19], [19, 27]]) {
      for (const [a, b] of [[[-1, 1], [1, 1]], [[1, -1], [1, 1]]]) {
        s.line(corner(a[0], a[1], z0), corner(b[0], b[1], z1), ironD[2]);
        s.line(corner(b[0], b[1], z0), corner(a[0], a[1], z1), ironD[2]);
        s.rod(corner(a[0], a[1], z1), corner(b[0], b[1], z1), 0.8, 0.8, ironD);
      }
    }
    // はしご
    for (let z = 5; z < 27; z += 3) s.line([-2.5, leg(z), z], [2.5, leg(z), z], ironD[3]);
    for (const x of [-2.5, 2.5]) s.line([x, leg(3), 3], [x, leg(27), 27], ironD[2]);
    // 見張り台と手すり
    s.box(0, 0, 28, 10, 10, 1.6, wood);
    for (const [x, y] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) s.box(x, y, 42, 1.1, 1.1, 13, iron);
    for (const x of [-4.5, 0, 4.5]) { s.box(x, 9.4, 31, 0.6, 0.6, 2.5, iron); s.box(9.4, x, 31, 0.6, 0.6, 2.5, iron); }
    s.box(0, 9.4, 33.6, 9.6, 0.8, 0.8, wood);
    s.box(9.4, 0, 33.6, 0.8, 9.6, 0.8, wood);
    // 四角い小屋根
    const E = 12, H = 9, z0 = 55, l = Math.hypot(H, E);
    const faces = [[H / l, 0, E / l], [-H / l, 0, E / l], [0, H / l, E / l], [0, -H / l, E / l]].map((n) => [n[0], n[1], n[2], n[2] * (z0 + H)]);
    faces.push([0, 0, -1, -z0]);
    s.hull(faces, [[-E, -E, z0], [E, -E, z0], [-E, E, z0], [E, E, z0], [0, 0, z0 + H]], roof,
      (lx, ly, lz) => ((Math.floor(lz) % 3 === 0 || lz < z0 + 1.4) ? roofD : roof));
    s.ell(0, 0, z0 + H + 0.6, 2.4, 2.4, 2.4, gold);
  }

  function build(f, s) {
    const ph = f / N * TAU;
    const sw = 0.55 * Math.sin(ph * 2);
    // 半鐘（画面の左右に揺れる）
    s.group(Ra(1, 1, 0, sw), [0, 0, 55], null, () => {
      s.rod([0, 0, 49], [0, 0, 55], 0.8, 0.8, stone);
      s.ell(0, 0, 46.5, 4.2, 4.2, 3, bell);
      s.cyl(0, 0, 38, 46.5, 5.8, 4.2, bell, (lx, ly, lz) => (Math.abs(lz - 42) < 0.6 ? band : bell));
      s.cyl(0, 0, 36.4, 38.4, 6.8, 6.6, band);
      s.ell(0, 0, 35.6, 1.6, 1.6, 1.8, band);
    });
    // 打ち鳴らす音の弧
    const c = s.at(0, 0, 42);
    for (let k = 0; k < 3; k++) {
      const u = ((f / 12) + k / 3) % 1;
      const rad = 16 + u * 10;
      for (let a = -0.55; a <= 0.56; a += 0.05) {
        const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
        for (const d of [-1, 1]) {
          s.pix(c[0] + d * x, c[1] + y, u < 0.45 ? O1 : O2);
          if (u < 0.6) s.pix(c[0] + d * (x + 1), c[1] + y, u < 0.3 ? O3 : O1);
        }
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return fire_watchtower_iso;
},
function(){
const denden_drum_iso = (() => {
  // でんでん太鼓　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 24, OX = 40, OY = 68, K = 1, EDGE = 5;
  const red = ramp("#d02432"), redD = ramp("#a3162a"), gold = ramp("#ffcb3d"), goldD = ramp("#cf8d1e");
  const wood = ramp("#bd7a3c"), skin = ramp("#f4e3bf", 0.3), rim = ramp("#8a5412");
  const CORD = hex("#d02432"), CORDH = hex("#ff7a5c"), W = hex("#ffffff"), Y = hex("#ffcb3d"), L1 = hex("#e6ad66"), L2 = hex("#bd7a3c");

  function still(s) {
    s.cyl(0, 0, 0, 5, 4.6, 4.6, goldD, (lx, ly, lz) => (lz > 3.8 ? gold : goldD));
  }

  function build(f, s) {
    const ph = f / N * TAU, swing = Math.sin(ph);
    const yaw = -0.34 * Math.cos(ph);
    // 回る柄（らせん模様）
    s.cyl(0, 0, 5, 25, 3.2, 3.2, red, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx) / TAU * 3 + lz / 8 - f / 8;
      return ((a % 1) + 1) % 1 < 0.25 ? gold : red;
    });
    s.cyl(0, 0, 23, 26, 4.4, 4.4, goldD);
    s.group(Rz(yaw), [0, 0, 0], null, () => {
      // 太鼓の胴・縁・皮
      s.disk(0, 40, -5.5, 5.5, 14.5, wood, (lx, ly, lz) => (Math.abs(lz) > 3.6 ? rim : wood));
      s.disk(0, 40, 5.5, 6.2, 12.4, skin, (lx, ly) => {
        const d = Math.hypot(lx, ly);
        if (d > 11.2) return rim;
        // 三つ巴
        if (d < 8.4 && d > 1) {
          const a = Math.atan2(ly, lx) + ph;
          const q = (((a - d * 0.34) / (TAU / 3)) % 1 + 1) % 1;
          if (q < 0.5 - Math.max(0, d - 6) * 0.14) return red;
        }
        return skin;
      });
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14;
        s.dot(Math.cos(a) * 13, 6, 40 - Math.sin(a) * 13, gold[3], 1.5);
      }
      s.ell(0, 0, 56, 3.4, 3.4, 3.4, red);
    });
    // 紐と玉
    for (const side of [-1, 1]) {
      const hit = Math.max(0, swing * -side), out = 1 - hit;
      const ox = side * 13, oy = -side * 13;
      const hx = side * 6, hy = 11;
      const bx = hx + (ox - hx) * out, by = hy + (oy - hy) * out + Math.sin(out * Math.PI) * 10, bz = 37 - out * 9 + Math.sin(out * Math.PI) * 7;
      const ax = side * 14 * Math.cos(yaw), ay = side * 14 * Math.sin(yaw), az = 42;
      const mx = (ax + bx) / 2 + side * 2 * hit, my = (ay + by) / 2 - side * 2 * hit, mz = (az + bz) / 2 + 5 * hit - 3 * out;
      s.line([ax, ay, az], [mx, my, mz], CORD, 2);
      s.line([mx, my, mz], [bx, by, bz], CORD, 2);
      s.line([ax, ay, az - 1], [mx, my, mz - 1], CORDH, 1);
      s.ell(ax, ay, az, 2, 2, 2, goldD);
      s.ell(bx, by, bz, 4.4, 4.4, 4.4, red);
      const q = s.at(bx, by, bz);
      s.pix(q[0] - 1, q[1] - 2, W); s.pix(q[0] - 2, q[1] - 2, W); s.pix(q[0] - 2, q[1] - 1, W);
      if (hit > 0.92) {
        s.spark(q[0] + side * 3, q[1] - 7, 3, Y);
        for (let k = 6; k < 9; k++) { s.pix(q[0] + side * k, q[1] + 1, Y); s.pix(q[0] + side * (k - 3), q[1] + k + 1, Y); }
      }
    }
    // 回る勢いの線
    const q = (f % 12) / 12;
    for (let a = 0; a < 1.7; a += 0.08) {
      const b = a + q * Math.PI;
      for (const k of [0, Math.PI]) {
        s.dot(Math.cos(b + k) * 8, Math.sin(b + k) * 8, 14, a > 0.9 ? L1 : L2, 1);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return denden_drum_iso;
},
function(){
const pompom_boat_iso = (() => {
  // ポンポン船　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 50, K = 0.94, EDGE = 5;
  const red = ramp("#d02432"), redD = ramp("#6e0f1e"), blue = ramp("#4a93e0"), blueL = ramp("#8cc6f6", 0.35), orange = ramp("#ffcb3d");
  const cream = ramp("#fff3dc", 0.35), deck = ramp("#e3cbb0"), glass = ramp("#8cc6f6"), rim = ramp("#cf8d1e");
  const water = ramp("#5cc3e6", 0.45), foam = ramp("#a6e6f4", 0.3), deep = ramp("#2f8fc4", 0.5), flame = flat("#ffcb3d"), core = flat("#fff09a"), fo = flat("#ff7a5c");
  const W = hex("#ffffff"), F = hex("#a6e6f4"), S1 = hex("#8a93a8"), S2 = hex("#c3cbdb"), S3 = hex("#e8edf5");

  function build(f, s) {
    const ph = f / N * TAU;
    // 水の一画（波が進行方向の逆へ流れる）
    s.box(0, 0, -3, 22, 14, 3, deep, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return lz > -1.6 + Math.sin((lx + ly) * 0.6 + ph * 4) ? water : deep;
      const w = Math.sin(lx * 0.55 + ph * 4 + Math.sin(ly * 0.5) * 2) + Math.sin(ly * 0.8 - lx * 0.2);
      return w > 1.25 ? foam : water;
    });
    const dz = 1.6 * Math.sin(ph * 2), tilt = 0.045 * Math.sin(ph * 2 + 1.2);
    s.group(Ry(tilt), [0, 0, 2], [1, 0, dz], () => {
      // 船体（下が赤、上が青）
      const low = [[-15, -6.5], [8, -6.5], [18, 0], [8, 6.5], [-15, 6.5]];
      const up = [[-17, -8.5], [9, -8.5], [22, 0], [9, 8.5], [-17, 8.5]];
      s.zpr(0, 4, low, red, (lx, ly, lz) => (lz < 1.2 ? redD : red));
      s.zpr(4, 8.6, up, blue, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (Math.abs(ly) > 7 || lx < -15.6 ? blueL : deck) : lz < 5.4 ? orange : lz > 7.6 ? blueL : blue));
      // 船室
      s.box(-5, 0, 13.5, 7, 6, 5, cream, (lx, ly, lz, nx, ny) => {
        if (ny > 0.5) for (const x of [-8, -2]) { const d = Math.hypot(lx - x, lz - 13.5); if (d < 1.9) return glass; if (d < 3) return rim; }
        if (nx > 0.5) { const d = Math.hypot(ly, lz - 13.5); if (d < 1.9) return glass; if (d < 3) return rim; }
        return cream;
      });
      s.box(-5, 0, 19.6, 8.6, 7.4, 1.2, red);
      // 煙突
      s.cyl(-7, 0, 20, 30, 3.4, 3.4, red, (lx, ly, lz) => (Math.abs(lz - 25) < 1.1 ? cream : red));
      s.cyl(-7, 0, 29, 31.4, 4.4, 4.4, orange, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && Math.hypot(lx + 7, ly) < 2.6 ? redD : orange));
      // ろうそくと炎
      s.cyl(11, 0, 8, 10, 3.6, 3.6, rim);
      s.cyl(11, 0, 10, 15, 1.8, 1.8, cream);
      const fl = [0, 1, 0, -1][Math.floor(f / 3) % 4];
      s.ell(11, 0, 17.6, 2.2, 2.2, 3, fo);
      s.ell(11 - fl * 0.5, fl * 0.5, 20, 1.2, 1.2, 2.4, flame);
      s.ell(11.8, 0.8, 17, 1.2, 1.2, 1.6, core);
    });
    // 後ろの白い泡
    for (let k = 0; k < 9; k++) {
      const u = (f / 24 + k / 9) % 1;
      const x = -16 - u * 6, y = ((k % 3) - 1) * (3 + u * 9), z = 1 + Math.sin(u * Math.PI) * (2 + (k % 3));
      s.dot(x, y, z, W, 3, u < 0.6);
      s.dot(x - 1, y + 1, z - 1, F, 3);
    }
    // へさきの水しぶき
    for (let k = 0; k < 6; k++) {
      s.dot(19 - k * 2.4, 4 + k * 1.3, 1 + ((k * 2 + f) % 4 < 2 ? 1 : 0), W, 4);
      s.dot(19 - k * 1.6, -5 - k, 1 + ((k + f) % 4 < 2 ? 1 : 0), F, 3);
    }
    // 輪の煙
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      const p = s.at(-7, 0, 34);
      const cx = p[0] - u * 15, cy = p[1] + dz * -(1 - u) - u * 8;
      const rx = 2.5 + u * 4, ry = 1.4 + u * 2;
      for (let a = 0; a < 6.28; a += 0.2) {
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        s.pix(x, y, a < 3.14 ? S1 : S2);
        if (u < 0.6) s.pix(x, y - 1, a < 3.14 ? S2 : S3);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return pompom_boat_iso;
},
function(){
const paper_tiger_bobble_iso = (() => {
  // 張り子の虎　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 42, OY = 61, K = 1, EDGE = 5;
  const yel = ramp("#f7b21c"), yelD = ramp("#d8860f"), stripe = ramp("#3a2440", 0.4), white = ramp("#fff3dc", 0.3), pure = flat("#ffffff");
  const red = ramp("#d02432"), pink = ramp("#ff9a8a"), gold = ramp("#ffcb3d"), black = flat("#251728");
  const WH = hex("#ffffff"), WS = hex("#e3cbb0"), BK = hex("#251728");

  function build(f, s) {
    const ph = f / N * TAU;
    // 尾
    const tw = Math.sin(ph * 2) * 2;
    s.chain([[0, -13, 25], [0, -19, 29], [tw * 0.5, -20, 37], [tw, -16, 43]], 2.6, yel, (lx, ly, lz) => yel);
    for (const [x, y, z] of [[0, -18.6, 29], [tw * 0.5, -20, 36]]) s.ell(x, y, z, 3, 3, 1.4, stripe);
    s.ell(tw, -15.6, 43.6, 3.2, 3.2, 3.2, stripe);
    // 脚
    for (const [x, y] of [[-6.5, -10], [6.5, -10], [-6.5, 8], [6.5, 8]]) {
      s.cyl(x, y, 3, 20, 4, 4.4, y < 0 && x < 0 ? yelD : yel, (lx, ly, lz) => (Math.abs(lz - 8.5) < 1.3 ? stripe : y < 0 && x < 0 ? yelD : yel));
      s.box(x, y + 1, 1.8, 4.2, 4.8, 1.8, white, (lx, ly, lz, nx, ny) => (ny > 0.5 && Math.abs(Math.abs(lx - x) - 1.4) < 0.5 ? stripe : white));
    }
    // 胴
    s.ell(0, -1, 22, 10.6, 15.5, 10, yel, (lx, ly, lz) => {
      if (lz < 16 && Math.abs(lx) < 7) return white;
      const q = ((ly + 30 + Math.abs(lx) * 0.25) % 7);
      return lz > 21 + Math.abs(ly % 3) && q < 2.4 ? stripe : yel;
    });
    // 首の赤い紐と鈴
    s.group(Rx(-0.35), [0, 10, 26], null, () => s.cyl(0, 10, 25, 28, 9.6, 9.6, red));
    // 首振りの頭
    const hx = 3.6 * Math.sin(ph * 2), hz = 2.4 * Math.sin(ph * 4), roll = 0.14 * Math.sin(ph * 2 + 0.8);
    s.group(Ra(0, 1, 0, roll), [0, 8, 28], [hx * 0.5, -hx * 0.5, hz], () => {
      const cy = 13, cz = 37;
      for (const d of [-1, 1]) {
        s.ell(d * 9, cy - 1, cz + 11, 4.6, 3, 4.6, yel);
        s.ell(d * 8.8, cy + 1.6, cz + 11, 2.6, 1.6, 2.6, pink);
      }
      s.ell(0, cy, cz, 13, 10.5, 12, yel, (lx, ly, lz) => {
        if (lz > cz + 5 && (Math.abs(lx) < 1.4 || (Math.abs(Math.abs(lx) - 5) < 1.1 && lz > cz + 7))) return stripe;
        if (Math.abs(lx) > 9 && (Math.abs(lz - cz - 1) < 0.9 || Math.abs(lz - cz + 4) < 0.9)) return stripe;
        return yel;
      });
      // 口もと
      for (const d of [-1, 1]) s.ell(d * 3.6, cy + 9, cz - 4.6, 4.6, 3.4, 3.8, white);
      s.ell(0, cy + 9.6, cz - 8.6, 4, 2.8, 2.6, red);
      s.ell(0, cy + 11.4, cz - 9.6, 2, 1.2, 1.2, pink);
      s.ell(0, cy + 11.8, cz - 1.8, 2.4, 1.6, 1.8, red);
      // 目
      const look = Math.round(Math.sin(ph * 2));
      for (const d of [-1, 1]) {
        s.ell(d * 5.4, cy + 9, cz + 2.6, 3.4, 2, 3.6, pure);
        s.ell(d * 5.4 + look * 0.8, cy + 10.6, cz + 2.4, 2, 1.4, 2.3, black);
        const e = s.at(d * 5.4 + look * 0.8, cy + 12.2, cz + 3);
        s.pix(e[0] - 1, e[1] - 1, WH);
        s.line([d * 2.4, cy + 10, cz + 6.4], [d * 8.6, cy + 9, cz + 7.6], stripe[1], 3);
      }
      // ひげ
      for (const d of [-1, 1]) {
        s.line([d * 6, cy + 11.5, cz - 4], [d * 16, cy + 9, cz - 2], WH, 4);
        s.line([d * 6, cy + 11.5, cz - 6], [d * 15.5, cy + 9, cz - 8], WS, 4);
      }
      s.dot(0, cy + 12.6, cz - 4.6, BK, 3);
      s.dot(0, cy + 12.6, cz - 5.6, BK, 3);
    });
    s.ell(4.6, 15, 23, 3, 3, 3, gold, (lx, ly, lz) => (Math.abs(lz - 23) < 0.5 ? stripe : gold));
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return paper_tiger_bobble_iso;
}
]);
