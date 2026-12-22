window.pixelBatch("3121-hi",[
function(){
const cutting_mat_hi = (() => {
  // カッティングマット　12fps・48コマ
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
  const MAT = ramp(["#031c12", "#073a26", "#0e5c3c", "#1c8454", "#3cb878", "#86e8b4"], 16);
  const GRID = ramp(["#7fbfa0", "#c6ecd8", "#f4fff8"], 8);
  const SID = ramp(["#021410", "#05281a", "#0a4430", "#14684a"], 8);
  const side = mk(), face = mk();
  const OX = 17, OY = 13.4, AX = 46, BX = -12.5, BY = 36.4;
  const uv = (lx, ly) => { const v = (ly - OY) / BY, u = (lx - OX - BX * v) / AX; return [u, v]; };
  const inMat = (lx, ly) => { const q = uv(lx, ly); return q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1; };
  // 厚みの面（下と右）
  area(side, 3, 12, 64, 53.4, (lx, ly, x, y) => {
    let hit = inMat(lx - 0.9, ly - 2.6) || inMat(lx - 0.5, ly - 1.4) || inMat(lx - 1.4, ly - 2.0);
    if (!hit || inMat(lx, ly)) return 0;
    GK = 0;
    const q = uv(lx - 0.9, ly - 2.6);
    return pick(SID, 0.4 + (ly - 48) * 0.02 - (q[0] > 0.97 ? 0.08 : 0) + (NZ[y * size + x] - 0.5) * 0.08, x, y, 0.06);
  });
  fin(side);
  // マットの表面（方眼と角度の目盛り）
  area(face, 3, 12, 64, 52, (lx, ly, x, y) => {
    const q = uv(lx, ly), u = q[0], v = q[1];
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const a = u * AX, b = v * BY, n = (NZ[y * size + x] - 0.5) * 0.08 + (HH[y * size + x] - 0.5) * 0.03;
    GK = 2;
    let val = 0.46 + n - 0.06 * v + 0.05 * (1 - u);
    // 自己修復面の細いきず
    const sc = vn(a * 0.9 + 2 * b, b * 0.12 + 5);
    if (sc > 0.82) val += 0.04;
    const bd = Math.min(a, AX - a, b, BY - b);
    if (bd < 1.6) {
      val = 0.62 + n + (a < 1.6 || b < 1.6 ? 0.1 : -0.04);
      if (bd < 0.5) val += 0.12;
      return pick(MAT, val, x, y, 0.06);
    }
    // 方眼：太い線（6ごと）と細い線（3ごと）
    const ma = Math.abs(((a - 1.6 + 3) % 6) - 3), mb = Math.abs(((b - 1.6 + 3) % 6) - 3);
    const ha = Math.abs(((a - 1.6 + 1.5) % 3) - 1.5), hb = Math.abs(((b - 1.6 + 1.5) % 3) - 1.5);
    const bigA = Math.abs(((a - 1.6 + 9) % 18) - 9) < 0.3, bigB = Math.abs(((b - 1.6 + 9) % 18) - 9) < 0.3;
    if (ma < 0.25 || mb < 0.25) { GK = 1; return pick(GRID, (bigA || bigB ? 1.0 : 0.72) + n, x, y, 0.03); }
    if ((ha < 0.15 || hb < 0.15) && b > 1.6) return pick(MAT, 0.8 + n, x, y, 0.05);
    // 左下の角度の扇（三十度刻みのうすい弧線）
    const dxm = a - 3, dym = BY - 3 - b, r = Math.hypot(dxm, dym);
    if (r > 9 && r < 9.4 && dxm > 0 && dym > 0) { GK = 1; return pick(GRID, 0.6, x, y, 0.03); }
    return pick(MAT, val, x, y, 0.07);
  });
  // 角のつや
  fin(face);

  function render(t) {
    const p = t / N, c = -20 + 140 * p;
    put0(side, 0, 0);
    put0(face, 0, 0, c, 11);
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
return cutting_mat_hi;
},
function(){
const paper_trimmer_hi = (() => {
  // 裁断機　12fps・48コマ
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
  const SIL = ramp(["#1e2638", "#46546c", "#8090a8", "#c4d0e2", "#fbfdff"], 16);
  const BASE = ramp(["#262c3a", "#4a5468", "#7c889e", "#b4becf"], 10);
  const PLT = ramp(["#98a4b8", "#c8d2e0", "#e8eef6", "#f8fbff", "#ffffff"], 12);
  const RED = ramp(["#3a0612", "#7a1020", "#b81c2c", "#e04050", "#ff8a86"], 14);
  const base = mk(), arm = mk(), plat = mk();
  const TRAP = [[11, 35.4], [51, 35.4], [56.4, 48], [5.6, 48]];
  const inPlat = (lx, ly) => pip(TRAP, lx, ly);
  // 台座
  bev(base, 5, 47.4, 57, 56, 2.2, 1.6, (nx, ny, nz, lx, ly, x, y) => {
    GK = 0;
    return pick(BASE, lt(nx, ny, nz) * 0.9 + 0.1 + (ly > 54.2 ? -0.12 : 0) + (NZ[y * size + x] - 0.5) * 0.05, x, y, 0.07);
  });
  for (const fx of [9, 53]) ell(base, fx, 52, 1.2, 1.0, (nx, ny, nz, lx, ly, x, y) => pick(SIL, lt(nx, ny, nz), x, y, 0.04));
  fin(base);
  // 方眼の入った白い台
  area(plat, 5, 35, 57, 48.4, (lx, ly, x, y) => {
    if (!inPlat(lx, ly)) return 0;
    GK = 0;
    const f = (ly - 35.4) / 12.6;
    let v = 0.9 - 0.1 * f - (lx - 5) * 0.001 + (NZ[y * size + x] - 0.5) * 0.04;
    if (ly < 36.4) v -= 0.14;
    if (ly > 47.2) v -= 0.18;
    const xl = 11 - 5.4 * f, xr = 51 + 5.4 * f;
    if (lx < xl + 1.0 || lx > xr - 1.0) v -= 0.08;
    // 方眼：遠近のついた縦線と横線
    for (const fy of [0.32, 0.65]) if (Math.abs(f - fy) < 0.034) return pick(PLT, 0.34, x, y, 0.03);
    for (let k = 0; k < 7; k++) {
      const frac = k / 6, xt = 14 + 34 * frac, xb = 9.4 + 43.6 * frac, xx = xt + (xb - xt) * f;
      if (Math.abs(lx - xx) < 0.3) return pick(PLT, 0.34, x, y, 0.03);
    }
    return pick(PLT, v, x, y, 0.06);
  });
  fin(plat);
  // 銀のアーム（刃）と赤い握り
  bev(arm, 14, 29.6, 59, 35.4, 1.2, 1.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 1;
    return pick(SIL, lt(nx, ny, nz) * 0.9 + 0.1 + (ly < 31 ? 0.18 : 0) + (NZ[y * size + x] - 0.5) * 0.03, x, y, 0.05);
  });
  rect(arm, 15, 35.4, 58, 37.2, (lx, ly, x, y) => { GK = 1; return pick(SIL, ly < 36.2 ? 1.0 : 0.3, x, y, 0.03); });
  bev(arm, 49.6, 25.6, 60.4, 38.4, 3.4, 2.6, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.95 + 0.06 + (NZ[y * size + x] - 0.5) * 0.04;
    if (lx > 51 && lx < 52.4 && ly > 28 && ly < 36) v += 0.22;
    return pick(RED, v, x, y, 0.07);
  });
  ell(arm, 14.4, 33, 3.8, 3.8, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 1.0 + 0.04, x, y, 0.04); });
  ell(arm, 14.4, 33, 1.2, 1.2, (nx, ny, nz) => SIL[2]);
  fin(arm);

  function render(t) {
    const p = t / N, up = env(p, 0.08, 0.26, 0.38, 0.55), ov = p > 0.55 && p < 0.7 ? -0.03 * Math.sin(Math.PI * (p - 0.55) / 0.15) : 0;
    const a = -0.32 + 0.32 * up + ov;
    put0(base, 0, 0);
    put0(plat, 0, 0);
    blit(arm, a, 14.4, 33, 0, 0, p > 0.62 && p < 0.97 ? 30 + 110 * (p - 0.62) / 0.35 : undefined, 7);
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
return paper_trimmer_hi;
},
function(){
const correction_fluid_hi = (() => {
  // 修正液　12fps・48コマ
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
  const PLS = ramp(["#6c7894", "#a4b0c8", "#d2dbea", "#f0f4fa", "#ffffff"], 14);
  const BLU = ramp(["#0a1a58", "#16389a", "#2a62d8", "#5c96f2", "#b4d4ff"], 14);
  const WHT = ramp(["#aeb8cc", "#dce3ef", "#f8fafd", "#ffffff"], 8);
  const A = -Math.PI / 2 + 0.18, OX = 30, OY = 60.4, sn = Math.sin(0.18), cs = Math.cos(0.18);
  const body = mk(), cp = mk(), app = mk();
  // 本体：丸い肩と首をもつ白い樹脂ボトル（青い帯）
  axial(body, OX, OY, A, 0, 31, 12, u => {
    if (u < 4.6) return 11.2 - (4.6 - Math.sqrt(Math.max(0, 4.6 * 4.6 - (4.6 - u) * (4.6 - u))));
    if (u < 22) return 11.2;
    if (u < 26.6) return 7.4 + 3.8 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 22) / 4.6, 2)));
    if (u < 31) return 7.4;
    return 0;
  }, (nx, ny, nz, u, o, s, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.9 + 0.14 + (NZ[y * size + x] - 0.5) * 0.04;
    if (u < 1.4) v -= 0.14;
    if (s > -0.62 && s < -0.46 && u > 3 && u < 21) v += 0.14;
    if (u > 10 && u < 17.6) {
      GK = 0;
      const e = u < 10.8 || u > 16.8;
      return pick(BLU, lt(nx, ny, nz) * 0.9 + 0.06 + (e ? -0.18 : 0) + (s > -0.62 && s < -0.46 ? 0.14 : 0), x, y, 0.06);
    }
    return pick(PLS, v, x, y, 0.07);
  });
  // ねじ込み式の首の溝
  axial(body, OX, OY, A, 26.6, 31, 8, u => 7.4, (nx, ny, nz, u, o, s, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.85 + 0.12;
    if (((u * 1.6) | 0) % 2) v -= 0.14;
    return pick(PLS, v, x, y, 0.06);
  });
  fin(body);
  // 青い三角のキャップ
  axial(cp, OX, OY, A, 29.4, 48, 9, u => {
    if (u < 31.4) return 8.4;
    return 8.2 * Math.max(0, 1 - Math.pow((u - 31.4) / 16.6, 1.35)) + 0.15;
  }, (nx, ny, nz, u, o, s, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.95 + 0.06 + (NZ[y * size + x] - 0.5) * 0.04;
    if (u < 31.4) v -= 0.16;
    if (s > -0.62 && s < -0.42 && u > 32) v += 0.2;
    if (u > 31.4 && ((u * 1.0) | 0) % 6 === 3 && false) v -= 0.1;
    return pick(BLU, v, x, y, 0.07);
  });
  fin(cp);
  // 塗り先
  axial(app, OX, OY, A, 30, 41, 2, u => 1.6, (nx, ny, nz, u, o, s, lx, ly, x, y) => { GK = 0; return pick(WHT, lt(nx, ny, nz) * 0.9 + 0.12, x, y, 0.05); });
  fin(app);

  function render(t) {
    const p = t / N, e = env(p, 0.12, 0.3, 0.6, 0.78), up = 11 * e;
    put0(body, 0, 0, p > 0.8 && p < 0.99 ? 20 + 110 * (p - 0.8) / 0.19 : undefined, 6);
    if (e > 0.15) {
      put0(app, 0, 0);
      // 白い一滴
      const tip = [OX + 41.4 * Math.cos(A), OY + 41.4 * Math.sin(A)];
      const dr = mk();
      ell(dr, tip[0], tip[1], 2.5, 2.9 + e * 0.4, (nx, ny, nz, lx, ly, x, y) => { GK = 0; return pick(WHT, lt(nx, ny, nz) * 0.95 + 0.1 + (nx < -0.3 && ny < -0.3 ? 0.2 : 0), x, y, 0.04); });
      fin(dr);
      put0(dr, 0, 0);
    }
    put0(cp, Math.round(up * sn * Z), -Math.round(up * cs * Z));
    if (e > 0.6) { const q = [OX + 41.4 * Math.cos(A), OY + 41.4 * Math.sin(A)]; spark(q[0] * Z + 5, q[1] * Z - 6, 4, hex("#cfe0ff"), WHITE); }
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
return correction_fluid_hi;
},
function(){
const kneaded_eraser_hi = (() => {
  // 練り消しゴム　12fps・48コマ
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
  const GRY = ramp(["#3c424e", "#656b78", "#8c929e", "#b2b8c4", "#d6dae2", "#f2f4f8"], 16);
  const DM = [[-.55, -.35], [.3, .45], [.1, -.55], [-.25, .5], [.65, -.15], [-.7, .25], [.45, -.5], [-.05, .05]];
  const L = mk();
  function render(t) {
    const p = t / N, s = env(p, 0.1, 0.35, 0.55, 0.8);
    const hw = 19.5 + 8 * s, cx = 34, cy = 35.6;
    const hhf = u => 16 - s * 7.5 * (1 - u * u) + s * 1.5 * u * u;
    clr(L);
    area(L, cx - hw - 1, 14, cx + hw + 1, 58, (lx, ly, x, y) => {
      const u = (lx - cx) / hw;
      if (u <= -1 || u >= 1) return 0;
      const hh = hhf(u), v = (ly - cy) / hh, u2 = u * u, v2 = v * v, d = u2 * u2 + v2 * v2;
      if (d >= 1) return 0;
      const h = Math.sqrt(1 - d), zm = 9;
      // 盛り上がりの傾きから法線を作る
      const gx = zm * 2 * u2 * u / h / hw, gy = zm * 2 * v2 * v / h / hh;
      const il = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = gx * il, ny = gy * il, nz = il;
      GK = 2;
      let val = lt(nx, ny, nz) * 0.82 + 0.04 + (NZ[y * size + x] - 0.5) * 0.1 + (HH[y * size + x] - 0.5) * 0.04;
      const pore = vn(lx * 3.6, ly * 3.6);
      if (pore < 0.22) val -= 0.1;
      else if (pore > 0.84) val += 0.05;
      // 指でこねた小さなくぼみ
      for (const q of DM) {
        const qx = cx + q[0] * hw;
        if (lx < qx - 2.4 || lx > qx + 2.4) continue;
        const qy = cy + q[1] * hhf(q[0]), dd = Math.hypot(lx - qx, (ly - qy) * 1.2);
        if (dd < 1.5) val += dd < 0.9 ? -0.16 : 0.0;
        else if (dd < 2.2 && lx + ly > qx + qy) val += 0.1;
      }
      if (s > 0.3) { const st = Math.abs(((lx - cx) * 0.9 + 40) % 3.2 - 1.6); if (st < 0.25 && Math.abs(u) < 0.5 * s + 0.1) val -= 0.07 * s; }
      return pick(GRY, val, x, y, 0.07);
    });
    fin(L);
    put0(L, 0, 0, p > 0.82 && p < 0.99 ? 20 + 110 * (p - 0.82) / 0.17 : undefined, 6);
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
return kneaded_eraser_hi;
},
function(){
const crank_sharpener_hi = (() => {
  // 卓上鉛筆削り　12fps・48コマ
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
  const RED = ramp(["#3a0612", "#7a1020", "#b81c2c", "#e04050", "#ff8a86"], 16);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const CLR = ramp(["#5c8ab0", "#9ac4e0", "#d0e8f6", "#f4fbff"], 10);
  const HOL = ramp(["#04060c", "#0e1424", "#202c48", "#384a72"], 8);
  const WOOD = ramp(["#8a5a30", "#c8975c", "#ecc890", "#fdeec8"], 8);
  const CRM = hex("#f6ecc8");
  const tray = mk(), body = mk(), hubL = mk(), arm = mk();
  // 削りかす受け（透明）と木くず
  bev(tray, 10, 40, 52, 56, 2, 1.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = 0.62 + 0.2 * lt(nx, ny, nz) + (NZ[y * size + x] - 0.5) * 0.05;
    if (ly < 41.6) v += 0.18;
    if (lx > 11 && lx < 13 && ly > 43 && ly < 53) v += 0.2;
    if (ly > 54.2) v -= 0.14;
    return pick(CLR, v, x, y, 0.06);
  });
  for (const q of [[17, 51.6, 3.6], [27, 52.4, 3], [36, 50.8, 3.6], [30, 48.6, 3], [45, 52, 3.2], [22, 47.6, 2.8], [40, 47.4, 2.6]]) {
    ell(tray, q[0], q[1], q[2], 1.5, (nx, ny, nz, lx, ly, x, y) => {
      const sp = Math.sin(Math.atan2(ny, nx) * 0 + nx * 5);
      return pick(WOOD, 0.62 - 0.4 * ny + (Math.abs(ny + 0.1) < 0.2 ? 0.0 : 0.0) + (sp > 0.6 ? 0.1 : 0) + (NZ[Math.floor(ly * Z) * size + Math.floor(lx * Z)] - 0.5) * 0.1, x, y, 0.06);
    });
  }
  fin(tray);
  // 赤い箱型の本体
  bev(body, 6, 10, 56, 41.4, 5, 2.8, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.92 + 0.12 + (NZ[y * size + x] - 0.5) * 0.05 + (HH[y * size + x] - 0.5) * 0.02;
    if (ly > 36 && ly < 36.9) v += 0.2;
    else if (ly >= 36.9 && ly < 38) v -= 0.12;
    // 横のクリーム色のライン（レトロな装飾）
    if (ly > 14.2 && ly < 15.0 && lx > 12 && lx < 50) return pick(RED, 0.95, x, y, 0.03);
    if (ly > 31.0 && ly < 31.8 && lx > 10 && lx < 52 && (lx < 30 || lx > 36)) return pick(RED, 0.2, x, y, 0.03);
    return pick(RED, v, x, y, 0.07);
  });
  for (const q of [[10.4, 14.4], [52, 14.4], [10.4, 37], [52, 37]]) {
    ell(body, q[0], q[1], 1.4, 1.4, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 1.0 + 0.06, x, y, 0.04); });
  }
  // 鉛筆の差し込み穴
  ell(body, 21, 26, 10.4, 10.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 1;
    return pick(SIL, lt(-nx, -ny, nz) * 0.9 + 0.1 + (Math.hypot(nx, ny) > 0.9 ? -0.1 : 0), x, y, 0.05);
  });
  ell(body, 21, 26, 7.4, 7.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 0;
    const r = Math.hypot(nx, ny);
    return pick(HOL, 0.3 + 0.45 * (1 - r) * (0.5 - 0.5 * (nx + ny) * 0.5) + (r > 0.86 ? 0.15 : 0) + (nx < -0.3 && ny < -0.3 ? 0.08 : 0), x, y, 0.05);
  });
  ell(body, 22.4, 27.4, 4.2, 4.2, (nx, ny, nz, lx, ly, x, y) => pick(HOL, 0.04 + 0.1 * (1 - Math.hypot(nx, ny)), x, y, 0.04));
  // クランクの付け根
  ell(body, 44, 26, 5.0, 5.0, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 1.0 + 0.04, x, y, 0.04); });
  ell(body, 44, 26, 1.3, 1.3, () => SIL[1]);
  fin(body);

  function render(t) {
    const p = t / N, th = p * Math.PI * 2, jy = Math.round(0.8 * Math.sin(th * 2) * Z * 0.5);
    put0(tray, 0, jy);
    put0(body, 0, jy, p > 0.1 && p < 0.55 ? 20 + 130 * (p - 0.1) / 0.45 : undefined, 6);
    // 回るハンドル
    clr(arm);
    const kx = 44 + 11 * Math.cos(th), ky = 26 + 11 * Math.sin(th);
    cap(arm, 44, 26, kx, ky, 1.9, 1.9, (nx, ny, nz, tt, s, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.05); });
    ell(arm, 44, 26, 2.2, 2.2, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) + 0.1, x, y, 0.04); });
    ell(arm, kx, ky, 3.7, 3.7, (nx, ny, nz, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 1.0 + 0.04 + (nx < -0.3 && ny < -0.3 ? 0.18 : 0), x, y, 0.04); });
    fin(arm);
    put0(arm, 0, jy);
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
return crank_sharpener_hi;
},
function(){
const wooden_clipboard_hi = (() => {
  // 木製バインダー　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; fb[i] = c; gf[i] = GK; }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const shadow = hex("#5a2e12"), dark = hex("#2a1810");
  function drawBase() {
    // 木製ボード（縦木目）
    rr(15, 13, 52, 61, 2, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 15, 13, 53, 62, 2.4);
      let v = 0.56 + 0.2 * b + (grain(ly, lx, 0.12, 0.2) - 0.5) * 0.4;
      if (vn(lx * 0.9 + 4, ly * 0.2) > 0.78) v -= 0.07;
      if (d > -0.55) v = 0.18 + 0.22 * Math.max(0, b);
      return pick(wood, v, x, y, 0.07);
    });
    // 紙の影
    rect(21, 55, 29, 3, (lx, ly, x, y) => pick(wood, 0.2 + 0.1 * (ly - 55) / 3 + 0.04 * h2(x, y), x, y, 0.04));
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N, a = Math.max(0, Math.sin(ph));
    const lift = a * 3, fl = a * 2;
    // 白い紙
    poly([[20, 16 - lift], [47, 16 - lift], [47 + fl, 56], [20, 56]], (lx, ly, x, y) => {
      let v = 0.84 + fibre(lx, ly) + 0.05 * (1 - (ly - 16) / 40) * (a + 0.4);
      if (lx < 22.2) v += 0.05;
      if (lx > 44.2) v -= 0.1 * (lx - 44.2) / 3 + 0.03;
      if (ly > 52.5) v -= 0.07 * (ly - 52.5) / 3.5;
      if (ly < 17.2 - lift) v += 0.08;
      return pick(paper, v, x, y, 0.04);
    });
    // クリップ土台
    rr(23, 12, 44, 21, 2, (lx, ly, x, y) => {
      const b = bev(lx, ly, 23, 12, 45, 22, 1.4);
      if (ly > 19.6) return pick(steel, 0.25 + 0.1 * h2(x, y), x, y, 0.04);
      if (lx > 39.5 && lx < 41.5 && ly > 14) { GK = 2; return pick(steel, 0.5, x, y, 0.06); }
      GK = 1;
      return metal(lx, ly, x, y, 12, 21, b);
    });
    // 開閉するレバー
    xf(-a * 0.36, 34, 14, 0, -a);
    rr(27, 4, 41, 14, 3, (lx, ly, x, y) => {
      const b = bev(lx, ly, 27, 4, 42, 15, 1.6);
      GK = 1;
      return metal(lx, ly, x, y, 4, 14, b);
    });
    rr(30, 6, 38, 9, 1, (lx, ly, x, y) => ly > 8 ? pick(steel, 0.18, x, y, 0.04) : pick(steel, 0.05, x, y, 0.04));
    rect(28, 11, 14, 1, (lx, ly, x, y) => pick(steel, 0.78 + 0.1 * h2(x, y), x, y, 0.04));
    xf(0, 0, 0, 0, 0);
    // ピン
    ell(34, 17, 2.6, 2.6, (nx, ny, nz, lx, ly, x, y) => { GK = 2; return pick(steel, 0.15 + 0.75 * lt(nx, ny, nz), x, y, 0.06); });
    band(30 + a * 40 - 10, 5, 0.6);
    if (a > 0.55) spark(25, 8, 3, hex("#bfd6ff"));
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return wooden_clipboard_hi;
},
function(){
const staple_remover_hi = (() => {
  // ホチキス針外し　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; fb[i] = c; gf[i] = GK; }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const blk = ramp(["#07060b", "#1d1a26", "#34303f", "#55506a", "#8e89a6"], 14);
  function drawBase() {}
  function claw(pts, xa, xb) {
    poly(pts, (lx, ly, x, y) => {
      GK = 1;
      const tip = Math.abs(ly - pts[0][1]) > 5 ? 0.12 : 0;
      return pick(steel, 0.88 - 0.55 * (lx - xa) / (xb - xa) + tip + (vn(lx * 3, ly * 0.4) - 0.5) * 0.1, x, y, 0.06);
    });
  }
  function jaw(sign, ang) {
    const y0 = sign < 0 ? 26 : 35, y1 = y0 + 7;
    xf(sign * ang, 31, 34, 0, 0);
    rr(26, y0, 59, y1, 1, (lx, ly, x, y) => {
      const b = bev(lx, ly, 26, y0, 60, y1 + 1, 1.5);
      GK = 1;
      return metal(lx, ly, x, y, y0, y1 + 1, b + (sign < 0 ? -0.1 : 0.1));
    });
    rect(27, y0 + 1, 31, 1, (lx, ly, x, y) => pick(steel, 0.97, x, y, 0.02));
    if (sign < 0) {
      claw([[46, y1 + 1], [52, y1 + 1], [49, y1 + 9]], 46, 52);
      claw([[55, y1 + 1], [61, y1 + 1], [58, y1 + 9]], 55, 61);
    } else {
      claw([[50, y0], [56, y0], [53, y0 - 8]], 50, 56);
      claw([[58, y0], [63, y0], [60.5, y0 - 8]], 58, 63);
    }
    xf(0, 0, 0, 0, 0);
  }
  function drawAnim(f) {
    const u = f / N;
    let o;
    if (u < 0.35) o = 1;
    else if (u < 0.47) o = 1 - ease((u - 0.35) / 0.12);
    else if (u < 0.58) o = 0;
    else o = ease((u - 0.58) / 0.3);
    const ang = 0.05 + o * 0.2;
    jaw(1, ang); jaw(-1, ang);
    // 黒い丸い指当て
    ell(19, 34, 12, 16, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.78 + 0.04 + (vn(lx * 1.6, ly * 1.6) - 0.5) * 0.07;
      if (h2(x >> 1, y >> 1) > 0.94) v -= 0.07;
      return pick(blk, v, x, y, 0.07);
    });
    ell(15, 27, 3, 5, (nx, ny, nz, lx, ly, x, y) => pick(blk, 0.7 + 0.3 * lt(nx, ny, nz), x, y, 0.05));
    rect(12, 24, 2, 3, hex("#f2f0ff"));
    rect(13, 27, 1, 2, hex("#b9b4d6"));
    // 持ち手の溝
    seg(10, 40, 13, 46, 0.5, 0.5, () => hex("#0a0810"));
    seg(12, 38, 16, 45, 0.5, 0.5, () => hex("#0a0810"));
    // ピボットのネジ
    ell(31, 34, 3, 3, (nx, ny, nz, lx, ly, x, y) => { GK = 2; return pick(steel, 0.2 + 0.75 * lt(nx, ny, nz), x, y, 0.06); });
    rect(29.6, 34.2, 3.4, 0.7, hex("#2a3048"));
    band(f / N * 110 - 5, 3, 0.55);
    if (o < 0.08) spark(61, 34, 5, hex("#bfd6ff"));
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return staple_remover_hi;
},
function(){
const mini_whiteboard_hi = (() => {
  // 卓上ホワイトボード　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; fb[i] = c; gf[i] = GK; }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const wb = ramp(["#8a96b2", "#bdc7da", "#e4eaf5", "#f6f9ff", "#ffffff"], 14);
  const blue = ramp(["#10256a", "#1d3f8a", "#2f6bd0", "#5a9cf0", "#b8dcff"], 12);
  function pen(x0, x1, y, cols) {
    seg(x0, y, x1, y, 1.9, 1.9, (nx, ny, nz, t, s, lx, ly, xx, yy) => {
      const v = lt(nx, ny, nz) * 0.85 + 0.05 + (t < 0.14 || (t > 0.86 && t < 0.9) ? -0.05 : 0);
      return pick(cols, v, xx, yy, 0.06);
    });
  }
  const penR = ramp(["#5a0f1c", "#b3223a", "#ff6a62", "#ffd0c0"], 10);
  const penK = ramp(["#07060b", "#1d1a26", "#55506a", "#9a96b4"], 10);
  function drawBase() {
    // 受け皿
    rr(8, 49, 60, 57, 2, (lx, ly, x, y) => metal(lx, ly, x, y, 49, 58, bev(lx, ly, 8, 49, 61, 58, 1.6)));
    // 銀の枠
    rr(8, 11, 60, 51, 3, (lx, ly, x, y, d) => {
      const b = bev(lx, ly, 8, 11, 61, 52, 3);
      if (lx > 11 && lx < 58 && ly > 14 && ly < 48.5) return 0;
      GK = 1;
      return metal(lx, ly, x, y, 11, 52, b);
    });
    rr(11, 14, 56, 47, 1, (lx, ly, x, y) => pick(steel, 0.2 + 0.1 * (ly - 14) / 34, x, y, 0.04));
    // ボード面
    rr(12, 15, 56, 47, 1, (lx, ly, x, y) => {
      GK = 1;
      let v = 0.8 - 0.3 * ((lx - 12) / 45 * 0.4 + (ly - 15) / 33 * 0.6) + 0.12 * (1 - (ly - 15) / 33);
      v += (vn(lx * 0.9, ly * 2.4) - 0.5) * 0.05;
      if (ly < 16.4) v = 1;
      if (ly > 45.5) v -= 0.1;
      return pick(wb, v, x, y, 0.05);
    });
    // 受け皿の上のペン（赤・黒）
    pen(14, 31, 53.6, penR);
    rect(31, 51.6, 3, 4, (lx, ly, x, y) => pick(steel, 0.85 - 0.45 * (ly - 51.6) / 4, x, y, 0.05));
    pen(37, 54, 53.6, penK);
    rect(34, 51.6, 3, 4, (lx, ly, x, y) => pick(steel, 0.85 - 0.45 * (ly - 51.6) / 4, x, y, 0.05));
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    const t = f / N * 100 + 12;
    band(14, 2, 0.3);
    band(t, 4, 0.85);
    band(t + 8, 1.5, 0.7);
    // 青い丸磁石
    const mx = 50 + 1.6 * Math.sin(ph), my = 22 + 1.2 * Math.sin(ph + 1.2);
    ell(mx + 0.4, my + 1.3, 4.1, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(wb, 0.15 + 0.1 * nz, x, y, 0.04));
    ell(mx, my, 4, 3.5, (nx, ny, nz, lx, ly, x, y) => pick(blue, 0.12 + 0.8 * lt(nx, ny, nz) * (0.6 + 0.4 * nz), x, y, 0.06));
    ell(mx - 1.2, my - 1.2, 1.1, 0.8, () => hex("#ffffff"));
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return mini_whiteboard_hi;
},
function(){
const origami_paper_hi = (() => {
  // 折り紙セット　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; fb[i] = c; gf[i] = GK; }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const RP = [
    ramp(["#6a1840", "#c4437a", "#ee6fa0", "#ffb0cc", "#ffe0ea"], 12),
    ramp(["#10286a", "#2f6bd0", "#5a9cf0", "#a5d2ff", "#dcedff"], 12),
    ramp(["#0f4a2e", "#2f9a5c", "#58c77a", "#aef0a2", "#dcfad2"], 12),
    ramp(["#8a5a0c", "#e0a020", "#ffd95a", "#fff1a0", "#fffbd6"], 12),
    ramp(["#4a0c18", "#b3223a", "#e84048", "#ff8070", "#ffc4b4"], 12)
  ];
  function drawBase() {}
  function sheet(i, ph) {
    const ang = [-0.35, -0.175, 0, 0.175, 0.35][i] + 0.03 * Math.sin(ph + i * 0.9);
    xf(ang, 34, 58, 0, 0);
    const R = RP[i], top = i === 4;
    const c = top ? 4 + 2 * Math.sin(ph) : 0;
    const pts = top ? [[21, 16], [47 - c, 16], [47, 16 + c], [47, 43.5], [21, 43.5]] : [[21, 16], [47, 16], [47, 43.5], [21, 43.5]];
    poly(pts, (lx, ly, x, y) => {
      const b = bev(lx, ly, 21, 16, 47, 43.5, 1.3);
      const t = ((lx - 21) * 0.5 + (ly - 16) * 0.9) / 37;
      let v = 0.66 - 0.28 * t + 0.16 * b + fibre(lx, ly) * 1.8;
      if (Math.abs((lx - 21) - (ly - 16)) < 0.5 && lx < 29) v += 0.16;
      if (Math.abs((lx - 21) - (ly - 16) - 1) < 0.5 && lx < 29) v -= 0.1;
      return pick(R, v, x, y, 0.05);
    });
    if (top) {
      // 反り返った角（裏は白）
      poly([[47 - c, 16], [47, 16 + c], [47 - c, 16 + c]], (lx, ly, x, y) => {
        const e = (lx - (47 - c)) + (16 + c - ly);
        return pick(paper, e < 0.9 * c ? 0.62 : 0.9 + fibre(lx, ly), x, y, 0.05);
      });
      seg(47 - c, 16 + c, 47, 16 + c, 0.35, 0.35, () => RP[4][2]);
    }
    xf(0, 0, 0, 0, 0);
  }
  function drawAnim(f) {
    const ph = f * Math.PI * 2 / N;
    for (let i = 0; i < 5; i++) sheet(i, ph);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return origami_paper_hi;
},
function(){
const pastel_box_hi = (() => {
  // パステルセット　12fps・48コマ
  const size = 164, Z = size / 68;
  let N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size), gf = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size), bG = new Uint8Array(size * size);
  const post = [], bands = [];
  let GK = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  const WHITE = hex("#fffdf2");

  // 回転・平行移動（設計座標 0〜68）
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  // 設計座標の範囲を画素ごとに塗る。fn(lx, ly, x, y) が色を返す（0なら塗らない）。GK=1/2で光沢の印
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor(a * Z) - 1), xb = Math.min(size - 1, Math.ceil(e * Z) + 1);
    const ya = Math.max(0, Math.floor(b * Z) - 1), yb = Math.min(size - 1, Math.ceil(f * Z) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - OX - TX, dy = (y + 0.5) / Z - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        GK = 0;
        const c = fn(lx, ly, x, y);
        if (c) { const i = y * size + x; fb[i] = c; gf[i] = GK; }
      }
    }
  }
  function rect(x, y, w, h, fn) { shape(x, y, x + w, y + h, typeof fn === "function" ? fn : () => fn); }
  // 角丸四角の符号つき距離（内側がマイナス）
  function sdr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // 角丸四角（端の座標を含む）。fn(lx, ly, x, y, d) d=縁からの距離（内側マイナス）
  function rr(x0, y0, x1, y1, r, fn) {
    x1 += 1; y1 += 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const d = sdr(lx, ly, x0, y0, x1, y1, r);
      return d > 0 ? 0 : fn(lx, ly, x, y, d);
    });
  }
  // 縁の面取り：左上が明るく(+)、右下が暗い(-)
  function bev(lx, ly, x0, y0, x1, y1, w) {
    const hi = 1 - Math.min(lx - x0, ly - y0) / w, sh = 1 - Math.min(x1 - lx, y1 - ly) / w;
    return Math.max(0, hi) - Math.max(0, sh);
  }
  function ell(cx, cy, rx, ry, fn) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  // 太さが変わる棒。fn(nx, ny, nz, t, s, lx, ly, x, y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function poly(p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    shape(a, b, e + 0.001, f + 0.001, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 光の帯（斜め）。光沢の印がついた画素にだけ載る。t=位置、w=幅、k=強さ
  function band(t, w, k) { bands.push([t, w, k === undefined ? 0.7 : k]); }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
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
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, g = gf[i];
          if (!g || !fb[i]) continue;
          const d = Math.abs((x + y) / Z - b[0]);
          if (d < b[1]) fb[i] = mix(fb[i], WHITE, b[2] * (g === 1 ? 1 : 0.5) * (d < b[1] * 0.5 ? 1 : 0.6));
        }
      }
    }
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
  // 共通の色の並び（暗→明）
  const wood = ramp(["#2e1608", "#5a2e12", "#8c5424", "#b87a3c", "#d9a05a", "#f0c585", "#ffe3b0"], 16);
  const steel = ramp(["#1c2030", "#4b5470", "#7a86a3", "#a9b4cb", "#d2dae8", "#f4f7fc", "#ffffff"], 16);
  const paper = ramp(["#a79e8a", "#c9c1b0", "#e6e0d0", "#f7f3e8", "#fffdf6", "#ffffff"], 12);
  // 木目（0〜1）
  function grain(lx, ly, sx, sy) {
    return 0.3 * fbm(lx * sx, ly * sy * 2) + 0.7 * (0.5 + 0.5 * Math.sin(ly * sy * 7 + fbm(lx * sx * 0.5, ly * sy * 1.5) * 4));
  }
  // 紙の繊維ざらつき（-0.5〜0.5ほど）
  function fibre(lx, ly) { return (h2(lx * Z | 0, ly * Z | 0) - 0.5) * 0.04 + (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.05; }
  // 金属（横ブラシ目）。y0〜y1で上が明るく下が暗い。b=面取り
  function metal(lx, ly, x, y, y0, y1, b) {
    const t = cl((ly - y0) / (y1 - y0), 0, 1);
    return pick(steel, 0.9 - 0.5 * t + 0.16 * (b || 0) + (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.14, x, y, 0.06);
  }

  const ST = [
    ["#b3223a", "#de3a45", "#ff6a62"], ["#c25a14", "#ee8a2a", "#ffb35a"], ["#b8801a", "#f0b429", "#ffd95a"], ["#d9b020", "#ffd95a", "#fff1a0"],
    ["#6fae2a", "#a6dc4a", "#d6f58a"], ["#1f6b45", "#2f9a5c", "#58c77a"], ["#1d6e6a", "#2f9e96", "#6fd2c6"], ["#2a8ec8", "#4fb8e8", "#9ee0ff"],
    ["#1d3f8a", "#2f6bd0", "#5a9cf0"], ["#5a3a9a", "#8a62d0", "#b898f0"], ["#8a2a9a", "#b455c8", "#e08ae8"], ["#c4437a", "#ee6fa0", "#ffa6c6"]
  ].map(a => ramp(["#1a1020"].concat(a, ["#ffffff"]), 12));
  function drawBase() {
    // 明るい木の箱
    rr(8, 18, 60, 56, 3, (lx, ly, x, y) => {
      const b = bev(lx, ly, 8, 18, 61, 57, 2.2);
      return pick(wood, 0.62 + 0.17 * b + (grain(lx, ly, 0.1, 0.45) - 0.5) * 0.3, x, y, 0.07);
    });
    // 内側の影
    rect(11, 22, 47, 26, (lx, ly, x, y) => pick(wood, 0.07 + 0.2 * Math.max(0, (ly - 22) / 26) + 0.04 * h2(x, y), x, y, 0.05));
    rect(11, 22, 47, 3, (lx, ly, x, y) => pick(wood, 0.02 + 0.03 * h2(x, y), x, y, 0.03));
    // パステル12本
    for (let i = 0; i < 12; i++) {
      const x0 = 12 + i * 4, R = ST[i];
      rr(x0, 26, x0 + 2, 50, 1, (lx, ly, x, y) => {
        const s = (lx - (x0 + 1.5)) / 1.5;
        let v = 0.62 - 0.36 * s + (h2(x, y >> 1) - 0.5) * 0.12 + (vn(lx * 3, ly * 0.6) - 0.5) * 0.12;
        if (ly < 27.2) v += 0.15;
        GK = 2;
        return pick(R, v, x, y, 0.08);
      });
    }
    // 手前のふち
    rect(8, 46, 53, 10, (lx, ly, x, y) => {
      const v = ly < 47.2 ? 0.92 : ly > 53.3 ? 0.4 : 0.66 - 0.07 * (ly - 47) / 6;
      return pick(wood, v + (grain(lx, ly, 0.1, 0.45) - 0.5) * 0.22, x, y, 0.07);
    });
    rect(9, 47.2, 51, 0.9, (lx, ly, x, y) => pick(wood, 0.5, x, y, 0.03));
    rect(10, 49, 2, 3, (lx, ly, x, y) => pick(wood, 0.35, x, y, 0.03));
    rect(56, 49, 2, 3, (lx, ly, x, y) => pick(wood, 0.35, x, y, 0.03));
    // 前のふちの下に隠れる部分は光沢の対象外
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (y / Z >= 46 && y / Z < 56) gf[y * size + x] = 0;
  }
  function drawAnim(f) {
    const t = f / N * 105 + 22;
    band(t, 4.5, 0.75);
    band(t + 7, 1.4, 0.6);
  }

  drawBase();
  bBuf.set(fb); bG.set(gf);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.set(bBuf); gf.set(bG);
    bands.length = 0; post.length = 0;
    xf(0, 0, 0, 0, 0);
    drawAnim(t);
    xf(0, 0, 0, 0, 0);
    finish();
    return canvas;
  };
})();
return pastel_box_hi;
}
]);
