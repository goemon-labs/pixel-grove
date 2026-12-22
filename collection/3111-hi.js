window.pixelBatch("3111-hi",[
function(){
const clear_folder_hi = (() => {
  // クリアファイル　12fps・48コマ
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
  const FRO = ramp(["#5c8eb0", "#9cc8e0", "#cce6f4", "#eaf6fc", "#ffffff"], 12);
  const BAK = ramp(["#4a7a9c", "#86b2cc", "#b4d4e6", "#d8ecf6"], 10);
  const PAP = ramp(["#aab4c0", "#dce4ec", "#f6fafd", "#ffffff"], 10);
  const SPN = ramp(["#2c6a98", "#4a98c8", "#7cc4e8", "#bce8fa"], 10);
  const X0 = 13, X1 = 52, Y0 = 7, Y1 = 61;
  const inPaper = (lx, ly) => lx >= 20.5 && lx <= 46.5 && ly >= 12.5 && ly <= 56;
  const stripe = (lx, ly) => ((lx - ly + 80) % 17.5);
  const folder = mk();
  // 表面（淡い水色の半透明シート）の色。紙の上は白く透けて見える
  function front(lx, ly, x, y) {
    const n = (NZ[y * size + x] - 0.5) * 0.04, st = stripe(lx, ly);
    if (lx < 17.6) {
      let v = 0.25 + 0.45 * (lx - X0) / 4.6 + n;
      if (lx < X0 + 0.8) v += 0.18;
      if (lx > 16.4 && lx < 17.6) v -= 0.1;
      return pick(SPN, v + (st < 1.6 ? 0.07 : 0), x, y, 0.06);
    }
    if (lx < 19.2) return pick(FRO, 0.36 + (lx - 17.6) * 0.2, x, y, 0.05);
    if (inPaper(lx, ly)) {
      let v = 0.8 - (lx - 20.5) * 0.004 + n;
      if (lx > 44.2 || ly > 53.6) v -= 0.18;
      if (lx < 21.4 || ly < 13.4) v -= 0.06;
      if (st < 1.8) v += 0.12;
      return pick(PAP, v, x, y, 0.05);
    }
    let v = 0.62 + n - (ly - Y0) * 0.002;
    if (lx > X1 - 2.4 || ly > Y1 - 2.4) v += 0.2;
    if (lx > X1 - 1.1 || ly > Y1 - 1.1) v -= 0.14;
    if (ly < Y0 + 1.2) v += 0.12;
    if (st < 1.8) v += 0.2;
    else if (st < 2.6 || ((lx * 1.3 + ly) % 13 < 0.5)) v += 0.08;
    return pick(FRO, v, x, y, 0.06);
  }
  area(folder, X0, Y0, X1, Y1, (lx, ly, x, y) => (lx < X1 && ly < Y1 && lx >= X0 && ly >= Y0 ? front(lx, ly, x, y) : 0));
  fin(folder);

  function render(t) {
    const p = t / N, s = 11.5 * env(p, 0.1, 0.35, 0.55, 0.8);
    put0(folder, 0, 0);
    if (s < 0.5) return;
    // めくれた右上の角：折り目より外を取り除き、下の紙と裏面を見せる
    const xa = Math.floor((X1 - s - 0.5) * Z), xb = Math.ceil(X1 * Z), ya = Math.floor(Y0 * Z), yb = Math.ceil((Y0 + s + 0.5) * Z);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z, u = X1 - lx, v = ly - Y0;
        if (u < 0 || v < 0) continue;
        const i = y * size + x, d = u + v - s;
        if (d < 0) {
          // 折り目より外側：下の紙（なければ裏表紙）
          fb[i] = inPaper(lx, ly) ? pick(PAP, 0.86 - (d + s) * 0.0 - Math.max(0, 0.5 - (-d) / 5) * 0.35, x, y, 0.05) : pick(BAK, 0.6 - (ly - Y0) * 0.004 + Math.max(0, 0.4 - (-d) / 6) * -0.4 + (lx > X1 - 1.2 ? -0.2 : 0), x, y, 0.06);
          if (u < 0.3 || v < 0.3) fb[i] = 0;
        }
      }
    }
    // 折り返した裏側の三角形
    {
      const P3 = [[X1 - s, Y0], [X1, Y0 + s], [X1 - s, Y0 + s]];
      for (let y = Math.floor(Y0 * Z); y <= Math.ceil((Y0 + s) * Z); y++) {
        for (let x = Math.floor((X1 - s) * Z); x <= Math.ceil(X1 * Z); x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          if (!pip(P3, lx, ly)) continue;
          const u = X1 - lx, v = ly - Y0, d = u + v - s, i = y * size + x;
          const q = d / s;
          let c;
          if (d < 0.7) c = pick(FRO, 0.18, x, y, 0.04);
          else {
            let k = 0.7 - 0.45 * Math.max(0, 0.55 - q) / 0.55 + 0.25 * Math.min(1, q);
            if (u > s - 0.8 || v > s - 0.8) k -= 0.12;
            c = pick(FRO, k, x, y, 0.06);
          }
          fb[i] = c;
        }
      }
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
return clear_folder_hi;
},
function(){
const daily_planner_hi = (() => {
  // 手帳　12fps・48コマ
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
  const LEA = ramp(["#3c2010", "#6a3c1c", "#9a5e30", "#c88a50", "#ecc08a"], 16);
  const LDK = ramp(["#2a160a", "#4e2a14", "#7a4824", "#a8703c"], 10);
  const CRM = ramp(["#b8a878", "#d8cc9c", "#efe6c2", "#fbf5de", "#ffffff"], 12);
  const GLD = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8"], 12);
  const RIB = ramp(["#3c0612", "#8a1224", "#d02438", "#ff6a64"], 10);
  const THR = hex("#f2dcae"), THD = hex("#4a2610");
  const CX0 = Math.round(16 * Z), CW = Math.round(33 * Z), CY0 = Math.round(6 * Z), CH = Math.round(46 * Z);
  const cover = mk(), pages = mk();
  const coverIn = (lx, ly) => rr(lx, ly, 16, 6, 49, 52, 2.2) < 0;
  area(cover, 16, 6, 49, 52, (lx, ly, x, y) => {
    if (!coverIn(lx, ly)) return 0;
    GK = 0;
    const gr = vn(lx * 3.4, ly * 3.4), g2 = vn(lx * 7.1 + 5, ly * 7.1 + 2);
    let v = 0.62 + (gr - 0.5) * 0.22 + (g2 - 0.5) * 0.1 + (NZ[y * size + x] - 0.5) * 0.12;
    v += 0.1 - (lx - 16) / 33 * 0.18 - (ly - 6) / 46 * 0.1;
    if (gr < 0.3) v -= 0.1;
    // 背表紙：左の5に濃い革とふくらみ（三本の帯）
    if (lx < 21) {
      v -= 0.16;
      for (const by of [14, 26, 38]) {
        const d = ly - by;
        if (d > -1.1 && d < 0) v += 0.28;
        else if (d >= 0 && d < 1.2) v -= 0.3;
      }
      if (lx < 17.0) v += 0.14;
      if (lx > 20) v -= 0.12;
    }
    v += edg(coverIn, lx, ly, 0.8) * 0.8;
    // 縁の縫い目
    const sx = lx > 22.8 && lx < 46.4, sy = ly > 8.3 && ly < 49.7;
    const onV = Math.abs(lx - 22.6) < 0.2 || Math.abs(lx - 46.6) < 0.2, onH = Math.abs(ly - 8.4) < 0.2 || Math.abs(ly - 49.6) < 0.2;
    if ((onV && sy && (ly * 1.1 | 0) % 2 === 0) || (onH && sx && (lx * 1.1 | 0) % 2 === 0)) return THR;
    if (((Math.abs(lx - 22.6) < 0.2 || Math.abs(lx - 46.6) < 0.2) && Math.abs(ly - 8.4) > 0 && sy && Math.abs(lx - 22.6 - 0.45) < 0.2) && false) return THD;
    if ((Math.abs(lx - 23.15) < 0.25 || Math.abs(lx - 47.15) < 0.25) && sy && (ly * 1.1 | 0) % 2 === 0) return pick(LEA, v - 0.3, x, y, 0.04);
    // 留めベルトと金具
    if (lx > 37.8 && ly > 26.6 && ly < 33.6) {
      let w = 0.66 + (ly < 28 ? 0.14 : 0) - (ly > 32.4 ? 0.2 : 0) + (gr - 0.5) * 0.12;
      if (lx < 39 || ((ly < 27.3 || ly > 32.9) && (lx * 1.2 | 0) % 2 === 0 && lx > 39.2)) w -= 0.14;
      const bd = Math.hypot(lx - 44.6, ly - 30.1);
      if (bd < 2.8) {
        const nx = (lx - 44.6) / 2.8, ny = (ly - 30.1) / 2.8;
        GK = 1;
        return pick(GLD, lt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 0.95 + 0.08, x, y, 0.05);
      }
      if (bd < 3.4) return pick(LDK, 0.2, x, y, 0.04);
      return pick(LDK, w, x, y, 0.06);
    }
    return pick(LEA, v, x, y, 0.08);
  });
  fin(cover);
  // 中のページ（厚みと小口）
  rect(pages, 18, 8, 50.6, 56, (lx, ly, x, y) => {
    let v = 0.82 + (NZ[y * size + x] - 0.5) * 0.06;
    if (lx > 46.6) v -= 0.1 + (((ly * 2.2) | 0) & 1 ? 0.0 : 0.1);
    if (ly > 52.4) v -= 0.1 + (((lx * 2.2) | 0) & 1 ? 0.0 : 0.08);
    if (lx > 49.6) v -= 0.18;
    if (ly > 55) v -= 0.18;
    return pick(CRM, v, x, y, 0.05);
  });
  fin(pages);

  function render(t) {
    const p = t / N, op = env(p, 0.1, 0.3, 0.5, 0.7), wd = 33 - 10 * op, tilt = 2 * op, dxr = 2.6 * Math.sin(p * Math.PI * 2);
    put0(pages, 0, 0);
    // しおりひも（二股）
    const rb = mk();
    const bx = 41.4, by0 = 50, sway = (yy) => dxr * Math.pow((yy - 50) / 12, 1.4);
    for (let k = 0; k < 2; k++) {
      const x0 = bx + (k ? 1.1 : -1.1), x1 = bx + (k ? 2.0 : -1.2) + sway(62), x2 = bx + (k ? 1.2 : -1.2) + sway(60);
      cap(rb, x0, by0, x1, 60.6, 1.05, 1.05, (nx, ny, nz, tt, s, lx, ly, x, y) => pick(RIB, lt(nx, ny, nz) * 0.95 + 0.05, x, y, 0.05));
    }
    fin(rb);
    put0(rb, 0, 0);
    // 表紙（開くほど右端が内側へ寄って見える）
    const wPx = Math.round(wd * Z);
    for (let dx = 0; dx < wPx; dx++) {
      const f = dx / wPx, sx = CX0 + Math.min(CW - 1, Math.floor(f * CW));
      const top = Math.round((6 + tilt * f) * Z), bot = Math.round((52 - tilt * f) * Z), h = bot - top;
      for (let dy = 0; dy < h; dy++) {
        const sy = CY0 + Math.min(CH - 1, Math.floor(dy / h * CH)), c = cover.d[sy * size + sx];
        if (c) fb[(top + dy) * size + CX0 + dx] = c;
      }
    }
    // 表紙の影
    const rpx = CX0 + wPx;
    if (op > 0.05) {
      for (let x = rpx; x < rpx + 9 && x < size; x++) {
        const k = (1 - (x - rpx) / 9) * 0.55 * op;
        for (let y = CY0; y < CY0 + CH; y++) {
          const i = y * size + x;
          if (fb[i] && (x - rpx) < 9) fb[i] = mix(fb[i], 0xff0a1424, k);
        }
      }
    }
    const fx = CX0 + 28.6 / 33 * wPx;
    if (p > 0.76 && p < 0.92) spark(fx + 0, (6 + 24.1) * Z + 1, 3 + Math.round((0.5 - Math.abs((p - 0.84) / 0.16)) * 4), hex("#ffe27a"), WHITE);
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
return daily_planner_hi;
},
function(){
const memo_pad_hi = (() => {
  // メモ帳　12fps・48コマ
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
  const YEL = ramp(["#9a7a18", "#d8b436", "#f6d958", "#fdec8c", "#fff8c8"], 14);
  const BLU = ramp(["#0f2a6a", "#2250b8", "#4a86f0", "#8cb8ff", "#d4e6ff"], 12);
  const PX0 = 8, PX1 = 53, PY0 = 15, PY1 = 49;
  const pad = mk();
  // 紙の厚み（前面と右面）
  rect(pad, PX0, PY1, PX1, 57, (lx, ly, x, y) => {
    const k = Math.floor((ly - PY1) * 2.4) & 1;
    return pick(YEL, 0.5 + (k ? 0.18 : 0) - (ly - PY1) * 0.02 + (NZ[y * size + x] - 0.5) * 0.06, x, y, 0.05);
  });
  poly(pad, [[PX1, PY0], [58.2, 18], [58.2, 55.6], [PX1, 57.2]], (lx, ly, x, y) => {
    const k = Math.floor((lx + ly * 0.2) * 2.4) & 1;
    return pick(YEL, 0.28 + (k ? 0.1 : 0) + (lx - PX1) * 0.02 + (NZ[y * size + x] - 0.5) * 0.05, x, y, 0.05);
  });
  line(pad, PX0, 56.6, PX1, 56.6, 0.3, YEL[1]);
  // 一番上のメモ用紙
  rect(pad, PX0, PY0, PX1, PY1, (lx, ly, x, y) => {
    const d = (lx - PX0) / 44 + (ly - PY0) / 33, n = (NZ[y * size + x] - 0.5) * 0.06 + (HH[y * size + x] - 0.5) * 0.02;
    let v = 0.92 - d * 0.22 + n;
    if (lx < PX0 + 0.9) v += 0.06;
    if (ly > PY1 - 0.9) v -= 0.12;
    return pick(YEL, v, x, y, 0.06);
  });
  // 上辺の青い綴じ帯
  bev(pad, 7, 6.4, 54.4, 15.6, 1.4, 1.5, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.85 + 0.1 + (NZ[y * size + x] - 0.5) * 0.05;
    if (ly > 13.8) v -= 0.12;
    return pick(BLU, v, x, y, 0.07);
  });
  fin(pad);

  function render(t) {
    const p = t / N, s = 24 * env(p, 0.1, 0.4, 0.55, 0.8);
    put0(pad, 0, 0, p > 0.82 && p < 0.99 ? 20 + 150 * (p - 0.82) / 0.17 : undefined, 5);
    if (s < 0.6) return;
    // 右下の角を取り除き、次の用紙を見せる
    const xa = Math.floor((PX1 - s - 0.5) * Z), xb = Math.ceil(PX1 * Z), ya = Math.floor((PY1 - s - 0.5) * Z), yb = Math.ceil(PY1 * Z);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z, u = PX1 - lx, v = PY1 - ly;
        if (u < 0 || v < 0 || u + v >= s) continue;
        const q = (u + v) / s, i = y * size + x;
        fb[i] = pick(YEL, 0.74 - q * 0.0 - 0.3 * Math.max(0, 0.45 - (s - u - v) / 5) + (NZ[y * size + x] - 0.5) * 0.05, x, y, 0.06);
        if (u < 0.3 || v < 0.3) fb[i] = fb[i];
      }
    }
    // くるりと返った裏側（折り目に近いほど暗く、先ほど明るい）
    const P3 = [[PX1 - s, PY1], [PX1, PY1 - s], [PX1 - s, PY1 - s]];
    for (let y = Math.floor((PY1 - s) * Z); y <= Math.ceil(PY1 * Z); y++) {
      for (let x = Math.floor((PX1 - s) * Z); x <= Math.ceil(PX1 * Z); x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        if (!pip(P3, lx, ly)) continue;
        const u = PX1 - lx, v = PY1 - ly, d = (u + v - s) / s, i = y * size + x;
        let k;
        if (d > -0.04) k = 0.3;
        else {
          const q = -d;
          k = 0.46 + 0.5 * Math.pow(Math.min(1, q * 1.5), 0.8) + (NZ[y * size + x] - 0.5) * 0.04;
          if (u > s - 0.8 || v > s - 0.8) k -= 0.15;
        }
        fb[i] = pick(YEL, k, x, y, 0.06);
      }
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
return memo_pad_hi;
},
function(){
const vocab_cards_hi = (() => {
  // 単語帳　12fps・48コマ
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
  const GRN = ramp(["#0a3a28", "#1a6a48", "#3aa070", "#7ad4a0", "#c4f4d8"], 14);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const PAPW = ramp(["#aab6c4", "#d4dde8", "#eef3f8", "#fbfdff", "#ffffff"], 10);
  const PAPC = ramp(["#b8aa84", "#dcd0aa", "#f0e6c6", "#faf3dc", "#fffdf0"], 10);
  const cover = mk(), ringL = mk();
  const cIn = (lx, ly) => rr(lx, ly, 14, 28, 60, 52.4, 1.6) < 0;
  area(cover, 14, 28, 60, 52.4, (lx, ly, x, y) => {
    if (!cIn(lx, ly)) return 0;
    GK = 0;
    const weave = (((x >> 1) + (y >> 1)) & 1) ? 0.03 : -0.03;
    let v = 0.68 - (ly - 28) / 24.4 * 0.34 + weave + (NZ[y * size + x] - 0.5) * 0.1 + edg(cIn, lx, ly, 0.8) * 0.8;
    if (ly > 51.3) v -= 0.12;
    return pick(GRN, v, x, y, 0.07);
  });
  fin(cover);
  // カードを一枚ずつ作る（回転の支点はリングの中心）
  function makeCard(x0, y0, pal, top) {
    const L = mk(), w = 42, h = 25;
    const ci = (lx, ly) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h;
    area(L, x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (!ci(lx, ly)) return 0;
      const n = (NZ[y * size + x] - 0.5) * 0.04, hh = HH[y * size + x];
      GK = 0;
      let v = 0.86 - (lx - x0) / w * 0.06 + n + (hh - 0.5) * 0.015;
      if (ly > y0 + h - 1.0) v -= 0.2;
      if (lx > x0 + w - 0.9) v -= 0.16;
      if (ly < y0 + 0.7) v += 0.08;
      // 罫線と余白の線
      const ry = (ly - y0 - 6) % 6;
      if (ly > y0 + 5.6 && ly < y0 + h - 2 && lx > x0 + 5 && lx < x0 + w - 3 && ry >= 0 && ry < 0.45) return pick(top ? PAPW : PAPC, 0.5, x, y, 0.02);
      if (Math.abs(lx - (x0 + 8.4)) < 0.2 && ly > y0 + 1 && ly < y0 + h - 1) return pick(PAPW, 0.45, x, y, 0.02);
      // パンチ穴（リングが通る）
      const hd = Math.hypot(lx - (x0 + 4.6), ly - (y0 + 14.6));
      if (hd < 1.7) return pick(PAPW, 0.04 + hd * 0.08 + (lx < x0 + 4.6 ? 0.04 : 0), x, y, 0.03);
      return pick(pal, v, x, y, 0.05);
    });
    return fin(L);
  }
  const cA = makeCard(17, 24, PAPC, false), cB = makeCard(16, 22, PAPW, false), cC = makeCard(16, 21, PAPW, false), cD = makeCard(16, 20, PAPW, true);
  // 銀のリング（楕円の輪）
  ring(ringL, 17.4, 35, 5.4, 10.4, 0.34, (nx, ny, nz, lx, ly, x, y) => {
    GK = 1;
    return pick(SIL, lt(nx, ny, nz) * 1.05 + 0.06 + (nx < -0.55 ? 0.1 : 0), x, y, 0.05);
  });
  fin(ringL);

  function render(t) {
    const p = t / N, e = env(p, 0.1, 0.35, 0.5, 0.75), e2 = env(p, 0.16, 0.4, 0.52, 0.78);
    put0(cover, 0, 0);
    blit(cA, 0, 17, 35, 0, 0);
    blit(cB, 0, 17, 35, 0, 0);
    blit(cC, -0.2 * e2, 17, 35, 0, 0);
    blit(cD, -0.42 * e, 17, 35, 0, 0);
    put0(ringL, 0, 0, p > 0.72 && p < 0.97 ? 5 + 40 * (p - 0.72) / 0.25 : undefined, 7);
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
return vocab_cards_hi;
},
function(){
const letter_set_hi = (() => {
  // レターセット　12fps・48コマ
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
  const CRM = ramp(["#8a744a", "#b8a272", "#dccf9c", "#f2e8c0", "#fffbe6"], 14);
  const LIN = ramp(["#6a2848", "#b05080", "#e088b0", "#f8bcd6"], 10);
  const PNK = ramp(["#c05a88", "#f08ab4", "#ffb4d0", "#ffdae8", "#fff2f8"], 12);
  const ROS = ramp(["#6a1030", "#b02050", "#e04878", "#ff9ab8"], 8);
  const back = mk(), paper = mk(), front = mk();
  const FLAP = [[10, 28], [56, 28], [33, 9]];
  // 封筒の内側（桃色の裏地に白い点）と開いたふた
  rect(back, 10, 28, 56, 59, (lx, ly, x, y) => {
    let v = 0.5 + (NZ[y * size + x] - 0.5) * 0.08 - (ly - 28) * 0.006;
    const gx = (lx * 0.5) % 1, gy = (ly * 0.5 + ((lx * 0.5) | 0) * 0.5) % 1;
    if (Math.hypot(gx - 0.5, gy - 0.5) < 0.13) v += 0.3;
    if (ly < 31) v -= 0.18 * (31 - ly) / 3;
    return pick(LIN, v, x, y, 0.06);
  });
  poly(back, FLAP, (lx, ly, x, y) => {
    const n = (NZ[y * size + x] - 0.5) * 0.06;
    const e = Math.min(ly - 9, (ly - 28) < 0 ? 99 : 0);
    // ふたの表面（内側）：中心が明るく、下の折り目に向かって少し暗い
    let v = 0.78 - (ly - 9) * 0.008 + n;
    if (Math.abs(lx - 33) < 0.9 && false) v = 0;
    const edge = Math.min(Math.abs((lx - 10) * 19 - (28 - ly) * -23 * -1) , 99);
    if (ly > 26.6) v -= 0.18;
    return pick(CRM, v, x, y, 0.06);
  });
  for (const a of [[10, 28, 33, 9], [56, 28, 33, 9]]) line(back, a[0], a[1], a[2], a[3], 0.34, hex("#a89460"));
  fin(back);
  // 便箋（ケースに少し顔を出す）
  rect(paper, 17, 13, 50, 46, (lx, ly, x, y) => {
    const n = (NZ[y * size + x] - 0.5) * 0.05;
    let v = 0.84 + n - (lx - 17) * 0.004;
    if (lx < 18.2 || lx > 48.8) v -= 0.12;
    const row = (ly - 12) % 5;
    if (ly > 27 && ly < 44 && lx > 20 && lx < 47 && row >= 0 && row < 0.4) v -= 0.16;
    if (ly < 14.2) v += 0.06;
    // 小さなハートの飾り
    const hx = (lx - 33.5) / 2.9, hy = -(ly - 20.6) / 2.9, q = hx * hx + hy * hy - 1;
    if (q * q * q - hx * hx * hy * hy * hy < 0) return pick(ROS, 0.4 + (lx + ly < 54 ? 0.3 : 0) + (hy < -0.3 ? -0.1 : 0), x, y, 0.05);
    return pick(PNK, v, x, y, 0.06);
  });
  fin(paper);
  // 手前のポケット
  poly(front, [[10, 28], [33, 44.4], [56, 28], [56, 59], [10, 59]], (lx, ly, x, y) => {
    const n = (NZ[y * size + x] - 0.5) * 0.06;
    let v = 0.82 + n - (ly - 28) * 0.006;
    const ya = 28 + (lx < 33 ? (lx - 10) / 23 : (56 - lx) / 23) * 16.4;
    if (ly < ya + 1.0) v += 0.2;
    else if (ly < ya + 2.2) v -= 0.0;
    if (ly > 56.8) v -= 0.18;
    if (lx < 11.2 || lx > 54.8) v -= 0.12;
    // 下辺の折り目
    const yl = 59 - ((lx < 33 ? (lx - 10) : (56 - lx)) / 23) * 14.4;
    if (ly > yl && ly < yl + 0.7) v -= 0.14;
    if (ly < ya + 0.5) v -= 0.2;
    return pick(CRM, v, x, y, 0.06);
  });
  fin(front);

  function render(t) {
    const p = t / N, ru = 7.5 * env(p, 0.12, 0.3, 0.55, 0.78);
    put0(back, 0, 0);
    put0(paper, 0, -Math.round(ru * Z), p > 0.82 && p < 0.99 ? 20 + 110 * (p - 0.82) / 0.17 : undefined, 5);
    put0(front, 0, 0);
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
return letter_set_hi;
},
function(){
const wax_seal_hi = (() => {
  // シーリングスタンプ　12fps・48コマ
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
  const WAX = ramp(["#2c0408", "#5c0a14", "#9a1424", "#d02a3a", "#f86a70", "#ffc0b8"], 16);
  const WOOD = ramp(["#1e0e06", "#3e2210", "#6e4020", "#a06a38", "#d09a5e", "#f0c890"], 16);
  const BRS = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8"], 14);
  const wax = mk(), stamp = mk();
  // 封蝋：ふちが少しゆがんだ丸い塊、盛り上がったふちと中央の花の押し跡
  const wcx = 34, wcy = 52, wrx = 17.4, wry = 6.8;
  const edgeR = th => 1 + 0.035 * Math.sin(5 * th + 0.6) + 0.025 * Math.sin(9 * th + 2.0);
  // 高さの地図（押し跡）。0=底、1=縁の盛り上がり
  function hmap(nx, ny) {
    const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
    let h = 0.5;
    if (r > 0.8) h = 0.5 + 0.5 * Math.min(1, (r - 0.8) / 0.08) * (r < 0.96 ? 1 : Math.max(0, 1 - (r - 0.96) / 0.04));
    if (r > 0.6 && r < 0.68) h = 0.2;
    const pet = 0.22 + 0.2 * Math.abs(Math.cos(a * 3));
    if (r < pet + 0.12) h = 0.82;
    if (r < 0.1) h = 0.3;
    return h;
  }
  area(wax, wcx - wrx - 1, wcy - wry - 1, wcx + wrx + 1, wcy + wry + 4, (lx, ly, x, y) => {
    const nxT = (lx - wcx) / wrx, nyT = (ly - wcy) / wry, th = Math.atan2(nyT, nxT), er = edgeR(th);
    const top = Math.hypot(nxT, nyT) < er;
    const nyB = (ly - wcy - 2.4) / wry, bot = Math.hypot(nxT, nyB) < er;
    if (!top && !bot) return 0;
    GK = 0;
    if (!top) {
      // 厚みの側面
      const v = 0.34 - 0.2 * Math.max(0, nxT) + 0.1 * Math.max(0, -nxT) + (NZ[y * size + x] - 0.5) * 0.06;
      return pick(WAX, v, x, y, 0.07);
    }
    const nx = nxT / er, ny = nyT / er, e = 0.045;
    const dh = (hmap(nx - e, ny - e * 1.4) - hmap(nx + e, ny + e * 1.4));
    let v = 0.55 + dh * 0.5 + (NZ[y * size + x] - 0.5) * 0.08 - 0.08 * nx;
    if (Math.hypot(nx, ny) > 0.97) v += 0.14;
    const r = Math.hypot(nx, ny);
    if (r < 0.06 && false) v = 0;
    GK = r > 0.7 ? 2 : 0;
    return pick(WAX, v, x, y, 0.08);
  });
  fin(wax);
  // 木の持ち手と真ちゅうの頭
  const sc = 34;
  axial(stamp, sc, 4, Math.PI / 2, 0, 42, 11, u => {
    // 上の丸い頭 → 首 → ふくらみ → 真ちゅうの首輪 → 土台
    if (u < 9) return 8.6 * Math.sqrt(1 - Math.pow((9 - u) / 9, 2)) + 0.4;
    if (u < 13.5) return 4.4 + 4.2 * Math.pow((13.5 - u) / 4.5, 2);
    if (u < 25) return 4.2 + 1.5 * Math.sin((u - 13.5) / 11.5 * Math.PI);
    if (u < 28.5) return 4.4 + 1.2 * (u - 25) / 3.5 * 0;
    return 0;
  }, (nx, ny, nz, u, o, s, lx, ly, x, y) => {
    GK = 0;
    const grain = vn(lx * 2.6, ly * 0.22);
    let v = lt(nx, ny, nz) * 0.92 + 0.06 + (grain - 0.5) * 0.2 + (NZ[y * size + x] - 0.5) * 0.04;
    if (u > 12.4 && u < 13.2 || u > 24.6 && u < 25.4) v -= 0.22;
    if (s > -0.6 && s < -0.42 && u > 1) v += 0.14;
    return pick(WOOD, v, x, y, 0.08);
  });
  rr(0, 0, 0, 0, 0, 0, 0);
  function brass(x0, y0, x1, y1, r) {
    bev(stamp, x0, y0, x1, y1, r, Math.min(r, 2.0), (nx, ny, nz, lx, ly, x, y) => {
      GK = 1;
      return pick(BRS, lt(nx, ny, nz) * 0.95 + 0.08 + (NZ[y * size + x] - 0.5) * 0.04, x, y, 0.05);
    });
  }
  brass(27.2, 31.6, 40.8, 36.2, 1.6);
  brass(23, 36, 45, 46.4, 3.4);
  line(stamp, 25, 40.6, 43, 40.6, 0.3, BRS[2]);
  line(stamp, 24.6, 45, 43.4, 45, 0.28, BRS[1]);
  fin(stamp);

  function render(t) {
    const p = t / N, d = 5 * env(p, 0.08, 0.22, 0.34, 0.5);
    put0(wax, 0, 0, p > 0.58 && p < 0.92 ? 10 + 90 * (p - 0.58) / 0.34 : undefined, 5);
    put0(stamp, 0, Math.round(d * Z));
    if (p > 0.6 && p < 0.84) { const f = (p - 0.6) / 0.24; spark((wcx - 14 + 20 * f) * Z, (wcy - 5.3 + 3 * Math.sin(f * 3)) * Z, 3, hex("#ffb0a0"), WHITE); }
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
return wax_seal_hi;
},
function(){
const paper_knife_hi = (() => {
  // ペーパーナイフ　12fps・48コマ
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
  const STL = ramp(["#2a3246", "#56647c", "#8c9cb4", "#c8d4e6", "#fcfeff"], 16);
  const WD = ramp(["#2a1608", "#4a2a14", "#7a4a24", "#a8703c", "#d8a468"], 16);
  const BRS = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8"], 12);
  const A = -0.62, dx = Math.cos(A), dy = Math.sin(A), OX = 6.5, OY = 55.5;
  const handle = mk(), blade = mk();
  // 木の柄（中ほどがふくらむ）
  axial(handle, OX, OY, A, 0, 24, 5, u => (u < 3.2 ? 4.0 * Math.sqrt(1 - Math.pow((3.2 - u) / 3.2, 2)) + 0.3 : 3.7 + 0.9 * Math.sin((u - 3) / 21 * Math.PI) - (u > 20 ? (u - 20) * 0.3 : 0)),
    (nx, ny, nz, u, o, s, lx, ly, x, y) => {
      GK = 0;
      const grain = vn(u * 0.5, o * 2.2 + 3);
      let v = lt(nx, ny, nz) * 0.9 + 0.08 + (grain - 0.5) * 0.24 + (NZ[y * size + x] - 0.5) * 0.04;
      if (s > -0.62 && s < -0.44) v += 0.12;
      if (u > 6.2 && u < 6.9 || u > 16.2 && u < 16.9) v -= 0.12;
      return pick(WD, v, x, y, 0.08);
    });
  // 真ちゅうの鍔
  axial(handle, OX, OY, A, 24, 27.6, 5.2, u => 4.9 - Math.abs(u - 25.8) * 0.3, (nx, ny, nz, u, o, s, lx, ly, x, y) => {
    GK = 1;
    return pick(BRS, lt(nx, ny, nz) * 0.96 + 0.08, x, y, 0.05);
  });
  fin(handle);

  function render(t) {
    const p = t / N, sl = 3.2 * env(p, 0.1, 0.35, 0.55, 0.8), uc = 28 + 40 * Math.min(1, Math.max(0, (p - 0.3) / 0.4)), act = p > 0.3 && p < 0.7;
    // 刃は毎回描く（光の筋が刃を走るため）
    clr(blade);
    axial(blade, OX, OY, A, 27.6, 66, 3.6, u => (u < 55 ? 3.0 : Math.max(0, 3.0 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 55) / 11, 1.6))))),
      (nx, ny, nz, u, o, s, lx, ly, x, y) => {
        const hw = u < 55 ? 3.0 : 3.0 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 55) / 11, 1.6)));
        let v;
        if (o < -0.4 * hw) v = 0.82 + (o < -0.9 * hw ? -0.0 : 0.0) + (o < -0.82 * hw ? 0.1 : 0);
        else if (o < 0.3 * hw) v = 0.62 + (o + 0.4 * hw) * 0.12;
        else v = 0.42 - (o / hw) * 0.1 + (o > 0.82 * hw ? 0.38 : 0);
        v += (NZ[y * size + x] - 0.5) * 0.04;
        if (u < 29.5) v -= 0.2;
        if (act) { const h = 1 - Math.abs(u - uc + o * 0.9) / 2.6; if (h > 0) v += 0.55 * h * h; }
        return pick(STL, v, x, y, 0.06);
      });
    fin(blade);
    const tx = Math.round(sl * Math.cos(A) * Z), ty = Math.round(sl * Math.sin(A) * Z);
    put0(blade, tx, ty);
    put0(handle, tx, ty);
    if (act && uc > 34 && uc < 60) { const q = [OX + uc * dx + 0.6 * dy * 0, OY + uc * dy]; spark(q[0] * Z + tx, q[1] * Z + ty - 3, 4, hex("#cfe0ff"), WHITE); }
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
return paper_knife_hi;
},
function(){
const hanko_seal_hi = (() => {
  // 印鑑　12fps・48コマ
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
  const AMB = ramp(["#3a1c04", "#7a3e0c", "#b8701c", "#e0a038", "#f8d878", "#fff2b8"], 16);
  const INK = ramp(["#3a0610", "#7a1220", "#c42834", "#ee5a60"], 10);
  const seal = mk(), cx = 34, y0 = 9.2, hw = 11, ry = 3.8, yb = 49.5;
  area(seal, cx - hw - 0.5, y0 - ry - 0.5, cx + hw + 0.5, yb + 3.6, (lx, ly, x, y) => {
    const u = (lx - cx) / hw;
    if (u <= -1 || u >= 1) return 0;
    const cz = Math.sqrt(1 - u * u), ytop = y0 - ry * cz, ybot = yb + 3.3 * cz;
    if (ly < ytop || ly > ybot) return 0;
    const n = (NZ[y * size + x] - 0.5) * 0.04;
    if (ly < y0 + ry * cz) {
      // 上面（年輪の模様）
      const ny = (ly - y0) / ry, r = Math.hypot(u, ny);
      GK = 2;
      const ringv = Math.sin(r * 26 + vn(lx * 0.7, ly * 0.7) * 3.2);
      let v = 0.82 + 0.1 * ringv - 0.08 * u + n;
      if (r > 0.9) v -= 0.12 + (r > 0.97 ? 0.1 : 0);
      if (u < -0.3 && ny < -0.2 && r > 0.4 && r < 0.78) v += 0.08;
      return pick(AMB, v, x, y, 0.06);
    }
    GK = 1;
    // 側面（まっすぐな木目とつや）
    const grain = vn(lx * 2.0, ly * 0.16), g2 = vn(lx * 4.3 + 3, ly * 0.4);
    let v = lt(u, 0, cz) * 0.88 + 0.12 + (grain - 0.5) * 0.2 + (g2 - 0.5) * 0.05 + n;
    if (u > -0.64 && u < -0.5) v += 0.14;
    if (u > 0.78) v += 0.06;
    for (const o of [8.2, 36.6]) {
      const yc = y0 + o + 2.4 * cz, dd = ly - yc;
      if (Math.abs(dd) < 0.55) v -= 0.5;
      else if (dd > 0.55 && dd < 1.5) v += 0.1;
    }
    // 下端の朱肉
    const jit = ((lx * 2.2) | 0) % 3 === 0 ? 1.1 : ((lx * 2.2) | 0) % 5 === 0 ? 0.6 : 0;
    if (ly > 44.2 - jit + 3.3 * 0 && ly > yb - 5.3 - jit) {
      const w = lt(u, 0, cz) * 0.9 + 0.08 + (NZ[y * size + x] - 0.5) * 0.06 + (u > -0.62 && u < -0.5 ? 0.15 : 0);
      GK = 0;
      return pick(INK, w, x, y, 0.07);
    }
    return pick(AMB, v, x, y, 0.07);
  });
  fin(seal);

  function render(t) {
    const p = t / N, d = 4 * env(p, 0.1, 0.2, 0.3, 0.45);
    put0(seal, 0, Math.round(d * Z), p > 0.55 && p < 0.9 ? 20 + 130 * (p - 0.55) / 0.35 : undefined, 6);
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
return hanko_seal_hi;
},
function(){
const book_clip_hi = (() => {
  // ブッククリップ　12fps・48コマ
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
  const MNT = ramp(["#1c6a68", "#2f8f8c", "#5cc2b4", "#9fe6da", "#d2f8f1", "#f4fffd"], 16);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const inL = (lx, ly) => (lx >= 15 && lx <= 23.4 && ly >= 18 && ly <= 54) || (lx >= 15 && lx <= 33 && ly >= 44 && ly <= 54);
  const inR = (lx, ly) => (lx >= 44.6 && lx <= 53 && ly >= 18 && ly <= 54) || (lx >= 35 && lx <= 53 && ly >= 44 && ly <= 54);
  function claw(inf, flip) {
    const L = mk(), cxm = flip ? 34 : 34;
    area(L, 14, 17, 54, 55, (lx, ly, x, y) => {
      if (!inf(lx, ly) || rr(lx, ly, flip ? 35 : 15, 44, flip ? 53 : 33, 54, 3) > 0 && ly > 44 && (flip ? lx > 35 : lx < 33) && !(flip ? lx > 44.6 : lx < 23.4)) return 0;
      if (!flip && ly < 44 && rr(lx, ly, 15, 18, 23.4, 54, 3) > 0) return 0;
      if (flip && ly < 44 && rr(lx, ly, 44.6, 18, 53, 54, 3) > 0) return 0;
      const n = (NZ[y * size + x] - 0.5) * 0.05;
      GK = 2;
      let v = 0.55 + n - (ly - 18) * 0.004 + edg(inf, lx, ly, 0.9) * 0.9 + edg(inf, lx, ly, 2.0) * 0.35;
      // 透明感：中心の芯が少し濃く、縁が白い
      const inner = inf(lx - 1.4, ly - 1.4) && inf(lx + 1.4, ly + 1.4) && inf(lx + 1.4, ly - 1.4) && inf(lx - 1.4, ly + 1.4);
      if (inner) v -= 0.06;
      if (!flip && lx > 16.2 && lx < 17.4 && ly > 22 && ly < 40) v += 0.3;
      if (flip && lx > 46.2 && lx < 47.4 && ly > 22 && ly < 40) v += 0.3;
      if (ly > 45.4 && ly < 46.6 && (flip ? lx > 38 && lx < 50 : lx > 18 && lx < 30)) v += 0.28;
      return pick(MNT, v, x, y, 0.07);
    });
    return fin(L);
  }
  const cl1 = claw(inL, false), cl2 = claw(inR, true), top = mk();
  bev(top, 22, 9, 46, 19, 3.4, 2.4, (nx, ny, nz, lx, ly, x, y) => {
    GK = 2;
    let v = lt(nx, ny, nz) * 0.95 + 0.1 + (NZ[y * size + x] - 0.5) * 0.05;
    if (ly > 17.4) v -= 0.1;
    if (ly > 10.6 && ly < 11.8 && lx > 25 && lx < 43) v += 0.2;
    return pick(MNT, v, x, y, 0.07);
  });
  fin(top);

  function render(t) {
    const p = t / N, op = env(p, 0.1, 0.25, 0.5, 0.65), d = 3 * op, ph = 0.22 * op;
    // 銀のばね（左右の爪の内側をつなぐジグザグ）
    const sp = mk();
    const Lx = yy => 23.4 - (yy - 22) * ph + 1.1, Rx = yy => 44.6 + (yy - 22) * ph - 1.1;
    const pts = [];
    for (let k = 0; k < 6; k++) { const yy = 23.6 + d * 0.5 + k * 3.7; pts.push([k % 2 ? Rx(yy) : Lx(yy), yy]); }
    for (let k = 0; k < 5; k++) cap(sp, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 0.85, 0.85, (nx, ny, nz, tt, s, lx, ly, x, y) => { GK = 1; return pick(SIL, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.05); });
    fin(sp);
    put0(sp, 0, 0, p > 0.7 && p < 0.97 ? 20 + 110 * (p - 0.7) / 0.27 : undefined, 6);
    blit(cl1, ph, 22, 22, 0, 0, p > 0.7 && p < 0.97 ? 20 + 110 * (p - 0.7) / 0.27 : undefined, 6);
    blit(cl2, -ph, 46, 22, 0, 0, p > 0.7 && p < 0.97 ? 20 + 110 * (p - 0.7) / 0.27 : undefined, 6);
    put0(top, 0, Math.round(d * Z), p > 0.7 && p < 0.97 ? 20 + 110 * (p - 0.7) / 0.27 : undefined, 6);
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
return book_clip_hi;
},
function(){
const pen_stand_hi = (() => {
  // ペン立て　12fps・48コマ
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
  const CER = ramp(["#6a7a98", "#a4b2cc", "#d4deec", "#f0f5fb", "#ffffff"], 14);
  const CBL = ramp(["#0c2058", "#1c40a0", "#3c72d8", "#7aa8f4"], 8);
  const INT = ramp(["#06080e", "#10162a", "#243050", "#3c4a70"], 8);
  const WOOD = ramp(["#8a5a30", "#c8975c", "#ecc890", "#fdeec8"], 8);
  const SIL = ramp(["#232b3e", "#4d5b73", "#8796ad", "#c5d1e3", "#f4f8ff"], 14);
  const RD = ramp(["#3a0710", "#8a1424", "#d62a3a", "#ff7a70", "#ffd0c4"], 12);
  const YL = ramp(["#4a3604", "#b08a10", "#f2cc22", "#fff070", "#fffbc4"], 12);
  const BP = ramp(["#06184a", "#1a3ea8", "#2f78f0", "#78b4ff", "#d4e8ff"], 12);
  const GR = ramp(["#0a0e18", "#1c2234", "#3a4462", "#6a7898"], 8);
  const back = mk(), front = mk();
  const CX = 34, CY = 36, CRX = 16.6, CRY = 5.6, IRX = 13.9, IRY = 4.2;
  // 奥側のふち（輪）と内側の闇
  ell(back, CX, CY, CRX, CRY, (nx, ny, nz, lx, ly, x, y) => {
    GK = 0;
    if (nx * nx * (CRX * CRX) / (IRX * IRX) + (ny + 0.04) * (ny + 0.04) * (CRY * CRY) / (IRY * IRY) < 1) {
      const q = (ly - (CY - IRY)) / (2 * IRY);
      return pick(INT, 0.55 - q * 0.45 + (nx < -0.5 ? 0.12 : 0), x, y, 0.05);
    }
    return pick(CER, 0.86 - 0.2 * nx - 0.12 * ny, x, y, 0.05);
  });
  fin(back);
  // 手前の胴と、ふちの手前側
  area(front, CX - CRX - 1, CY, CX + CRX + 1, 62.4, (lx, ly, x, y) => {
    const u = (lx - CX) / CRX;
    if (u <= -1 || u >= 1) return 0;
    const cz = Math.sqrt(1 - u * u), ybot = 58.4 + 3.2 * cz, yt = CY + CRY * cz, yin = CY + IRY * cz - 0.2;
    if (ly < CY || ly > ybot) return 0;
    const iu = (lx - CX) / IRX;
    if (Math.abs(iu) < 1 && ly < CY + IRY * Math.sqrt(1 - iu * iu) - 0.2) return 0;
    const n = (NZ[y * size + x] - 0.5) * 0.05;
    if (ly < yt) {
      // ふちの上面（手前の半分）
      GK = 0;
      return pick(CER, 0.92 - 0.2 * u + n, x, y, 0.05);
    }
    GK = 1;
    let v = lt(u, 0, cz) * 0.88 + 0.16 + n;
    if (ly < yt + 1.1) v -= 0.12;
    if (u > -0.6 && u < -0.46) v += 0.12;
    if (ly > ybot - 1.2) v -= 0.14;
    const bc = 46.2 + 2.4 * cz;
    if (Math.abs(ly - bc) < 0.5 || Math.abs(ly - bc - 2.0) < 0.5) return pick(CBL, 0.4 + lt(u, 0, cz) * 0.55, x, y, 0.05);
    if (ly > bc && ly < bc + 2.0) return pick(CBL, 0.22 + lt(u, 0, cz) * 0.3, x, y, 0.05);
    if (HH[y * size + x] > 0.997) v -= 0.18;
    return pick(CER, v, x, y, 0.07);
  });
  fin(front);
  // 鉛筆（六角）
  function pencil(cx, top, bot, R) {
    const L = mk();
    area(L, cx - 4, top, cx + 4, bot, (lx, ly, x, y) => {
      const hw = Math.min(3.4, 3.4 * (ly - top) / 12), dx = lx - cx;
      if (Math.abs(dx) > hw || ly < top) return 0;
      const s = dx / 3.4, sw = dx / Math.max(hw, 0.3), n = (NZ[y * size + x] - 0.5) * 0.05;
      GK = 0;
      if (ly < top + 4.6) return pick(R, 0.62 - 0.4 * sw * 0.8 + n, x, y, 0.07);
      if (ly < top + 12.6) return pick(WOOD, 0.62 - 0.4 * sw * 0.8 + n + (ly > top + 11.4 ? -0.14 : 0), x, y, 0.06);
      const f = s < -0.34 ? 0 : s < 0.34 ? 1 : 2, edge = Math.abs(Math.abs(s) - 0.34) < 0.07;
      let v = (f === 0 ? 0.62 : f === 1 ? 0.8 : 0.36) + n;
      if (edge) v -= 0.12;
      if (f === 1 && s > -0.3 && s < -0.12) v += 0.14;
      return pick(R, v, x, y, 0.08);
    });
    return fin(L);
  }
  const pR = pencil(26, 9, 40, RD), pY = pencil(42, 10, 40, YL);
  // ボールペン
  const pen = mk();
  rod(pen, 34, 40, 34, 20.4, 2.5, 2.5, BP, { spec: 0.18, rim: 0.08 });
  rod(pen, 34, 20.4, 34, 14.6, 2.5, 1.7, GR, { spec: 0.18 });
  rod(pen, 34, 14.6, 34, 8.4, 1.7, 0.45, SIL, { gk: 1, spec: 0.14 });
  rod(pen, 37.3, 38, 37.3, 22.4, 0.7, 0.7, SIL, { gk: 1, spec: 0.16 });
  fin(pen);

  function render(t) {
    const p = t / N, th = p * Math.PI * 2, s = 0.5 + 0.5 * Math.sin(th);
    put0(back, 0, 0);
    blit(pR, -0.2 + 0.16 * s, 26, 38, 0, 0);
    blit(pY, 0.22 - 0.16 * s, 42, 38, 0, 0);
    blit(pen, 0.04 * Math.sin(th + 1), 34, 38, 0, 0);
    put0(front, 0, 0, 5 + 150 * p, 4);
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
return pen_stand_hi;
}
]);
