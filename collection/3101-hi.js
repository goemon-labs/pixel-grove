window.pixelBatch("3101-hi",[
function(){
const mechanical_pencil_hi = (() => {
  // シャープペンシル　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  // 形の縁の明暗（上と左は明るく、下と右は暗く）。inf(lx,ly) は内側なら真
  function edg(inf, lx, ly, w) {
    let d = 0;
    if (!inf(lx, ly - w)) d += 0.28;
    if (!inf(lx - w, ly)) d += 0.16;
    if (!inf(lx, ly + w * 1.2)) d -= 0.3;
    if (!inf(lx + w, ly)) d -= 0.2;
    return d;
  }
  function pip(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 軸に沿って太さが変わる立体（回転体）。u=軸方向の距離、hwf(u)=その位置の半幅
  function axial(L, ox, oy, ang, u0, u1, hmax, hwf, fn) {
    const dx = Math.cos(ang), dy = Math.sin(ang), xs = [], ys = [];
    for (const u of [u0, u1]) for (const o of [-hmax, hmax]) { xs.push(ox + u * dx - o * dy); ys.push(oy + u * dy + o * dx); }
    area(L, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      const u = (lx - ox) * dx + (ly - oy) * dy, o = -(lx - ox) * dy + (ly - oy) * dx;
      if (u < u0 || u > u1) return 0;
      const hw = hwf(u);
      if (hw <= 0 || Math.abs(o) >= hw) return 0;
      const s = o / hw, nz = Math.sqrt(1 - s * s);
      return fn(-dy * s, dx * s, nz, u, o, s, lx, ly, x, y, hw);
    });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const BLU = ramp(["#123e66", "#1f6a9e", "#4aa5d0", "#8dd6ec", "#e2f8ff"], 14);
  const DBL = ramp(["#0e2b4a", "#184a76", "#2c7cae"], 8);
  const LEAD = ramp(["#0c0c12", "#2a2a36", "#6a6a7c"], 6);
  const c = Math.SQRT1_2, OX = 11, OY = 56.5;
  const P = (u, o) => [OX + u * c - (o || 0) * c, OY - u * c - (o || 0) * c];
  const base = mk(), kn = mk(), LD = mk();
  function sg(L, u0, u1, r0, r1, rc, o, off) {
    const a = P(u0, off), b = P(u1, off);
    rod(L, a[0], a[1], b[0], b[1], r0, r1, rc, o);
  }
  const knurl = (v, t) => (((t * 14) | 0) % 2 ? v - 0.22 : v + 0.04);
  // 口金（先細りの銀）とグリップ
  sg(base, 0, 14, 0.8, 2.5, SIL, { gk: 1, spec: 0.14, rim: 0.06 });
  sg(base, 13, 15.4, 2.9, 2.9, SIL, { gk: 1, spec: 0.12 });
  sg(base, 15.4, 30, 3.0, 3.0, SIL, { gk: 2, spec: 0.1, f: knurl });
  sg(base, 30, 32.6, 3.5, 3.5, SIL, { gk: 1, spec: 0.14, rim: 0.08 });
  // 水色の軸
  sg(base, 32.6, 64, 3.2, 3.2, BLU, {
    spec: 0.2, rim: 0.1,
    f: (v, t, s, lx, ly, x, y) => (t > 0.05 && t < 0.085 ? pick(DBL, v, x, y) : t > 0.9 && t < 0.93 ? pick(DBL, v, x, y) : v)
  });
  sg(base, 64, 66.6, 3.5, 3.5, SIL, { gk: 1, spec: 0.14, rim: 0.08 });
  // クリップ
  sg(base, 49, 64.6, 0.95, 0.95, SIL, { gk: 1, spec: 0.16 }, 4.4);
  sg(base, 62.6, 64.6, 0.9, 0.9, SIL, { gk: 1 }, 3.6);
  const cb = P(49, 4.4);
  ell(base, cb[0], cb[1], 1.25, 1.25, (nx, ny, nz, lx, ly, x, y) => pick(SIL, lt(nx, ny, nz) + 0.05, x, y, 0.05));
  fin(base);
  // ノック
  sg(kn, 66.4, 69.6, 2.3, 2.3, SIL, { gk: 1, spec: 0.16, rim: 0.08 });
  const ke = P(69.6);
  ell(kn, ke[0], ke[1], 2.1, 2.1, (nx, ny, nz, lx, ly, x, y) => pick(SIL, lt(nx, ny, nz) * 0.9 + 0.12, x, y, 0.05));
  fin(kn);

  function render(t) {
    const p = t / N;
    const press = env(p, 0.1, 0.17, 0.3, 0.4), ext = 5.5 * env(p, 0.14, 0.22, 0.6, 0.76);
    clr(LD);
    if (ext > 0.2) {
      const a = P(1.5), b = P(-ext);
      rod(LD, b[0], b[1], a[0], a[1], 0.5, 0.62, LEAD, { n: 0, spec: 0.12 });
    }
    fin(LD);
    put0(LD, 0, 0);
    const k = Math.round(6 * press * c);
    put0(kn, -k, k, p > 0.55 && p < 0.95 ? 20 + 250 * (p - 0.55) / 0.4 : undefined, 7);
    put0(base, 0, 0, p > 0.55 && p < 0.95 ? 20 + 250 * (p - 0.55) / 0.4 : undefined, 7);
    if (ext > 3.6) { const q = P(-ext); spark(q[0] * Z - 3, q[1] * Z + 3, 4, hex("#cfe6ff"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return mechanical_pencil_hi;
},
function(){
const pencil_lead_case_hi = (() => {
  // シャー芯ケース　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const BL = ramp(["#0b1840", "#14307a", "#2352b8", "#4a86e0", "#a0cbff"], 14);
  const ICE = ramp(["#233a74", "#4f78bc", "#98bde8", "#d8ecff", "#ffffff"], 12);
  const LDR = ramp(["#04040a", "#1c1c26", "#4a4a5c", "#8a8a9c"], 8);
  const body = mk(), cp = mk(), lead = mk();
  // 首（スライドキャップの下に見える部分）と芯の出口
  bev(body, 20, 10, 40, 22, 1.5, 1.2, (nx, ny, nz, lx, ly, x, y, e) => {
    if (ly < 12.2 && lx > 23 && lx < 38) return pick(LDR, 0.12 + (ly - 10) * 0.08, x, y, 0.05);
    return pick(BL, lt(nx, ny, nz) * 0.7 + 0.02, x, y, 0.08);
  });
  // 本体
  bev(body, 17, 20, 43, 62, 3.6, 2.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.9 + 0.06 + (NZ[y * size + x] - 0.5) * 0.06;
    if (ly > 59.5) v -= 0.12;
    return pick(BL, v, x, y, 0.08);
  });
  // 透明の窓
  bev(body, 20.4, 26.5, 39.6, 58.5, 1.6, 1.0, (nx, ny, nz, lx, ly, x, y, e) => {
    GK = 2;
    if (e < 0.5) return pick(BL, 0.16 + (nx + ny > 0 ? 0 : 0.1), x, y, 0.04);
    let v = 0.5 + 0.2 * lt(nx, ny, nz) + (NZ[y * size + x] - 0.5) * 0.1;
    const d = (lx - 20) + (ly - 26) * 0.55;
    if (d > 4.5 && d < 7) v += 0.3;
    else if (d > 9 && d < 10) v += 0.15;
    if (ly > 55) v -= 0.15;
    return pick(ICE, v, x, y, 0.07);
  });
  // 並んだ黒い替え芯
  for (let i = 0; i < 8; i++) {
    const xt = 22.6 + i * 2.05, top = 28.4 + ((i * 7) % 5) * 1.1, xb = xt + ((i % 3) - 1) * 0.7;
    rod(body, xt, top, xb, 57.6, 0.55, 0.55, LDR, { n: 0, spec: 0.14 });
  }
  fin(body);
  // スライドキャップ（縦の溝とくぼみ）
  bev(cp, 17, 8.5, 43, 21.5, 3.2, 2.2, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.92 + 0.1 + (NZ[y * size + x] - 0.5) * 0.05;
    if (Math.floor((lx - 17) * 1.5) % 2 === 0 && ly > 11 && ly < 19.4 && lx < 31) v -= 0.09;
    if (ly > 19.2) v -= 0.14;
    const dx = (lx - 37) / 3.4, dy = (ly - 15) / 2.4, dd = dx * dx + dy * dy;
    if (dd < 1) v = 0.28 + 0.34 * (1 - dy) * 0.5 + (dd < 0.2 ? 0 : 0.1);
    return pick(BL, v, x, y, 0.08);
  });
  fin(cp);

  function render(t) {
    const p = t / N;
    const slide = 11 * env(p, 0.1, 0.3, 0.62, 0.82), ext = 6.2 * env(p, 0.3, 0.42, 0.55, 0.64);
    clr(lead);
    if (ext > 0.3) rod(lead, 25.8, 12, 25.8, 11.2 - ext, 0.55, 0.55, LDR, { n: 0, spec: 0.14 });
    fin(lead);
    const band = p > 0.68 && p < 0.97 ? 10 + 230 * (p - 0.68) / 0.29 : undefined;
    put0(lead, 0, 0);
    put0(body, 0, 0, band, 8);
    put0(cp, Math.round(slide * Z), 0, band, 8);
    if (ext > 4.5) spark(25.8 * Z, (11.2 - ext) * Z - 3, 4, hex("#bcd4ff"), WHITE);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return pencil_lead_case_hi;
},
function(){
const multicolor_pen_hi = (() => {
  // 多色ボールペン　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const GLS = ramp(["#5d7da0", "#9dbfdc", "#d6ecf8", "#ffffff"], 12);
  const DK = ramp(["#0c0f18", "#222a3c", "#414c68", "#7a86a8"], 12);
  const RED = ramp(["#5c0b1b", "#b21a2e", "#ec3d3c", "#ffb0a0"], 8);
  const BLU = ramp(["#0f2a6a", "#2250b8", "#4a86f0", "#b0d0ff"], 8);
  const BLK = ramp(["#06060a", "#1c1c28", "#4a4a5e", "#8a8aa0"], 8);
  const ca = Math.cos(0.3), sa = Math.sin(0.3), OX = 21, OY = 57, K = 0.86;
  const Q = (u, o) => [OX + u * sa * K + (o || 0) * ca, OY - u * ca * K + (o || 0) * sa];
  function sg(L, u0, u1, r0, r1, rc, o, off) {
    const a = Q(u0, off), b = Q(u1, off);
    rod(L, a[0], a[1], b[0], b[1], r0, r1, rc, o);
  }
  const cols = [RED, BLU, BLK], offs = [-2.1, 0, 2.1];
  const stat = mk(), glass = mk(), ref = mk(), hi = mk(), nib = mk(), mv = mk();
  // 先端の銀の円すいと上部の黒い胴
  sg(stat, 0, 12, 1.1, 3.4, SIL, { gk: 1, spec: 0.14, rim: 0.06 });
  sg(stat, 11.6, 13.6, 3.7, 3.7, SIL, { gk: 1, spec: 0.14, rim: 0.08 });
  sg(stat, 44, 46, 3.9, 3.9, SIL, { gk: 1, spec: 0.14, rim: 0.08 });
  sg(stat, 46, 56, 3.8, 3.8, DK, { spec: 0.16, rim: 0.08 });
  const dome = Q(56);
  ell(stat, dome[0], dome[1], 3.8, 3.2, (nx, ny, nz, lx, ly, x, y) => pick(DK, lt(nx, ny, nz) * 0.95 + 0.05, x, y, 0.06));
  for (let i = 0; i < 3; i++) sg(stat, 47, 55.4, 1.3, 1.3, DK, { b: -0.4, n: 0 }, offs[i]);
  sg(stat, 36, 56, 0.95, 0.95, SIL, { gk: 1, spec: 0.16 }, 4.7);
  const cb = Q(36, 4.7);
  ell(stat, cb[0], cb[1], 1.3, 1.3, (nx, ny, nz, lx, ly, x, y) => pick(SIL, lt(nx, ny, nz) + 0.05, x, y, 0.05));
  fin(stat);
  // 透明な軸と中の三色の替え芯
  sg(glass, 13.6, 44, 3.5, 3.5, GLS, { gk: 2, spec: 0.12, rim: 0.12, n: 0.03 });
  fin(glass);
  for (let i = 0; i < 3; i++) sg(ref, 14.6, 43.6, 0.72, 0.72, cols[i], { n: 0.02, spec: 0.14, rim: 0.05 }, offs[i]);
  fin(ref);
  sg(hi, 15, 43, 0.42, 0.42, GLS, { gk: 2, b: 0.55 }, -2.9);
  sg(hi, 17, 25, 0.35, 0.35, GLS, { b: 0.6 }, 2.9);
  fin(hi);

  function render(t) {
    const p = t / N;
    const sl = env(p, 0.1, 0.25, 0.55, 0.7), d = 4.4 * sl;
    const band = p > 0.72 && p < 0.97 ? 20 + 130 * (p - 0.72) / 0.25 : undefined;
    // 赤い芯のペン先（軸の中を前へ動いて先から出る）
    clr(nib);
    if (d > 0.2) { sg(nib, -d, 6, 0.6, 0.6, RED, { n: 0, spec: 0.1 }); sg(nib, -d - 0.3, -d + 1, 0.45, 0.45, RED, { n: 0, b: 0.15 }); }
    fin(nib);
    put0(nib, 0, 0);
    put0(stat, 0, 0, band, 6);
    put0(glass, 0, 0, band, 6);
    put0(ref, 0, 0);
    // 替え芯の止め輪と色別レバー
    clr(mv);
    for (let i = 0; i < 3; i++) {
      const sh = i === 0 ? d : 0;
      sg(mv, 29.4 - sh, 30.8 - sh, 0.95, 0.95, SIL, { n: 0, gk: 1 }, offs[i]);
      sg(mv, (i === 0 ? 51.4 - 4.2 * sl : 51.4) - 1.7, (i === 0 ? 51.4 - 4.2 * sl : 51.4) + 1.7, 1.0, 1.0, cols[i], { n: 0.02, spec: 0.12 }, offs[i]);
    }
    fin(mv);
    put0(mv, 0, 0);
    put0(hi, 0, 0, band, 6);
    if (d > 3.2) { const q = Q(-d); spark(q[0] * Z - 2, q[1] * Z + 4, 4, hex("#ff9a8a"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return multicolor_pen_hi;
},
function(){
const colored_pencils_hi = (() => {
  // 色鉛筆セット　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const WOOD = ramp(["#8a5a30", "#c8975c", "#ecc890", "#fdeec8"], 8);
  const COLS = [
    ["#3a0710", "#8a1424", "#d62a3a", "#ff7a70", "#ffd0c4"],
    ["#4a1a06", "#a84410", "#f07a1c", "#ffb25c", "#ffe2b0"],
    ["#4a3604", "#b08a10", "#f2cc22", "#fff070", "#fffbc4"],
    ["#0a3016", "#1c7a3c", "#3cc060", "#92ec9c", "#d8fcd8"],
    ["#06404a", "#14909c", "#3cd2de", "#9af2f4", "#e0ffff"],
    ["#0e1e5c", "#2446b4", "#4a80f0", "#9cc0ff", "#dceaff"],
    ["#2a0e56", "#5e2cac", "#9058e0", "#c8a0ff", "#eedcff"]
  ].map(c => ramp(c, 12));
  const layers = [];
  function makePencil(i) {
    const L = mk(), R = COLS[i], cx = 12.6 + i * 7, top = 6.6, y1 = 58.4;
    area(L, cx - 3.4, top, cx + 3.4, y1, (lx, ly, x, y) => {
      const hw = Math.min(3.25, 3.25 * (ly - top) / 20.5), dx = lx - cx;
      if (ly < top || ly > y1 || Math.abs(dx) > hw) return 0;
      const s = dx / 3.25;
      // 六角形の軸：左・中・右の三つの面
      const f = s < -0.34 ? 0 : s < 0.34 ? 1 : 2;
      const edge = Math.abs(Math.abs(s) - 0.34) < 0.07;
      const sw = Math.abs(dx) / Math.max(hw, 0.3);
      const bite = 26.4 + 1.5 * Math.abs(((lx * 0.46) % 2) - 1);
      const n = (NZ[y * size + x] - 0.5) * 0.05;
      if (ly < 13.4) {
        // 芯の先
        const v = 0.62 - 0.45 * (dx / Math.max(hw, 0.3)) * 0.8 + n;
        return pick(R, v - (ly < 8.6 ? 0.04 : 0), x, y, 0.07);
      }
      if (ly < bite) {
        // 削られた木
        const k = (ly > bite - 1.1 ? -0.14 : 0) + (((lx - cx) * 1.2 + ly * 0.5) % 3 < 0.5 ? -0.1 : 0);
        return pick(WOOD, 0.62 - 0.4 * (dx / Math.max(hw, 0.3)) * 0.8 + k + n, x, y, 0.06);
      }
      GK = 2;
      let v = (f === 0 ? 0.62 : f === 1 ? 0.8 : 0.36) + n;
      if (edge) v += f === 1 && s < 0 ? 0.0 : -0.12;
      if (f === 1 && s > -0.3 && s < -0.12) v += 0.14;
      if (ly > y1 - 2.4) v -= 0.22;
      if (ly > y1 - 1.0) v -= 0.14;
      if (ly < bite + 0.9) v -= 0.12;
      return pick(R, v, x, y, 0.08);
    });
    return fin(L);
  }
  for (let i = 0; i < 7; i++) layers.push(makePencil(i));

  function render(t) {
    const p = t / N;
    const band = p > 0.62 && p < 0.97 ? 10 + 190 * (p - 0.62) / 0.35 : undefined;
    for (let i = 0; i < 7; i++) {
      const q = ((p - i * 0.07) % 1 + 1) % 1;
      const dy = -Math.round(4.6 * Z * env(q, 0, 0.06, 0.1, 0.18));
      put0(layers[i], 0, dy, band, 8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return colored_pencils_hi;
},
function(){
const red_blue_pencil_hi = (() => {
  // 赤青鉛筆　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const RD = ramp(["#3a0710", "#8a1424", "#d62a3a", "#ff7a70", "#ffd0c4"], 12);
  const BL = ramp(["#06184a", "#1a3ea8", "#2f78f0", "#78b4ff", "#d4e8ff"], 12);
  const WOOD = ramp(["#8a5a30", "#c8975c", "#ecc890", "#fdeec8"], 8);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const pen = mk(), cx = 34, top = 7.4, bot = 60.6, hwM = 3.7;
  area(pen, cx - 4, top, cx + 4, bot, (lx, ly, x, y) => {
    const dx = lx - cx, hw = Math.min(hwM, hwM * Math.min(ly - top, bot - ly) / 14);
    if (Math.abs(dx) > hw || ly < top || ly > bot) return 0;
    const s = dx / hwM, sw = dx / Math.max(hw, 0.3), n = (NZ[y * size + x] - 0.5) * 0.05;
    const tri = Math.abs(((lx * 0.46) % 2) - 1);
    if (ly < 12.9) return pick(RD, 0.64 - 0.4 * sw * 0.8 + n - (ly < 9 ? 0.04 : 0), x, y, 0.07);
    if (ly > bot - 5.5) return pick(BL, 0.64 - 0.4 * sw * 0.8 + n - (ly > bot - 3 ? 0.04 : 0), x, y, 0.07);
    const biteT = 21.6 + 1.4 * tri, biteB = 46.4 - 1.4 * tri;
    if (ly < biteT || ly > biteB) {
      const k = (ly > biteT - 1.0 && ly < biteT ? -0.14 : 0) + (ly < biteB + 1 && ly > biteB ? -0.14 : 0) + (((lx - cx) * 1.2 + ly * 0.5) % 3 < 0.5 ? -0.1 : 0);
      return pick(WOOD, 0.62 - 0.4 * sw * 0.8 + k + n, x, y, 0.06);
    }
    if (ly >= 32.2 && ly <= 35.8) {
      GK = 1;
      const rid = (((ly - 32.2) * 2.6) | 0) % 2;
      return pick(SIL, lt(s, 0, Math.sqrt(1 - s * s)) * 0.95 + (rid ? -0.16 : 0.05) + n, x, y, 0.05);
    }
    GK = 2;
    const R = ly < 34 ? RD : BL, f = s < -0.34 ? 0 : s < 0.34 ? 1 : 2, edge = Math.abs(Math.abs(s) - 0.34) < 0.07;
    let v = (f === 0 ? 0.62 : f === 1 ? 0.8 : 0.36) + n;
    if (edge) v -= 0.12;
    if (f === 1 && s > -0.3 && s < -0.12) v += 0.14;
    if (ly < biteT + 0.9 || ly > biteB - 0.9) v -= 0.12;
    if (ly > 32.2 - 1.2 && ly < 32.2 || ly > 35.8 && ly < 37) v -= 0.1;
    return pick(R, v, x, y, 0.08);
  });
  fin(pen);

  function render(t) {
    const p = t / N, a = 0.28 + 0.14 * Math.sin(p * Math.PI * 2);
    blit(pen, a, 34, 34, 0, 0, p > 0.35 && p < 0.55 ? 0 + 120 * (p - 0.35) / 0.2 : undefined, 6);
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = (px, py) => [(34 + (px - 34) * ca - (py - 34) * sa) * Z, (34 + (px - 34) * sa + (py - 34) * ca) * Z];
    const g1 = env(p, 0.06, 0.14, 0.2, 0.3), g2 = env(p, 0.56, 0.64, 0.7, 0.8);
    if (g1 > 0.3) { const q = at(34, top - 0.6); spark(q[0], q[1] - 2, 2 + Math.round(g1 * 3), hex("#ffb0a0"), WHITE); }
    if (g2 > 0.3) { const q = at(34, bot + 0.6); spark(q[0], q[1] + 2, 2 + Math.round(g2 * 3), hex("#a8ccff"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return red_blue_pencil_hi;
},
function(){
const glass_dip_pen_hi = (() => {
  // ガラスペン　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const GLS = ramp(["#10585e", "#2c9a9a", "#6cd4c8", "#b8f4e8", "#f4fffc"], 14);
  const INK = ramp(["#06123a", "#12308a", "#2a60d8", "#74a8ff", "#d0e4ff"], 10);
  const L = mk();
  function render(t) {
    const p = t / N, a = -0.785 + 0.045 * Math.sin(p * Math.PI * 2), dx = Math.cos(a), dy = Math.sin(a);
    const OX = 8, OY = 60.5;
    const P = (u, o) => [OX + u * dx - (o || 0) * dy, OY + u * dy + (o || 0) * dx];
    const sw = env(p, 0.06, 0.82, 0.82, 0.94), uc = 6 + 56 * Math.min(1, p / 0.8);
    const act = p < 0.82 ? 1 : 0;
    clr(L);
    // ねじれたガラスの軸
    const a1 = P(24, 0), b1 = P(64, 0);
    cap(L, a1[0], a1[1], b1[0], b1[1], 2.7, 2.7, (nx, ny, nz, tt, s, lx, ly, x, y) => {
      const u = 24 + tt * 40, tw = Math.sin(u * 1.5 + s * 1.7);
      let v = lt(nx, ny, nz) * 0.85 + 0.06 + (tw > 0.35 ? 0.13 : tw < -0.5 ? -0.12 : 0) + (NZ[y * size + x] - 0.5) * 0.04;
      if (s > -0.55 && s < -0.3) v += 0.12;
      if (s > 0.82) v += 0.08;
      const h = 1 - Math.abs(u - uc) / 3.4;
      if (act && h > 0) v += 0.55 * h * h;
      return pick(GLS, v, x, y, 0.07);
    });
    const tp = P(64, 0);
    ell(L, tp[0], tp[1], 3.5, 3.5, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.9 + 0.1 + (Math.sin((nx * 1.1 + ny) * 7) > 0.5 ? 0.1 : 0);
      if (nx < -0.2 && ny < -0.2 && nx > -0.7) v += 0.2;
      return pick(GLS, v, x, y, 0.06);
    });
    // 首の金具代わりの透明な輪
    const a2 = P(21.6, 0), b2 = P(25, 0);
    cap(L, a2[0], a2[1], b2[0], b2[1], 3.0, 3.0, (nx, ny, nz, tt, s, lx, ly, x, y) => pick(GLS, lt(nx, ny, nz) * 0.7 - 0.12 + (s > -0.5 && s < -0.3 ? 0.2 : 0), x, y, 0.06));
    // 溝のあるペン先と青いインク
    const a3 = P(0, 0), b3 = P(22, 0);
    cap(L, a3[0], a3[1], b3[0], b3[1], 0.55, 2.6, (nx, ny, nz, tt, s, lx, ly, x, y) => {
      const g = Math.sin(tt * 54 + s * 3.3), lit = lt(nx, ny, nz);
      if (tt < 0.5 && g > 0.0) return pick(INK, lit * 0.9 + 0.08 + (g > 0.8 ? 0.1 : 0), x, y, 0.05);
      let v = lit * 0.9 + 0.1 + (g < -0.55 ? -0.14 : g > 0.75 ? 0.08 : 0);
      if (tt > 0.5 && s > -0.45 && s < -0.3) v += 0.12;
      const h = 1 - Math.abs(tt * 22 - (uc - 2)) / 3.2;
      if (act && h > 0) v += 0.5 * h * h;
      return pick(tt < 0.5 ? INK : GLS, v, x, y, 0.05);
    });
    fin(L);
    put0(L, 0, 0);
    if (act) { const q = P(uc, -0.2); spark(q[0] * Z, q[1] * Z, 4, hex("#bff5ee"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return glass_dip_pen_hi;
},
function(){
const brush_pen_hi = (() => {
  // 筆ペン　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  // 形の縁の明暗（上と左は明るく、下と右は暗く）。inf(lx,ly) は内側なら真
  function edg(inf, lx, ly, w) {
    let d = 0;
    if (!inf(lx, ly - w)) d += 0.28;
    if (!inf(lx - w, ly)) d += 0.16;
    if (!inf(lx, ly + w * 1.2)) d -= 0.3;
    if (!inf(lx + w, ly)) d -= 0.2;
    return d;
  }
  function pip(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // 軸に沿って太さが変わる立体（回転体）。u=軸方向の距離、hwf(u)=その位置の半幅
  function axial(L, ox, oy, ang, u0, u1, hmax, hwf, fn) {
    const dx = Math.cos(ang), dy = Math.sin(ang), xs = [], ys = [];
    for (const u of [u0, u1]) for (const o of [-hmax, hmax]) { xs.push(ox + u * dx - o * dy); ys.push(oy + u * dy + o * dx); }
    area(L, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, x, y) => {
      const u = (lx - ox) * dx + (ly - oy) * dy, o = -(lx - ox) * dy + (ly - oy) * dx;
      if (u < u0 || u > u1) return 0;
      const hw = hwf(u);
      if (hw <= 0 || Math.abs(o) >= hw) return 0;
      const s = o / hw, nz = Math.sqrt(1 - s * s);
      return fn(-dy * s, dx * s, nz, u, o, s, lx, ly, x, y, hw);
    });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const BLK = ramp(["#030308", "#10101a", "#262634", "#4c4c64", "#b8b8d8"], 14);
  const HAIR = ramp(["#050408", "#16121a", "#2c2432", "#5a4a5c", "#8c7c8e"], 10);
  const GOLD = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8"], 14);
  const L = mk();
  function render(t) {
    const p = t / N, a = -0.7, dx = Math.cos(a), dy = Math.sin(a), OX = 11.5, OY = 56;
    const P = (u, o) => [OX + u * dx - (o || 0) * dy, OY + u * dy + (o || 0) * dx];
    const bend = 3.4 * env(p, 0.1, 0.3, 0.5, 0.7), fl = env(p, 0.55, 0.62, 0.66, 0.74);
    clr(L);
    // しなる穂先（三つの区間でなめらかに曲げる）
    const hair = (u0, u1, r0, r1, o0, o1) => {
      const q0 = P(u0, o0), q1 = P(u1, o1);
      cap(L, q0[0], q0[1], q1[0], q1[1], r0, r1, (nx, ny, nz, tt, s, lx, ly, x, y) => {
        let v = lt(nx, ny, nz) * 0.9 + 0.05 + (Math.sin(s * 9 + tt * 2) > 0.7 ? 0.12 : 0) + (HH[y * size + x] > 0.93 ? 0.1 : 0);
        return pick(HAIR, v, x, y, 0.06);
      });
    };
    hair(14, 7, 2.5, 2.0, 0, 0.25 * bend);
    hair(7, 0, 2.0, 1.1, 0.25 * bend, 0.7 * bend);
    hair(0, -7, 1.1, 0.12, 0.7 * bend, bend);
    // 軸（先すぼまり）
    const a1 = P(12, 0), b1 = P(26, 0), b2 = P(64, 0);
    cap(L, a1[0], a1[1], b1[0], b1[1], 2.3, 3.5, (nx, ny, nz, tt, s, lx, ly, x, y) => {
      const ge = tt < 0.18 ? 1 : 0;
      if (ge) return pick(GOLD, lt(nx, ny, nz) * 0.92 + 0.1 + fl * 0.3, x, y, 0.06);
      return pick(BLK, lt(nx, ny, nz) * 0.85 + (s > -0.55 && s < -0.3 ? 0.35 : 0), x, y, 0.06);
    });
    cap(L, b1[0], b1[1], b2[0], b2[1], 3.5, 3.5, (nx, ny, nz, tt, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.85 + (NZ[y * size + x] - 0.5) * 0.03;
      if (s > -0.58 && s < -0.28) v += 0.3 + (s > -0.46 && s < -0.38 ? 0.15 : 0);
      if (s > 0.8) v += 0.08;
      const u = 26 + tt * 38;
      if (u > 26 && u < 29.5 || u > 56.5 && u < 60) return pick(GOLD, lt(nx, ny, nz) * 0.92 + 0.1 + fl * 0.32 + (s > -0.5 && s < -0.3 ? 0.12 : 0), x, y, 0.06);
      return pick(BLK, v, x, y, 0.06);
    });
    const e = P(64, 0);
    ell(L, e[0], e[1], 3.5, 3.5, (nx, ny, nz, lx, ly, x, y) => pick(BLK, lt(nx, ny, nz) * 0.95 + 0.03 + (nx < -0.1 && ny < -0.1 ? 0.2 : 0), x, y, 0.06));
    fin(L);
    put0(L, 0, 0);
    if (fl > 0.5) { const q = P(28, -3.4); spark(q[0] * Z, q[1] * Z, 4, hex("#ffe27a"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return brush_pen_hi;
},
function(){
const liquid_glue_hi = (() => {
  // 液体のり　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const GLS = ramp(["#3c7a9a", "#7ac0dc", "#bce8f4", "#f0fcff"], 10);
  const YEL = ramp(["#8a6410", "#d6a82a", "#f2d25a", "#fbeb96", "#fffbd8"], 14);
  const ORG = ramp(["#5a2406", "#b8480e", "#f27a1c", "#ffb25c", "#ffe2b0"], 12);
  const stat = mk(), bot = mk();
  // スポンジの塗り口
  ell(stat, 34, 11.6, 10.2, 6.8, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.95 + 0.05 + (NZ[y * size + x] - 0.5) * 0.12;
    const hole = vn(lx * 1.9, ly * 2.3);
    if (hole > 0.74) v -= 0.3; else if (hole < 0.12) v += 0.12;
    return pick(ORG, v, x, y, 0.1);
  });
  // 口金と首
  bev(stat, 26, 16.6, 42, 22.4, 2, 1.2, (nx, ny, nz, lx, ly, x, y) => pick(ORG, lt(nx, ny, nz) * 0.85 + 0.05 + (ly > 21 ? -0.15 : 0), x, y, 0.07));
  rod(stat, 34, 22, 34, 27.4, 3.2, 3.2, GLS, { spec: 0.1, n: 0.03 });
  fin(stat);
  function render(t) {
    const p = t / N, sq = env(p, 0.1, 0.35, 0.55, 0.8), cx = 34, cy = 43.6, hh = 16.4;
    clr(bot);
    const lvl = 34.4;
    area(bot, cx - 17, cy - hh - 0.5, cx + 17, cy + hh + 0.5, (lx, ly, x, y) => {
      const ny = (ly - cy) / hh;
      if (ny > 1 || ny < -1) return 0;
      const hw = 16.2 - 3.4 * sq * (1 - ny * ny), nx = (lx - cx) / hw;
      const ax = Math.abs(nx), ay = Math.abs(ny), d = ax * ax * ax + ay * ay * ay;
      if (d >= 1) return 0;
      const e = (1 - Math.cbrt(d)) * Math.min(hw, hh);
      GK = 2;
      const n = (NZ[y * size + x] - 0.5) * 0.05;
      if (e < 1.7) return pick(GLS, 0.78 - (nx + ny) * 0.38 + (e < 0.6 ? -0.18 : 0), x, y, 0.06);
      if (Math.abs(nx + 0.58) < 0.07 && ny > -0.5 && ny < 0.55) return GLS[GLS.length - 1];
      if (ly < lvl - 0.8) return pick(GLS, 0.62 + 0.3 * (nx < -0.3 ? 1 : 0) - 0.15 * (nx > 0.5 ? 1 : 0) + n, x, y, 0.06);
      if (ly < lvl + 0.6) return YEL[YEL.length - 1];
      let v = 0.62 - 0.3 * nx * 0.9 + 0.1 * (0.5 - ny) + n;
      if (ny > 0.6) v -= 0.16 * (ny - 0.6) / 0.4;
      if (nx < -0.34 && nx > -0.5) v += 0.1;
      return pick(YEL, v, x, y, 0.07);
    });
    // 中を昇る気泡
    const bp = [[-7, 0, 1.9], [5, 1 / 3, 1.5], [-1, 2 / 3, 1.2]];
    for (let i = 0; i < 3; i++) {
      const ph = (p + bp[i][1]) % 1, by = 54 - ph * 18, bx = cx + bp[i][0] * (1 - 0.18 * sq) + 1.6 * Math.sin((ph + i) * 6.283), r = bp[i][2];
      ell(bot, bx, by, r, r, (nx, ny, nz, lx, ly, x, y) => (nx * nx + ny * ny > 0.55 ? pick(YEL, 0.92, x, y, 0.04) : pick(YEL, 0.72 + (nx + ny < -0.5 ? 0.25 : 0), x, y, 0.04)));
    }
    fin(bot);
    put0(bot, 0, 0, p > 0.62 && p < 0.97 ? 20 + 110 * (p - 0.62) / 0.35 : undefined, 6);
    put0(stat, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return liquid_glue_hi;
},
function(){
const masking_tape_hi = (() => {
  // マスキングテープ　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  // 形の縁の明暗（上と左は明るく、下と右は暗く）。inf(lx,ly) は内側なら真
  function edg(inf, lx, ly, w) {
    let d = 0;
    if (!inf(lx, ly - w)) d += 0.28;
    if (!inf(lx - w, ly)) d += 0.16;
    if (!inf(lx, ly + w * 1.2)) d -= 0.3;
    if (!inf(lx + w, ly)) d -= 0.2;
    return d;
  }
  function pip(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const PNK = ramp(["#8a2a58", "#c8508a", "#ee86b4", "#ffb8d2", "#ffe8f2"], 14);
  const KRF = ramp(["#2c1a0c", "#6a4626", "#a8794a", "#d8aa78"], 10);
  const roll = mk(), cx = 26, cyT = 30.5, rx = 20, ry = 13.4, H = 12;
  const inE = (lx, ly, cyy) => { const a = (lx - cx) / rx, b = (ly - cyy) / ry; return a * a + b * b < 1; };
  // 水玉模様（円筒に沿って巻く）。a=円周方向の長さ、yy=高さ方向
  function dotAt(a, yy, foreshorten) {
    const row = Math.floor((yy - 1.0) / 4.4), yc = 1.0 + row * 4.4 + 2.2;
    const off = (row & 1) * 2.8, col = Math.round((a - off) / 5.6), ac = col * 5.6 + off;
    const dx = (a - ac) / foreshorten, dy = yy - yc;
    return row >= 0 && dx * dx + dy * dy < 0.8;
  }
  area(roll, cx - rx - 0.5, cyT - ry, cx + rx + 0.5, cyT + ry + H, (lx, ly, x, y) => {
    const top = inE(lx, ly, cyT), bot = inE(lx, ly, cyT + H), band = Math.abs(lx - cx) < rx && ly >= cyT && ly <= cyT + H;
    if (!top && !bot && !band) return 0;
    const n = (NZ[y * size + x] - 0.5) * 0.05;
    if (top) {
      const nx = (lx - cx) / rx, ny = (ly - cyT) / ry, r = Math.hypot(nx, ny);
      const hx = nx * rx / 9.6, hy = (ny * ry - 0.5) / 6.5, hr = Math.hypot(hx, hy);
      if (hr < 1) {
        // 芯の穴（奥の紙筒の内側）
        let v = 0.78 - 0.5 * (hy + 1) / 2 + (hx < -0.6 ? 0.08 : 0) - (hr > 0.9 ? 0.1 : 0) + n;
        return pick(KRF, v, x, y, 0.07);
      }
      GK = 0;
      let v = 0.8 - 0.16 * nx + 0.04 * Math.sin(r * 78) + n;
      if (hr < 1.12) v -= 0.12;
      if (r > 0.92) v += 0.12 * (r - 0.92) / 0.08 - 0.05;
      if (ny < -0.45 && nx < 0.2 && r > 0.55 && r < 0.9) v += 0.06;
      return pick(PNK, v, x, y, 0.07);
    }
    // 側面：和紙の水玉
    const u = cl((lx - cx) / rx, -1, 1), phi = Math.asin(u), cs = Math.sqrt(1 - u * u);
    let v = lt(u, 0, cs) * 0.9 + 0.1 + n;
    if (ly > cyT + H) v -= 0.1 * (ly - cyT - H) / ry;
    if (u > -0.62 && u < -0.5) v += 0.1;
    GK = 2;
    if (dotAt(phi * rx, ly - cyT, Math.max(0.3, cs))) return pick(PNK, Math.min(1, v + 0.34), x, y, 0.04);
    return pick(PNK, v - 0.05, x, y, 0.07);
  });
  fin(roll);
  const tail = mk();

  function render(t) {
    const p = t / N, ext = env(p, 0.1, 0.35, 0.55, 0.8), Lx = 7 + 9 * ext, c = 3.6 * ext;
    // 引き出されたテープ
    clr(tail);
    const x0 = 44, y0 = cyT, y1 = cyT + H;
    area(tail, x0, y0 - c - 1, x0 + Lx + 4, y1 + 1, (lx, ly, x, y) => {
      const f = cl((lx - 46) / Lx, 0, 1), lift = c * Math.pow(f, 1.5);
      const top = y0 - lift, bot = y1 - lift * 0.6;
      const xe = 46 + Lx - 0.9 * Math.abs(((ly * 1.1) % 2) - 1);
      if (ly < top || ly > bot || lx > xe) return 0;
      const q = (ly - top) / (bot - top), n = (NZ[y * size + x] - 0.5) * 0.05;
      let v = 0.78 - 0.3 * q + n;
      if (ly < top + 0.9) v += 0.16;
      if (ly > bot - 0.9) v -= 0.2;
      if (lx > xe - 1.0) v -= 0.1;
      if (lx < 49) v -= 0.14 * (49 - lx) / 3;
      GK = 2;
      if (dotAt(31.4 + (lx - 46), ly + lift - y0, 1)) v += 0.34;
      return pick(PNK, v, x, y, 0.06);
    });
    fin(tail);
    put0(tail, 0, 0, p > 0.6 && p < 0.95 ? 10 + 150 * (p - 0.6) / 0.35 : undefined, 5);
    put0(roll, 0, 0, p > 0.6 && p < 0.95 ? 10 + 150 * (p - 0.6) / 0.35 : undefined, 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return masking_tape_hi;
},
function(){
const tape_dispenser_hi = (() => {
  // テープカッター　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];
  let GK = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 事前に作る質感用の雑音表（画素ごと）
  const NZ = new Float32Array(size * size), HH = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) { NZ[y * size + x] = fbm(x * 0.09, y * 0.09); HH[y * size + x] = h2(x, y); }
  }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");
  function env(p, a, b, c, d) {
    const sm = t => t * t * (3 - 2 * t);
    return p < a ? 0 : p < b ? sm((p - a) / (b - a)) : p < c ? 1 : p < d ? 1 - sm((p - c) / (d - c)) : 0;
  }

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  function clr(L) { L.d.fill(0); L.gl.fill(0); L.lt = null; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 面取りされた角丸の板。縁ほど法線が外へ傾く。fn(nx,ny,nz,lx,ly,x,y,e) e=縁からの距離
  function bev(L, x0, y0, x1, y1, r, bw, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = rr(lx, ly, x0, y0, x1, y1, r);
      if (d >= 0) return 0;
      const e = -d;
      let gx = 0, gy = 0, k = 0;
      if (e < bw) {
        gx = rr(lx + 0.06, ly, x0, y0, x1, y1, r) - rr(lx - 0.06, ly, x0, y0, x1, y1, r);
        gy = rr(lx, ly + 0.06, x0, y0, x1, y1, r) - rr(lx, ly - 0.06, x0, y0, x1, y1, r);
        const g = Math.hypot(gx, gy) || 1;
        k = 1 - e / bw; gx = gx / g * k; gy = gy / g * k;
      }
      return fn(gx, gy, Math.sqrt(1 - k * k), lx, ly, x, y, e);
    });
  }
  // 筒（丸棒）。rc は暗→明の色の並び。o: b=明るさ補正 spec=つや rim=照り返し n=雑音 gk=光の帯の対象 f=追加処理
  function rod(L, x0, y0, x1, y1, r0, r1, rc, o) {
    o = o || {};
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * (o.k === undefined ? 1 : o.k) + (o.b || 0) + (NZ[y * size + x] - 0.5) * (o.n === undefined ? 0.05 : o.n);
      if (o.spec && s > -0.55 && s < -0.28) v += o.spec;
      if (o.rim && s > 0.8) v += o.rim;
      if (o.f) { const w = o.f(v, t, s, lx, ly, x, y); if (w === null) return 0; if (w > 8) return w; v = w; }
      if (o.gk) GK = o.gk;
      return pick(rc, v, x, y, o.d === undefined ? 0.07 : o.d);
    });
  }
  // 一色の細い線
  function line(L, x0, y0, x1, y1, r, c, gk) {
    cap(L, x0, y0, x1, y1, r, r, () => { if (gk) GK = gk; return c; });
  }
  // 形の縁の明暗（上と左は明るく、下と右は暗く）。inf(lx,ly) は内側なら真
  function edg(inf, lx, ly, w) {
    let d = 0;
    if (!inf(lx, ly - w)) d += 0.28;
    if (!inf(lx - w, ly)) d += 0.16;
    if (!inf(lx, ly + w * 1.2)) d -= 0.3;
    if (!inf(lx + w, ly)) d -= 0.2;
    return d;
  }
  function pip(p, lx, ly) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function pset(L, x, y, c, gk) { if (x >= 0 && y >= 0 && x < size && y < size) { L.d[y * size + x] = c; L.gl[y * size + x] = gk || 0; } }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)して重ねる。cx,cyは回転の支点(設計座標)。bandで光の帯、clipで描画範囲を限定
  function blit(L, a, cx, cy, tx, ty, band, bw, clip) {
    cx *= Z; cy *= Z;
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - cx, py = (k & 2 ? bb[3] + 1 : bb[1]) - cy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    let xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    let ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 平行移動だけの高速な重ね
  function put0(L, tx, ty, band, bw, clip) {
    const bb = L.bb;
    if (bb[2] < bb[0]) return;
    let xa = Math.max(0, bb[0] + tx), xb = Math.min(size - 1, bb[2] + tx);
    let ya = Math.max(0, bb[1] + ty), yb = Math.min(size - 1, bb[3] + ty);
    if (clip) { xa = Math.max(xa, clip[0]); ya = Math.max(ya, clip[1]); xb = Math.min(xb, clip[2]); yb = Math.min(yb, clip[3]); }
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const si = (y - ty) * size + (x - tx), c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs((x - tx) + (y - ty) * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < size - 2 && y < size - 2) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const BLU = ramp(["#081240", "#12308a", "#2456cc", "#5a92ee", "#b8d8ff"], 14);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const CLR = ramp(["#7f9bb4", "#bcd2e2", "#e8f3fa", "#ffffff"], 10);
  const CORE = ramp(["#5a4a30", "#9c8860", "#d4c398", "#f4e9c8"], 10);
  const RUB = ramp(["#0a0c12", "#1e222e", "#3a4152"], 6);
  const WEDGE = [[34, 16], [56, 38], [56, 46], [32, 46]];
  const inB = (lx, ly) => {
    const dx = lx - 24, dy = ly - 33;
    return dx * dx + dy * dy < 324 || rr(lx, ly, 5, 40, 56, 58, 6) < 0 || pip(WEDGE, lx, ly);
  };
  const body = mk(), blade = mk(), reel = mk(), tp = mk();
  area(body, 4, 14, 57, 59, (lx, ly, x, y) => {
    if (!inB(lx, ly)) return 0;
    const n = (NZ[y * size + x] - 0.5) * 0.05;
    GK = 0;
    if (ly > 55.6) return pick(RUB, 0.6 - (ly - 55.6) * 0.14 + (lx < 12 ? 0.12 : 0) + n, x, y, 0.06);
    let v = 0.95 - (ly - 15) / 44 - (lx - 5) / 150 + edg(inB, lx, ly, 0.9) + n;
    const gx = (lx - 17) / 9, gy = (ly - 24) / 6;
    if (gx * gx + gy * gy < 1) v += 0.22 * (1 - gx * gx - gy * gy);
    const dr = Math.hypot(lx - 24, ly - 33);
    if (dr > 13.2 && dr < 15.4) v = 0.12 + (dr > 14.6 ? 0.1 : 0) + (lx < 24 && ly < 33 ? 0.08 : 0);
    if (lx > 33 && ly < 46 && ly > 38 && lx < 52 && Math.abs(ly - (lx - 33) * 0.55 - 30.2) < 0.5) v += 0.2;
    return pick(BLU, v, x, y, 0.07);
  });
  fin(body);
  // 銀の刃と歯
  rect(blade, 53.2, 36.4, 56.6, 55.4, (lx, ly, x, y) => {
    GK = 1;
    const s = (lx - 53.2) / 3.4;
    return pick(SIL, 0.35 + 0.75 * (1 - Math.abs(s - 0.35) * 1.4) + (ly < 38 ? 0.12 : 0), x, y, 0.05);
  });
  for (let j = 0; j < 5; j++) {
    const y0 = 36.4 + j * 3.8;
    poly(blade, [[56.4, y0], [60.4, y0 + 1.9], [56.4, y0 + 3.8]], (lx, ly, x, y) => {
      GK = 1;
      const w = (lx - 56.4) / 4;
      return pick(SIL, 0.78 - w * 0.4 - (ly - y0 - 1.9) * 0.1, x, y, 0.05);
    });
  }
  fin(blade);

  function render(t) {
    const p = t / N, th = p * Math.PI * 2, pull = env(p, 0.1, 0.3, 0.5, 0.7);
    put0(body, 0, 0);
    // テープのロール（回転）
    clr(reel);
    const rcx = 24, rcy = 34;
    area(reel, rcx - 13.2, rcy - 13.2, rcx + 13.2, rcy + 13.2, (lx, ly, x, y) => {
      const dx = lx - rcx, dy = ly - rcy, r = Math.hypot(dx, dy);
      if (r >= 13) return 0;
      const ang = Math.atan2(dy, dx), n = (NZ[y * size + x] - 0.5) * 0.05;
      if (r < 2.5) return pick(SIL, 0.85 - r * 0.2 - (dx + dy) * 0.08, x, y, 0.04);
      if (r < 7.2) {
        let v = 0.7 - 0.3 * (dx + dy) / 14 + n + (r > 6.4 ? -0.15 : 0);
        for (let k = 0; k < 3; k++) {
          let d = Math.abs(((ang - th - k * 2.094 + 9.42) % 6.283) - 3.1416) - 3.1416;
          const ar = Math.abs(((ang - th - k * 2.094) % 6.283 + 6.283) % 6.283 - 6.283 / 2);
          // 三つの抜き穴
          const ax = rcx + 4.9 * Math.cos(th + k * 2.094 + 0.5), ay = rcy + 4.9 * Math.sin(th + k * 2.094 + 0.5);
          const hd = Math.hypot(lx - ax, ly - ay);
          if (hd < 1.5) return pick(RUB, 0.2 + hd * 0.1 + ((lx - ax) + (ly - ay) < 0 ? 0.15 : 0), x, y, 0.04);
        }
        return pick(CORE, v, x, y, 0.06);
      }
      let v = 0.62 + 0.28 * Math.sin(r * 7.2) * 0.3 - 0.22 * (dx + dy) / 18 + n;
      if (r > 12.1) v -= 0.14;
      if (r > 7.2 && r < 8.0) v -= 0.18;
      const seam = Math.abs(((ang - th * 1 + 12.57) % 6.283) - 0.5);
      if (seam < 0.05 && r > 7.8) v += 0.2;
      if (ang < -1.9 && ang > -2.7 && r > 9.8 && r < 12) v += 0.35;
      return pick(CLR, v, x, y, 0.06);
    });
    fin(reel);
    put0(reel, 0, 0);
    // 透明テープ（ロールから刃へ）と引き出された先
    clr(tp);
    cap(tp, 31.4, 22.2, 54.4, 36.6, 1.05, 1.05, (nx, ny, nz, tt, s, lx, ly, x, y) => pick(CLR, 0.95 - (s > 0 ? 0.55 * s : 0.1 * -s), x, y, 0.05));
    const tl = 4 * pull;
    rect(tp, 53, 33.2, 60.4 + tl, 36.3, (lx, ly, x, y) => pick(CLR, 0.92 - (ly - 33.2) * 0.3 - (lx > 59 + tl ? 0.25 : 0), x, y, 0.05));
    fin(tp);
    put0(tp, 0, 0);
    const band = p > 0.62 && p < 0.9 ? 80 + 120 * (p - 0.62) / 0.28 : undefined;
    put0(blade, 0, 0, band, 6);
    if (band !== undefined) { const f = (p - 0.62) / 0.28; if (f > 0.15 && f < 0.85) spark(58.4 * Z, (38 + f * 14) * Z, 4, hex("#bcd4ff"), WHITE); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return tape_dispenser_hi;
}
]);
