window.pixelBatch("4421-hi",[
function(){
const ukai_fisher_hi = (() => {
  // 鵜匠　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = {};
  for (const h of ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ")) {
    const n = parseInt(h.slice(1), 16);
    HEX[h[0]] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(k) { const c = HEX[k]; return pack(c[0], c[1], c[2]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // パレット文字の並び(暗→明)から、影とハイライトを足した20段階を作る
  const ramps = {};
  function R(spec) {
    if (ramps[spec]) return ramps[spec];
    const a = spec.split("").map(k => HEX[k]);
    const blend = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t);
    const src = [blend(a[0], [34, 12, 48], 0.42), ...a, blend(a[a.length - 1], [255, 250, 226], 0.45)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      const c = blend(src[k], src[k + 1], f - k);
      out[i] = pack(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    }
    return (ramps[spec] = out);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function shade(r, v, x, y) {
    const k = Math.floor(v * 19 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.1);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const F = newLayer(), pool = [], cache = {}, post = [];
  let T = F, depth = 0;
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
  }
  // 設計座標(0〜68)の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (over && !T.d[y * S + x]) continue;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // o: tex(明るさ,x,y,a,b) / alt(x,y,a,b)=別の色段階 / b=明るさ補正 / g=ざらつき / over=下地がある所だけ
  function tint(r, v, lx, ly, x, y, a, b, o) {
    v += (o.b || 0) + (vn(x * 0.31, y * 0.31) - 0.5) * (o.g === undefined ? 0.09 : o.g);
    if (o.tex) v = o.tex(v, lx, ly, a, b);
    return shade((o.alt && o.alt(lx, ly, a, b)) || r, v, x, y);
  }
  function ell(cx, cy, rx, ry, spec, o = {}) {
    const r = R(spec);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, w = (ly - cy) / ry, d = u * u + w * w;
      return d > 1 ? 0 : tint(r, lt(u, w, Math.sqrt(1 - d)), lx, ly, x, y, u, w, o);
    }, o.over);
  }
  // 太さが変わる曲がった筒。a=根元からの位置0〜1, b=左右-1〜1
  function tube(pts, r0, r1, spec, o = {}) {
    const r = R(spec), m = pts.length - 1, M = Math.max(r0, r1);
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - M, b - M, e + M, f + M, (lx, ly, x, y) => {
      let best = 1, u = 0, w = 0, at = 0, side = 1;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((lx - p[0]) * dx + (ly - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * (k + t) / m;
        const ox = (lx - p[0] - t * dx) / rr, oy = (ly - p[1] - t * dy) / rr, d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; at = (k + t) / m; side = dx * oy - dy * ox < 0 ? -1 : 1; }
      }
      return best < 1 ? tint(r, lt(u, w, Math.sqrt(1 - best)), lx, ly, x, y, at, side * Math.sqrt(best), o) : 0;
    }, o.over);
  }
  // 多角形。縁を bev の幅だけ丸めて陰影を付ける
  function poly(p, spec, o = {}) {
    const r = R(spec), bev = o.bev || 2.2;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        let t = ((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; nx = qx; ny = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 0.01, k = d < bev ? 1 - d / bev : 0;
      const u = (lx - mx) / hw, w = (ly - my) / hh;
      const v = lt(nx / d * k, ny / d * k, Math.sqrt(1 - k * k * 0.85)) - u * 0.07 - w * 0.11;
      return tint(r, v, lx, ly, x, y, u, w, o);
    }, o.over);
  }
  function line(x0, y0, x1, y1, col, w = 0.45, over) {
    const c = typeof col === "number" ? col : C(col), s = Math.max(1, Math.round(w * Z)), h = (s - 1) >> 1;
    const ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), bx = Math.round(x1 * Z), by = Math.round(y1 * Z);
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n) - h, y = Math.round(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        if (!over || T.d[(y + j) * S + x + i]) set(x + i, y + j, c);
      }
    }
  }
  function path(pts, col, w, over) { for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, w, over); }
  function dot(x, y, col, w = 0.45, h = w) {
    const c = typeof col === "number" ? col : C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) set(ax + i, ay + j, c);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  function ink(c) { return pack(20 + (c & 255) * 0.27, 9 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.27); }

  // 層を今の描画先へ重ねる。edge なら重なる下地に輪郭線を引く
  function comp(L, dx, dy, edge) {
    const d = L.d;
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x, c = d[i];
        if (c) set(x + dx, y + dy, c);
        else if (edge && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) {
          const u = T.d[(y + dy) * S + x + dx];
          if (u) set(x + dx, y + dy, ink(u));
        }
      }
    }
  }
  function draw(L, fn) { const prev = T; T = L; fn(); T = prev; }
  function scratch(fn, done) {
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    clearLayer(L);
    draw(L, fn);
    done(L);
    depth--;
  }
  function part(fn, edge = true) { scratch(fn, L => comp(L, 0, 0, edge)); }
  function layer(key, fn) {
    if (!cache[key]) { cache[key] = newLayer(); draw(cache[key], fn); }
    return cache[key];
  }
  // 一度だけ描いて使い回す部品。dx,dy は設計座標のずれ
  function use(key, fn, dx = 0, dy = 0, edge = true) { comp(layer(key, fn), Math.round(dx * Z), Math.round(dy * Z), edge); }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }
  function glint(x, y, col, w = 0.8, h = w) {
    const c = C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) pdot(ax + i, ay + j, c);
  }
  // つやのある目。shut なら閉じる
  function eye(x, y, shut, rx = 1.2, ry = 1.6) {
    if (shut) { path([[x - rx - 0.3, y - 0.1], [x, y + 0.6], [x + rx + 0.3, y - 0.1]], "K", 0.55); return; }
    ell(x, y, rx, ry, "K1", { b: -0.25, g: 0 });
    dot(x - rx * 0.35, y - ry * 0.4, "W", rx * 0.6);
    dot(x + rx * 0.4, y + ry * 0.45, "M", 0.45);
  }

  function finish() {
    const fb = F.d;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) { data[i] = fb[i]; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const cloth = (v, x, y) => v + ((((x * 2.4) | 0) + ((y * 2.4) | 0)) & 1 ? 0.05 : -0.05);
  function pole() {
    part(() => {
      const wood = (v, x, y) => v + (vn(x * 2, y * 0.3) - 0.5) * 0.4;
      tube([[54, 27], [55, 60]], 1.5, 1.5, "pqrs", { tex: wood }); tube([[54, 52], [50, 61]], 1.1, 1.1, "pqr"); tube([[54, 52], [61, 61]], 1.1, 1.1, "pqr");
      for (const y of [33, 52]) { line(53, y, 56.4, y + 0.3, "m", 0.45); line(53, y + 0.8, 56.4, y + 1.1, "k", 0.45); }
    });
  }
  function fire(flame) {
    const sw = [0, 2, -1, 1][flame], up = [0, 2, 1, 3][flame];
    part(() => {
      poly([[47, 23], [47.4, 19], [48, 15], [49.6, 18], [51, 18], [51.6 + sw * 0.6, 12], [53 + sw, 6 + up], [54.6 + sw * 0.4, 11], [56, 15], [58, 13], [60, 11 + (3 - up)], [59.4, 17], [60, 23]], "cde", { bev: 1.4, g: 0.4 });
      poly([[49, 23], [50, 20], [51, 18], [52.4, 17], [53 + sw, 12 + up], [54.6, 16], [56, 19], [58, 17], [58.4, 20], [58, 23]], "ghij", { bev: 1.6, b: 0.12, g: 0.4 });
      ell(54, 22, 3.2, 3.2, "ij", { b: 0.15 });
      poly([[52.6, 22], [54 + sw * 0.3, 17 + up * 0.5], [55.6, 22]], "jo", { bev: 0.6, b: 0.2 });
    });
  }
  function basket() {
    part(() => {
      poly([[46, 23], [62, 23], [59, 31], [49, 31]], "LMN", { bev: 1.6 });
      for (let x = 49; x < 63; x += 2.6) { line(x, 24, x + 1, 30.4, "Q", 0.45, true); line(x + 0.6, 24, x + 1.6, 30.4, "N", 0.4, true); }
      line(47, 27.4, 61, 27.4, "Q", 0.45, true);
      poly([[46, 22.6], [63, 22.6], [62.6, 25], [46.4, 25]], "LMNO", { bev: 0.8 });
      for (let x = 48; x < 62; x += 4) dot(x, 23.8, "Q", 0.45);
    });
  }
  function legs() {
    part(() => {
      tube([[24, 48], [22, 58]], 3.5, 2.7, "QRST", { tex: cloth }); tube([[36, 48], [38, 58]], 3.5, 2.7, "QRST", { tex: cloth });
      tube([[22, 59], [19, 60]], 2.3, 2.1, "klm"); tube([[38, 59], [41, 60]], 2.3, 2.1, "klm");
      for (const x of [20, 40]) { line(x - 2, 61, x + 2, 61, "q", 0.45); line(x - 1, 58.6, x + 1.4, 60, "p", 0.45); }
    });
  }
  function robe() {
    part(() => {
      poly([[20, 30], [30, 29], [40, 30], [41, 40], [42, 48], [18, 48], [19, 40]], "QRSTU", { bev: 4, tex: cloth });
      path([[30, 34], [27, 36], [24, 40]], "U", 0.8, true); path([[30, 34], [33, 36], [36, 40]], "U", 0.8, true);
      path([[26, 30], [30, 34], [34, 30]], "&", 0.8, true);
      line(21, 34, 23, 40, "Q", 0.45, true); line(39, 34, 37, 40, "Q", 0.45, true);
      poly([[19, 40.6], [41, 40.6], [41, 43.4], [19, 43.4]], "%&", { bev: 0.8, tex: cloth });
      for (let x = 21; x < 40; x += 3) dot(x, 42, "&", 0.45);
    });
  }
  function skirt(s) {
    part(() => {
      poly([[19, 43], [41, 43], [45 + s, 54], [41 + s, 51], [38 + s, 55], [34 + s, 51], [30 + s, 55], [26 + s, 51], [22 + s, 55], [19 + s, 51], [15 + s, 54]], "ghij", { bev: 1.2 });
      for (let k = 0; k < 46; k++) {
        const x = 19.5 + k * 0.46, y = 44 + h2(k, 3) * 2;
        path([[x, y], [x + (x - 30) * 0.12 + s * 0.4, 49], [x + (x - 30) * 0.24 + s, 52 + h2(k, 4) * 3]], k % 3 === 0 ? "j" : k % 3 === 1 ? "g" : "f", 0.4, true);
      }
      path([[19, 43.4], [30, 44.2], [41, 43.4]], "r", 0.8); path([[19, 43], [30, 43.8], [41, 43]], "t", 0.4);
    });
  }
  function arms() {
    for (const [a, b] of [[[[22, 33], [14, 40]], [13, 41]], [[[38, 33], [46, 38]], [46, 39]]]) part(() => {
      tube(a, 3.9, 3.1, "RSTU", { tex: cloth });
      ell(b[0], b[1], 2.9, 2.9, "XYZ0");
      for (let k = -1; k <= 1; k++) line(b[0] - 1.6, b[1] + k, b[0] + 0.4, b[1] + k + 0.2, "V", 0.4, true);
    });
  }
  function head() {
    part(() => { ell(30, 19, 11, 11, "XYZ0", { g: 0.03 }); });
    part(() => {
      poly([[18, 19], [19, 11], [25, 6], [35, 6], [41, 11], [43, 20], [48, 28], [40, 25], [39, 15], [30, 13], [21, 16]], "QRSTU", { bev: 3, tex: cloth });
      path([[21, 13], [29, 11], [38, 12]], "&", 0.8, true);
      path(bez([23, 9], [28, 7], [35, 8], [40, 13], 12), "U", 0.45, true);
      ell(42, 19, 3.1, 2.6, "RSTU"); line(42, 18, 45, 24, "Q", 0.45, true);
    });
    for (const x of [25, 34]) path([[x - 1.4, 17.2], [x + 0.4, 16.8], [x + 2.4, 18.2]], "q", 0.55);
    ell(23, 25, 1.8, 1.2, "89", { over: true }); ell(37, 25, 1.8, 1.2, "89", { over: true });
    path([[28, 25.6], [30, 26.8], [32, 25.6]], "V", 0.55);
    line(30, 22.4, 29.4, 24, "X", 0.45);
  }
  function cormorant(nk) {
    const d = nk < 0 ? -1 : 1, nx = 12 + Math.round(nk * 0.6);
    path([[13, 42], [9, 44], [8, 47], [9, 50], [11, 52]], "m", 0.45);
    part(() => {
      ell(13, 57, 7.5, 5, "!$%&");
      poly([[17, 54], [24, 60], [16, 61]], "!$%", { bev: 1 });
      for (let k = 0; k < 12; k++) { const x = 8 + (k % 4) * 3 + (k / 4 | 0), y = 54.6 + (k / 4 | 0) * 2.2; path([[x - 1.2, y], [x, y + 1.1], [x + 1.4, y]], "&", 0.4, true); }
      line(17, 57, 23, 60, "%", 0.45, true);
    });
    part(() => {
      tube([[11, 55], [9, 50], [nx, 45]], 2.7, 2.3, "!$%&");
      ell(nx, 45, 3.9, 3.5, "$%&");
    });
    part(() => { poly([[nx + d * 2, 44], [nx + d * 6, 47], [nx + d * 5, 49], [nx + d * 2, 48]], "ghij", { bev: 0.9 }); });
    ell(nx + d * 1.6, 47, 2.1, 1.5, "OPW");
    ell(nx + d, 43.8, 1.2, 1.2, "xy", { b: 0.1 }); dot(nx + d, 43.8, "K", 0.45); dot(nx + d * 0.6, 43.2, "W", 0.45);
    for (const x of [8, 15]) { line(x, 62, x + 3, 62, "g", 0.8); dot(x, 62.4, "f", 0.45); }
  }
  function scene(f, p) {
    const flame = Math.floor(f / 2) % 4;
    const nk = Math.round(Math.sin(p * 2) * 3);
    const y = f % 24 < 12 ? 0 : 1;
    use("pole", pole);
    use("fire" + flame, () => fire(flame));
    use("basket", basket);
    for (const [x, o] of [[49, 0], [57, 8], [52, 16]]) {
      const t = (f + o) % 24;
      if (t < 16) glint(x + Math.sin(t * 0.6) * 2, 12 - t * 0.5, t < 8 ? "i" : "d", t < 8 ? 0.8 : 0.45);
    }
    use("legs", legs);
    use("robe", robe, 0, y);
    const s = Math.round(Math.sin(p * 2));
    use("skirt" + s, () => skirt(s));
    use("arms", arms, 0, y);
    use("head", head, 0, y);
    for (const x of [25, 34]) {
      if (f % 48 > 44) path([[x - 1, 21 + y], [x + 0.6, 21.6 + y], [x + 2, 21 + y]], "K", 0.55);
      else eye(x + 0.8, 21.4 + y, false, 1.1, 1.6);
    }
    path([[46, 40], [47.6, 43], [48, 46]], "m", 0.45);
    use("u" + nk, () => cormorant(nk));
    // かがり火の照り返し
    if (flame % 2) { glint(44, 36 + y, "d", 0.45, 1.2); glint(40.6, 20 + y, "e", 0.45, 1.6); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clearLayer(F);
    post.length = 0;
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return ukai_fisher_hi;
},
function(){
const gaucho_rider_hi = (() => {
  // 草原のガウチョ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = {};
  for (const h of ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ")) {
    const n = parseInt(h.slice(1), 16);
    HEX[h[0]] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(k) { const c = HEX[k]; return pack(c[0], c[1], c[2]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // パレット文字の並び(暗→明)から、影とハイライトを足した20段階を作る
  const ramps = {};
  function R(spec) {
    if (ramps[spec]) return ramps[spec];
    const a = spec.split("").map(k => HEX[k]);
    const blend = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t);
    const src = [blend(a[0], [34, 12, 48], 0.42), ...a, blend(a[a.length - 1], [255, 250, 226], 0.45)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      const c = blend(src[k], src[k + 1], f - k);
      out[i] = pack(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    }
    return (ramps[spec] = out);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function shade(r, v, x, y) {
    const k = Math.floor(v * 19 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.1);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const F = newLayer(), pool = [], cache = {}, post = [];
  let T = F, depth = 0;
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
  }
  // 設計座標(0〜68)の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (over && !T.d[y * S + x]) continue;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // o: tex(明るさ,x,y,a,b) / alt(x,y,a,b)=別の色段階 / b=明るさ補正 / g=ざらつき / over=下地がある所だけ
  function tint(r, v, lx, ly, x, y, a, b, o) {
    v += (o.b || 0) + (vn(x * 0.31, y * 0.31) - 0.5) * (o.g === undefined ? 0.09 : o.g);
    if (o.tex) v = o.tex(v, lx, ly, a, b);
    return shade((o.alt && o.alt(lx, ly, a, b)) || r, v, x, y);
  }
  function ell(cx, cy, rx, ry, spec, o = {}) {
    const r = R(spec);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, w = (ly - cy) / ry, d = u * u + w * w;
      return d > 1 ? 0 : tint(r, lt(u, w, Math.sqrt(1 - d)), lx, ly, x, y, u, w, o);
    }, o.over);
  }
  // 太さが変わる曲がった筒。a=根元からの位置0〜1, b=左右-1〜1
  function tube(pts, r0, r1, spec, o = {}) {
    const r = R(spec), m = pts.length - 1, M = Math.max(r0, r1);
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - M, b - M, e + M, f + M, (lx, ly, x, y) => {
      let best = 1, u = 0, w = 0, at = 0, side = 1;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((lx - p[0]) * dx + (ly - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * (k + t) / m;
        const ox = (lx - p[0] - t * dx) / rr, oy = (ly - p[1] - t * dy) / rr, d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; at = (k + t) / m; side = dx * oy - dy * ox < 0 ? -1 : 1; }
      }
      return best < 1 ? tint(r, lt(u, w, Math.sqrt(1 - best)), lx, ly, x, y, at, side * Math.sqrt(best), o) : 0;
    }, o.over);
  }
  // 多角形。縁を bev の幅だけ丸めて陰影を付ける
  function poly(p, spec, o = {}) {
    const r = R(spec), bev = o.bev || 2.2;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        let t = ((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; nx = qx; ny = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 0.01, k = d < bev ? 1 - d / bev : 0;
      const u = (lx - mx) / hw, w = (ly - my) / hh;
      const v = lt(nx / d * k, ny / d * k, Math.sqrt(1 - k * k * 0.85)) - u * 0.07 - w * 0.11;
      return tint(r, v, lx, ly, x, y, u, w, o);
    }, o.over);
  }
  function line(x0, y0, x1, y1, col, w = 0.45, over) {
    const c = typeof col === "number" ? col : C(col), s = Math.max(1, Math.round(w * Z)), h = (s - 1) >> 1;
    const ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), bx = Math.round(x1 * Z), by = Math.round(y1 * Z);
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n) - h, y = Math.round(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        if (!over || T.d[(y + j) * S + x + i]) set(x + i, y + j, c);
      }
    }
  }
  function path(pts, col, w, over) { for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, w, over); }
  function dot(x, y, col, w = 0.45, h = w) {
    const c = typeof col === "number" ? col : C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) set(ax + i, ay + j, c);
  }
  // 楕円の中に短い筆跡を散らす(毛並み・質感)
  function strokes(n, cx, cy, rx, ry, len, ang, cols, seed = 1, w = 0.4) {
    for (let k = 0; k < n; k++) {
      const a = h2(k, seed) * TAU, q = Math.sqrt(h2(k, seed + 7));
      const x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q;
      const d = typeof ang === "function" ? ang(x, y) : ang, l = len * (0.6 + h2(k, seed + 3) * 0.8);
      line(x, y, x + Math.cos(d) * l, y + Math.sin(d) * l, cols[k % cols.length], w, true);
    }
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  function ink(c) { return pack(20 + (c & 255) * 0.27, 9 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.27); }

  // 層を今の描画先へ重ねる。edge なら重なる下地に輪郭線を引く
  function comp(L, dx, dy, edge) {
    const d = L.d;
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x, c = d[i];
        if (c) set(x + dx, y + dy, c);
        else if (edge && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) {
          const u = T.d[(y + dy) * S + x + dx];
          if (u) set(x + dx, y + dy, ink(u));
        }
      }
    }
  }
  function draw(L, fn) { const prev = T; T = L; fn(); T = prev; }
  function scratch(fn, done) {
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    clearLayer(L);
    draw(L, fn);
    done(L);
    depth--;
  }
  function part(fn, edge = true) { scratch(fn, L => comp(L, 0, 0, edge)); }
  function layer(key, fn) {
    if (!cache[key]) { cache[key] = newLayer(); draw(cache[key], fn); }
    return cache[key];
  }
  // 一度だけ描いて使い回す部品。dx,dy は設計座標のずれ
  function use(key, fn, dx = 0, dy = 0, edge = true) { comp(layer(key, fn), Math.round(dx * Z), Math.round(dy * Z), edge); }
  // 支点(cx,cy)まわりの回転 a・伸縮 sx,sy と移動 dx,dy
  function xf(L, o, edge = true) {
    const a = o.a || 0, sx = o.sx || 1, sy = o.sy || 1, cx = o.cx * Z, cy = o.cy * Z;
    const tx = Math.round((o.dx || 0) * Z), ty = Math.round((o.dy || 0) * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? L.x1 + 1 : L.x0) - cx) * sx, py = ((k & 2 ? L.y1 + 1 : L.y0) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    scratch(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5 - cx - tx, py = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (px * ca + py * sa) / sx), v = Math.floor(cy + (py * ca - px * sa) / sy);
        if (u >= L.x0 && u <= L.x1 && v >= L.y0 && v <= L.y1 && L.d[v * S + u]) set(x, y, L.d[v * S + u]);
      }
    }, M => comp(M, 0, 0, edge));
  }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }
  function glint(x, y, col, w = 0.8, h = w) {
    const c = C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) pdot(ax + i, ay + j, c);
  }
  // つやのある目。shut なら閉じる
  function eye(x, y, shut, rx = 1.2, ry = 1.6) {
    if (shut) { path([[x - rx - 0.3, y - 0.1], [x, y + 0.6], [x + rx + 0.3, y - 0.1]], "K", 0.55); return; }
    ell(x, y, rx, ry, "K1", { b: -0.25, g: 0 });
    dot(x - rx * 0.35, y - ry * 0.4, "W", rx * 0.6);
    dot(x + rx * 0.4, y + ry * 0.45, "M", 0.45);
  }

  function finish() {
    const fb = F.d;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) { data[i] = fb[i]; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const weave = (v, x, y) => v + ((((x * 2.4) | 0) + ((y * 2.4) | 0)) & 1 ? 0.05 : -0.05);
  const leather = (v, x, y) => v + (vn(x * 0.9, y * 0.9) - 0.5) * 0.24;
  function lower() {
    part(() => {
      for (const x of [27, 41]) {
        tube([[x, 51], [x, 59]], 3.3, 3.1, "pqrs", { tex: leather });
        tube([[x, 60], [x + (x < 34 ? -4 : 4), 60]], 2.3, 2.1, "pqrs", { tex: leather });
        line(x - 3, 53, x + 3, 53, "t", 0.45, true); line(x - 3, 53.8, x + 3, 53.8, "q", 0.45, true);
        const h = x + (x < 34 ? 2.6 : -2.6); dot(h, 60.4, "N", 0.8); dot(h, 59.4, "P", 0.45);
      }
    });
    part(() => {
      poly([[23, 43], [45, 43], [48, 50], [44, 55], [36, 54], [34, 48], [32, 54], [24, 55], [20, 50]], "klmn", { bev: 3, tex: weave });
      path(bez([26, 44], [21, 47], [22, 50], [23, 53], 10), "k", 0.45, true); path(bez([42, 44], [47, 47], [46, 50], [45, 53], 10), "k", 0.45, true);
      for (const x of [27, 30, 38, 41]) path([[x, 45], [x - (x < 34 ? 1.4 : -1.4), 49], [x - (x < 34 ? 1 : -1), 53]], "l", 0.45, true);
      line(34, 44, 34, 48, "k", 0.45);
    });
  }
  function torso() {
    part(() => {
      poly([[23, 31], [45, 31], [44, 44], [24, 44]], "ABCD", { bev: 3.4, tex: weave });
      poly([[30, 31], [38, 31], [34, 41]], "OPW", { bev: 1 });
      line(34, 33, 34, 39, "N", 0.4); for (let y = 34; y < 39; y += 1.8) dot(34.6, y, "M", 0.45);
      path([[29.6, 31], [33, 40], [34, 42]], "D", 0.45, true); path([[38.4, 31], [35, 40], [34, 42]], "A", 0.45, true);
      for (const x of [27, 41]) { line(x - 1.6, 36, x + 1.6, 36, "A", 0.45, true); line(x - 1.6, 36.7, x + 1.6, 36.7, "D", 0.4, true); }
    });
    part(() => {
      poly([[23, 41], [46, 41], [46, 46], [23, 46]], "qrst", { bev: 1.2, tex: leather });
      for (let x = 24; x < 46; x += 1.2) { dot(x, 41.8, "t", 0.4); dot(x, 45.2, "q", 0.4); }
      for (const x of [25.5, 29, 39, 42.8]) { ell(x, 43.5, 1.3, 1.3, "ghij"); dot(x - 0.4, 43, "o", 0.45); }
      ell(34, 43.4, 3.6, 3.1, "fghij"); ell(34, 43.4, 2, 1.7, "fgh"); dot(33, 42.4, "o", 0.8);
    });
    part(() => {
      tube([[25, 33], [15, 39], [22, 43]], 3.5, 2.7, "ABCD", { tex: weave });
      line(20, 40.4, 21.6, 44.6, "P", 0.8, true);
      ell(23, 43, 2.9, 2.9, "XYZ0"); for (let k = -1; k <= 1; k++) line(22, 43 + k, 24.6, 43.4 + k, "V", 0.4, true);
    });
  }
  function head() {
    part(() => {
      ell(34, 25, 10, 8.5, "XYZ0", { g: 0.03 });
      ell(24.5, 26, 2.1, 3.1, "QRS"); ell(43.5, 26, 2.1, 3.1, "QRS");
      strokes(24, 26, 23, 2.6, 4, 1.6, 1.8, ["S", "Q"], 5); strokes(24, 42, 23, 2.6, 4, 1.6, 1.3, ["S", "Q"], 6);
    });
    path([[27.8, 22.4], [29.6, 21.6], [31.6, 22]], "q", 0.55); path([[36.4, 22], [38.4, 21.6], [40.2, 22.4]], "q", 0.55);
    ell(27.4, 28, 1.6, 1, "89", { over: true }); ell(40.6, 28, 1.6, 1, "89", { over: true });
    line(34, 26, 33.4, 27.6, "X", 0.45);
    tube([[28.6, 30.4], [33, 28.6], [34, 29.2], [35, 28.6], [39.4, 30.4]], 1.3, 1.3, "pq");
    line(32, 31.4, 36, 31.4, "V", 0.55);
  }
  function scarf(s) {
    part(() => {
      poly([[26, 32], [42, 32], [39, 35], [34, 38], [29, 35]], "2345", { bev: 1.4, tex: weave });
      poly([[33, 36], [30 + s, 43], [34 + s, 42], [37, 37]], "1234", { bev: 1 });
      path([[28, 33], [34, 36.4], [40, 33]], "2", 0.45, true); line(34, 37, 32 + s, 41.6, "5", 0.4, true);
      ell(34.6, 36.4, 1.6, 1.3, "345");
      for (let k = 0; k < 6; k++) dot(29 + k * 2, 33.4 + (k < 3 ? k : 5 - k) * 0.6, "9", 0.4);
    });
  }
  function hat() {
    part(() => { ell(34, 19, 16.2, 3.6, "QRSTU", { tex: leather }); path(bez([19, 20], [25, 23], [43, 23], [49, 20], 16), "U", 0.45, true); });
    part(() => {
      poly([[26, 18], [27, 11], [30, 10.4], [34, 11], [38, 10.4], [41, 11], [42, 18]], "QRSTU", { bev: 2.6, tex: leather });
      poly([[26, 15.6], [42, 15.6], [42.2, 18], [25.8, 18]], "234", { bev: 0.6 });
      for (let x = 27.4; x < 42; x += 2) dot(x, 16.8, "g", 0.45);
      ell(30, 16.8, 1.2, 1.2, "hij");
    });
  }
  function grass() {
    part(() => {
      for (const x of [10, 56]) {
        poly([[x - 4, 62], [x - 3, 56], [x - 1, 60], [x, 54 + (x > 34 ? 1 : 0)], [x + 2, 60], [x + 4, 57], [x + 4, 62]], "uvwx", { bev: 0.8 });
        line(x, 55, x + 0.6, 61, "y", 0.4, true); line(x - 2.8, 57, x - 2, 61, "y", 0.4, true);
      }
    });
  }
  function scene(f, p) {
    const spin = p * 2;
    const bob = Math.round(Math.sin(spin) * 0.6), sway = Math.round(Math.sin(spin));
    const hand = [44 + Math.cos(spin) * 2, 18 + Math.sin(spin)];
    const balls = [0, 1, 2].map(i => {
      const a = spin + i * TAU / 3;
      return { x: 34 + Math.cos(a) * 23, y: 10.5 + Math.sin(a) * 3.5, front: Math.sin(a) > 0, a };
    });
    function bola(b) {
      const pts = bez(hand, [hand[0] + (b.x - hand[0]) * 0.3, hand[1] - 7], [b.x + (hand[0] - b.x) * 0.3, b.y - 2], [b.x, b.y], 18);
      path(pts, "r", 0.55);
      for (let k = 1; k < pts.length - 1; k += 2) dot(pts[k][0], pts[k][1], "t", 0.4);
      xf(layer("ball", () => { ell(20, 20, 3.7, 3.7, "qrstm", { tex: leather }); line(16.6, 20.6, 23.4, 19.4, "q", 0.4, true); dot(18.6, 18.4, "n", 0.8); }), { cx: 20, cy: 20, dx: b.x - 20, dy: b.y - 20 });
      for (let k = 1; k < 5; k++) {
        const a = b.a - k * 0.12;
        glint(34 + Math.cos(a) * 26, 10.5 + Math.sin(a) * 4.5, k < 3 ? "N" : "O", k < 3 ? 0.8 : 0.45);
      }
    }
    balls.filter(b => !b.front).forEach(bola);
    use("lower", lower);
    use("torso", torso, 0, bob);
    part(() => {
      tube([[43, 33 + bob], [51, 29], [hand[0], hand[1] + 3]], 3.7, 2.7, "ABCD", { tex: weave });
      line(hand[0] - 2.4, hand[1] + 4, hand[0] + 2.4, hand[1] + 4.6, "P", 0.8, true);
    });
    use("head", head, 0, bob);
    for (const x of [29, 38]) {
      if (f % 48 > 44) path([[x - 1, 25 + bob], [x + 0.6, 25.6 + bob], [x + 2.2, 25 + bob]], "K", 0.55);
      else eye(x + 0.8, 25.2 + bob, false, 1.1, 1.6);
    }
    use("scarf" + sway, () => scarf(sway), 0, bob);
    use("hat", hat, 0, bob);
    balls.filter(b => b.front).forEach(bola);
    part(() => {
      ell(hand[0], hand[1] + 1, 3, 3, "XYZ0");
      for (let k = -1; k <= 1; k++) line(hand[0] - 1.6, hand[1] + 1 + k, hand[0] + 1, hand[1] + 1.4 + k, "V", 0.4, true);
    });
    use("grass", grass);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clearLayer(F);
    post.length = 0;
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return gaucho_rider_hi;
},
function(){
const ice_sculptor_hi = (() => {
  // 氷の彫刻家　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = {};
  for (const h of ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ")) {
    const n = parseInt(h.slice(1), 16);
    HEX[h[0]] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(k) { const c = HEX[k]; return pack(c[0], c[1], c[2]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // パレット文字の並び(暗→明)から、影とハイライトを足した20段階を作る
  const ramps = {};
  function R(spec) {
    if (ramps[spec]) return ramps[spec];
    const a = spec.split("").map(k => HEX[k]);
    const blend = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t);
    const src = [blend(a[0], [34, 12, 48], 0.42), ...a, blend(a[a.length - 1], [255, 250, 226], 0.45)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      const c = blend(src[k], src[k + 1], f - k);
      out[i] = pack(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    }
    return (ramps[spec] = out);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function shade(r, v, x, y) {
    const k = Math.floor(v * 19 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.1);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const F = newLayer(), pool = [], cache = {}, post = [];
  let T = F, depth = 0;
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
  }
  // 設計座標(0〜68)の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (over && !T.d[y * S + x]) continue;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // o: tex(明るさ,x,y,a,b) / alt(x,y,a,b)=別の色段階 / b=明るさ補正 / g=ざらつき / over=下地がある所だけ
  function tint(r, v, lx, ly, x, y, a, b, o) {
    v += (o.b || 0) + (vn(x * 0.31, y * 0.31) - 0.5) * (o.g === undefined ? 0.09 : o.g);
    if (o.tex) v = o.tex(v, lx, ly, a, b);
    return shade((o.alt && o.alt(lx, ly, a, b)) || r, v, x, y);
  }
  function ell(cx, cy, rx, ry, spec, o = {}) {
    const r = R(spec);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, w = (ly - cy) / ry, d = u * u + w * w;
      return d > 1 ? 0 : tint(r, lt(u, w, Math.sqrt(1 - d)), lx, ly, x, y, u, w, o);
    }, o.over);
  }
  // 太さが変わる曲がった筒。a=根元からの位置0〜1, b=左右-1〜1
  function tube(pts, r0, r1, spec, o = {}) {
    const r = R(spec), m = pts.length - 1, M = Math.max(r0, r1);
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - M, b - M, e + M, f + M, (lx, ly, x, y) => {
      let best = 1, u = 0, w = 0, at = 0, side = 1;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((lx - p[0]) * dx + (ly - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * (k + t) / m;
        const ox = (lx - p[0] - t * dx) / rr, oy = (ly - p[1] - t * dy) / rr, d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; at = (k + t) / m; side = dx * oy - dy * ox < 0 ? -1 : 1; }
      }
      return best < 1 ? tint(r, lt(u, w, Math.sqrt(1 - best)), lx, ly, x, y, at, side * Math.sqrt(best), o) : 0;
    }, o.over);
  }
  // 多角形。縁を bev の幅だけ丸めて陰影を付ける
  function poly(p, spec, o = {}) {
    const r = R(spec), bev = o.bev || 2.2;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        let t = ((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; nx = qx; ny = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 0.01, k = d < bev ? 1 - d / bev : 0;
      const u = (lx - mx) / hw, w = (ly - my) / hh;
      const v = lt(nx / d * k, ny / d * k, Math.sqrt(1 - k * k * 0.85)) - u * 0.07 - w * 0.11;
      return tint(r, v, lx, ly, x, y, u, w, o);
    }, o.over);
  }
  function line(x0, y0, x1, y1, col, w = 0.45, over) {
    const c = typeof col === "number" ? col : C(col), s = Math.max(1, Math.round(w * Z)), h = (s - 1) >> 1;
    const ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), bx = Math.round(x1 * Z), by = Math.round(y1 * Z);
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n) - h, y = Math.round(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        if (!over || T.d[(y + j) * S + x + i]) set(x + i, y + j, c);
      }
    }
  }
  function path(pts, col, w, over) { for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, w, over); }
  function dot(x, y, col, w = 0.45, h = w) {
    const c = typeof col === "number" ? col : C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) set(ax + i, ay + j, c);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  function ink(c) { return pack(20 + (c & 255) * 0.27, 9 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.27); }

  // 層を今の描画先へ重ねる。edge なら重なる下地に輪郭線を引く
  function comp(L, dx, dy, edge) {
    const d = L.d;
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x, c = d[i];
        if (c) set(x + dx, y + dy, c);
        else if (edge && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) {
          const u = T.d[(y + dy) * S + x + dx];
          if (u) set(x + dx, y + dy, ink(u));
        }
      }
    }
  }
  function draw(L, fn) { const prev = T; T = L; fn(); T = prev; }
  function scratch(fn, done) {
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    clearLayer(L);
    draw(L, fn);
    done(L);
    depth--;
  }
  function part(fn, edge = true) { scratch(fn, L => comp(L, 0, 0, edge)); }
  function layer(key, fn) {
    if (!cache[key]) { cache[key] = newLayer(); draw(cache[key], fn); }
    return cache[key];
  }
  // 一度だけ描いて使い回す部品。dx,dy は設計座標のずれ
  function use(key, fn, dx = 0, dy = 0, edge = true) { comp(layer(key, fn), Math.round(dx * Z), Math.round(dy * Z), edge); }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }
  function glint(x, y, col, w = 0.8, h = w) {
    const c = C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) pdot(ax + i, ay + j, c);
  }
  function spark(x, y, r, col = "i") {
    const a = Math.round(x * Z), b = Math.round(y * Z), n = Math.round(r * Z * 1.25), c = C(col), w = C("W");
    for (let k = 0; k <= n; k++) {
      const q = k <= n * 0.55 ? w : c;
      pdot(a - k, b, q); pdot(a + k, b, q); pdot(a, b - k, q); pdot(a, b + k, q);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) { pdot(a + i, b + j, w); if (n > 3) pdot(a + i * 2, b + j * 2, c); }
  }
  // つやのある目。shut なら閉じる
  function eye(x, y, shut, rx = 1.2, ry = 1.6) {
    if (shut) { path([[x - rx - 0.3, y - 0.1], [x, y + 0.6], [x + rx + 0.3, y - 0.1]], "K", 0.55); return; }
    ell(x, y, rx, ry, "K1", { b: -0.25, g: 0 });
    dot(x - rx * 0.35, y - ry * 0.4, "W", rx * 0.6);
    dot(x + rx * 0.4, y + ry * 0.45, "M", 0.45);
  }

  function finish() {
    const fb = F.d;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) { data[i] = fb[i]; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const ice = (v, x, y) => v + (Math.sin((x * 0.8 + y) * 1.3 + vn(x * 0.3, y * 0.3) * 4) > 0.86 ? 0.22 : 0) + (h2(x * 3 | 0, y * 3 | 0) > 0.96 ? 0.25 : 0);
  const coat = (v, x, y) => v + (vn(x * 1.2, y * 1.2) - 0.5) * 0.14;
  function swan() {
    part(() => {
      poly([[33, 48], [61, 48], [59, 61], [35, 61]], "CDE", { bev: 3, tex: ice });
      poly([[33, 46.6], [62, 46.6], [61.6, 50], [33.4, 50]], "DEE", { bev: 1, b: 0.06 });
      path([[38, 51], [40, 54], [43, 58]], "W", 0.45, true); path([[41, 51], [44, 55]], "W", 0.45, true); path([[53, 52], [55, 55], [56, 58]], "B", 0.45, true);
      line(36, 59, 58, 59, "C", 0.45, true);
    });
    part(() => {
      poly([[50, 36], [56, 26], [59, 28], [62, 27], [59, 33], [62, 36], [57, 40]], "CDEEW", { bev: 1.6, tex: ice });
      line(52, 36, 57, 27.4, "W", 0.45, true); line(54, 38, 60, 34, "C", 0.45, true);
    });
    part(() => { ell(48, 40, 12, 8, "CDEEW", { tex: ice }); });
    part(() => {
      const neck = bez([41, 39], [33, 30], [50, 24], [46, 15], 18);
      tube(neck, 4, 2.6, "CDEEW", { tex: ice });
      path(neck.slice(2, -2).map(q => [q[0] - 1.4, q[1] - 0.4]), "W", 0.4, true);
      ell(44.5, 14, 4.1, 3.7, "CDEEW", { tex: ice });
    });
    part(() => { poly([[42, 13], [35, 17], [42, 18]], "BCD", { bev: 1 }); line(36, 16.8, 42, 15.6, "A", 0.4, true); });
    ell(44.6, 13.2, 1, 0.9, "A"); dot(44.2, 12.8, "W", 0.45);
    part(() => {
      poly([[45, 37], [52, 31], [60, 30], [58, 35], [60, 37], [56, 39], [57, 42], [50, 44], [45, 42]], "DEW", { bev: 1.6, tex: ice });
      for (const [a, b] of [[[48, 38], [58, 31.6]], [[49, 40], [58, 36]], [[49, 42], [55.6, 40]]]) { path([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.6], b], "C", 0.45, true); line(a[0], a[1] - 0.9, b[0], b[1] - 0.6, "W", 0.4, true); }
    });
  }
  function boots() {
    part(() => {
      tube([[12, 47], [10, 57]], 4.1, 3.1, "!$%&", { tex: coat }); tube([[22, 47], [25, 57]], 4.1, 3.1, "!$%&", { tex: coat });
      tube([[10, 58], [8, 60]], 3.1, 2.5, "pqrs"); tube([[8, 60], [7, 60]], 2.3, 2.3, "pqrs"); tube([[25, 58], [28, 60]], 3.1, 2.5, "pqrs");
      for (const x of [10, 25]) { line(x - 3, 56.4, x + 3, 56.4, "n", 0.8, true); line(x - 1, 58, x + 1.6, 59.4, "t", 0.45, true); }
    });
  }
  function mallet(mx, my) {
    part(() => {
      tube([[mx + 2, my], [mx + 8, my - 3]], 1.4, 1.4, "rstm");
      poly([[mx + 5, my - 9], [mx + 11, my - 7], [mx + 9, my + 1], [mx + 3, my - 1]], "qrstt", { bev: 1.8, tex: (v, x, y) => v + (Math.sin(x * 4 + vn(x, y * 0.4) * 5) > 0.6 ? -0.2 : 0) });
      line(mx + 4.4, my - 6, mx + 10.4, my - 4, "m", 0.45, true);
    });
  }
  function coatBody() {
    part(() => {
      poly([[11, 31], [25, 31], [29, 48], [8, 48]], "12345", { bev: 4, tex: coat });
      line(18, 32, 18, 47, "1", 0.45, true); line(18.9, 32, 18.9, 47, "n", 0.45, true);
      for (let y = 34; y < 46; y += 3.6) dot(19, y, "o", 0.8);
      for (const x of [12.4, 24.4]) { line(x - 2.4, 40, x + 2.4, 40, "1", 0.45, true); line(x - 2.4, 40.8, x + 2.4, 40.8, "5", 0.4, true); }
      poly([[8, 45.6], [30, 45.6], [30, 49.4], [8, 49.4]], "klmn", { bev: 1.2, g: 0.5 });
      for (let x = 9; x < 30; x += 1.4) line(x, 46.4, x - 0.4, 48.8, x % 2.8 < 1.4 ? "o" : "l", 0.4, true);
    });
  }
  function head() {
    part(() => { ell(19, 21, 12, 12, "12345", { tex: coat }); path(bez([9, 22], [8, 12], [18, 9], [26, 12], 14), "5", 0.45, true); });
    part(() => {
      ell(21, 22, 9.6, 9.6, "klmnW", { g: 0.4 });
      for (let k = 0; k < 56; k++) { const a = k / 56 * TAU, r = 8.6 + h2(k, 2); line(21 + Math.cos(a) * r, 22 + Math.sin(a) * r, 21 + Math.cos(a + 0.12) * (r + 2), 22 + Math.sin(a + 0.12) * (r + 2), k % 3 === 0 ? "W" : k % 3 === 1 ? "n" : "l", 0.45); }
    });
    part(() => { ell(22, 23, 7.1, 7.1, "XYZ0", { g: 0.03 }); });
    path([[19.4, 19.6], [21, 19], [23, 20]], "q", 0.55); path([[24.6, 19.6], [26.4, 19.2], [28, 20.2]], "q", 0.55);
    ell(18.6, 26, 1.4, 0.9, "89", { over: true }); ell(27.8, 26, 1.1, 0.8, "89", { over: true });
    path([[23, 27.6], [24.6, 28.4], [26.4, 27.6]], "V", 0.55);
    dot(25.6, 25, "X", 0.8, 0.45);
  }
  function chisel(push) {
    part(() => {
      tube([[28 + push, 36], [39 + push, 39]], 1.2, 1.1, "MNOPW"); tube([[28 + push, 36], [32 + push, 37]], 2, 2, "rst");
      line(33 + push, 36.6, 38 + push, 38, "W", 0.4, true); line(32 + push, 35.4, 31.4 + push, 39, "m", 0.45, true);
    });
  }
  function frontArm(bob, push) {
    part(() => {
      tube([[22, 34 + bob], [24, 43], [30 + push, 37]], 4.1, 3.1, "2345", { tex: coat });
      ell(31 + push, 37, 3.5, 3.5, "pqrs");
      line(28.6 + push, 39.4, 29.4 + push, 34.6, "n", 0.8, true);
      for (let k = -1; k <= 1; k++) line(30.6 + push, 37 + k * 1.3, 33.6 + push, 37.4 + k * 1.3, "q", 0.4, true);
    });
  }
  function scene(f, p) {
    const t = f % 12;
    const wind = t < 7 ? t / 7 : t < 9 ? 1 - (t - 6) / 2 : 0;
    const hit = t === 8 || t === 9, bob = hit ? 1 : 0, push = hit ? 2 : 0;
    use("swan", swan);
    use("boots", boots);
    const mx = 13 - Math.round(wind * 6), my = 34 - Math.round(wind * 15);
    use("mal" + mx + "," + my, () => mallet(mx, my));
    use("arm" + t, () => part(() => {
      tube([[13, 34 + bob], [7 + wind * 2, 40 - wind * 6], [mx + 2, my + 1]], 4.1, 3.1, "1234", { tex: coat });
      ell(mx + 2, my, 3.3, 3.3, "pqrs");
      for (let k = -1; k <= 1; k++) line(mx + 0.6, my + k * 1.2, mx + 3.6, my + 0.6 + k * 1.2, "q", 0.4, true);
    }));
    use("coat", coatBody, 0, bob);
    use("head", head, 0, bob);
    for (const x of [21, 26]) {
      if (f % 48 > 44) path([[x - 1, 23 + bob], [x, 23.6 + bob], [x + 1.2, 23 + bob]], "K", 0.55);
      else eye(x + 0.4, 23 + bob, false, 1, 1.5);
    }
    use("chisel" + push, () => chisel(push));
    use("front" + bob, () => frontArm(bob, push));
    if (t >= 8) {
      const d = t - 7;
      for (const [vx, vy, c] of [[-1.5, -3, "W"], [0.5, -3.6, "E"], [2, -2, "W"], [-0.5, 2, "E"], [1.5, 1.6, "D"], [-2.6, -0.8, "D"], [1, -1.4, "E"]]) {
        const x = 38 + vx * d * 1.6, yy = 39 + vy * d + d * d * 0.35;
        glint(x, yy, "C", 1.6); glint(x - 0.4, yy - 0.4, c, 0.8);
      }
      if (hit) spark(38, 39, t === 8 ? 4 : 2, "E");
    }
    const s = [[54, 20], [58, 44], [33, 12], [56, 12]][Math.floor(f / 12)];
    if (t < 6) spark(s[0], s[1], t < 3 ? 2 : 1, "D");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clearLayer(F);
    post.length = 0;
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return ice_sculptor_hi;
},
function(){
const astronomer_scholar_hi = (() => {
  // 天文学者　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = {};
  for (const h of ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ")) {
    const n = parseInt(h.slice(1), 16);
    HEX[h[0]] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(k) { const c = HEX[k]; return pack(c[0], c[1], c[2]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // パレット文字の並び(暗→明)から、影とハイライトを足した20段階を作る
  const ramps = {};
  function R(spec) {
    if (ramps[spec]) return ramps[spec];
    const a = spec.split("").map(k => HEX[k]);
    const blend = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t);
    const src = [blend(a[0], [34, 12, 48], 0.42), ...a, blend(a[a.length - 1], [255, 250, 226], 0.45)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      const c = blend(src[k], src[k + 1], f - k);
      out[i] = pack(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    }
    return (ramps[spec] = out);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function shade(r, v, x, y) {
    const k = Math.floor(v * 19 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.1);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const F = newLayer(), pool = [], cache = {}, post = [];
  let T = F, depth = 0;
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
  }
  // 設計座標(0〜68)の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (over && !T.d[y * S + x]) continue;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // o: tex(明るさ,x,y,a,b) / alt(x,y,a,b)=別の色段階 / b=明るさ補正 / g=ざらつき / over=下地がある所だけ
  function tint(r, v, lx, ly, x, y, a, b, o) {
    v += (o.b || 0) + (vn(x * 0.31, y * 0.31) - 0.5) * (o.g === undefined ? 0.09 : o.g);
    if (o.tex) v = o.tex(v, lx, ly, a, b);
    return shade((o.alt && o.alt(lx, ly, a, b)) || r, v, x, y);
  }
  function ell(cx, cy, rx, ry, spec, o = {}) {
    const r = R(spec);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, w = (ly - cy) / ry, d = u * u + w * w;
      return d > 1 ? 0 : tint(r, lt(u, w, Math.sqrt(1 - d)), lx, ly, x, y, u, w, o);
    }, o.over);
  }
  // 太さが変わる曲がった筒。a=根元からの位置0〜1, b=左右-1〜1
  function tube(pts, r0, r1, spec, o = {}) {
    const r = R(spec), m = pts.length - 1, M = Math.max(r0, r1);
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - M, b - M, e + M, f + M, (lx, ly, x, y) => {
      let best = 1, u = 0, w = 0, at = 0, side = 1;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((lx - p[0]) * dx + (ly - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * (k + t) / m;
        const ox = (lx - p[0] - t * dx) / rr, oy = (ly - p[1] - t * dy) / rr, d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; at = (k + t) / m; side = dx * oy - dy * ox < 0 ? -1 : 1; }
      }
      return best < 1 ? tint(r, lt(u, w, Math.sqrt(1 - best)), lx, ly, x, y, at, side * Math.sqrt(best), o) : 0;
    }, o.over);
  }
  // 多角形。縁を bev の幅だけ丸めて陰影を付ける
  function poly(p, spec, o = {}) {
    const r = R(spec), bev = o.bev || 2.2;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        let t = ((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; nx = qx; ny = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 0.01, k = d < bev ? 1 - d / bev : 0;
      const u = (lx - mx) / hw, w = (ly - my) / hh;
      const v = lt(nx / d * k, ny / d * k, Math.sqrt(1 - k * k * 0.85)) - u * 0.07 - w * 0.11;
      return tint(r, v, lx, ly, x, y, u, w, o);
    }, o.over);
  }
  function line(x0, y0, x1, y1, col, w = 0.45, over) {
    const c = typeof col === "number" ? col : C(col), s = Math.max(1, Math.round(w * Z)), h = (s - 1) >> 1;
    const ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), bx = Math.round(x1 * Z), by = Math.round(y1 * Z);
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n) - h, y = Math.round(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        if (!over || T.d[(y + j) * S + x + i]) set(x + i, y + j, c);
      }
    }
  }
  function path(pts, col, w, over) { for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, w, over); }
  function dot(x, y, col, w = 0.45, h = w) {
    const c = typeof col === "number" ? col : C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) set(ax + i, ay + j, c);
  }
  // 楕円の中に短い筆跡を散らす(毛並み・質感)
  function strokes(n, cx, cy, rx, ry, len, ang, cols, seed = 1, w = 0.4) {
    for (let k = 0; k < n; k++) {
      const a = h2(k, seed) * TAU, q = Math.sqrt(h2(k, seed + 7));
      const x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q;
      const d = typeof ang === "function" ? ang(x, y) : ang, l = len * (0.6 + h2(k, seed + 3) * 0.8);
      line(x, y, x + Math.cos(d) * l, y + Math.sin(d) * l, cols[k % cols.length], w, true);
    }
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  function ink(c) { return pack(20 + (c & 255) * 0.27, 9 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.27); }

  // 層を今の描画先へ重ねる。edge なら重なる下地に輪郭線を引く
  function comp(L, dx, dy, edge) {
    const d = L.d;
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x, c = d[i];
        if (c) set(x + dx, y + dy, c);
        else if (edge && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) {
          const u = T.d[(y + dy) * S + x + dx];
          if (u) set(x + dx, y + dy, ink(u));
        }
      }
    }
  }
  function draw(L, fn) { const prev = T; T = L; fn(); T = prev; }
  function scratch(fn, done) {
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    clearLayer(L);
    draw(L, fn);
    done(L);
    depth--;
  }
  function part(fn, edge = true) { scratch(fn, L => comp(L, 0, 0, edge)); }
  function layer(key, fn) {
    if (!cache[key]) { cache[key] = newLayer(); draw(cache[key], fn); }
    return cache[key];
  }
  // 一度だけ描いて使い回す部品。dx,dy は設計座標のずれ
  function use(key, fn, dx = 0, dy = 0, edge = true) { comp(layer(key, fn), Math.round(dx * Z), Math.round(dy * Z), edge); }
  // 支点(cx,cy)まわりの回転 a・伸縮 sx,sy と移動 dx,dy
  function xf(L, o, edge = true) {
    const a = o.a || 0, sx = o.sx || 1, sy = o.sy || 1, cx = o.cx * Z, cy = o.cy * Z;
    const tx = Math.round((o.dx || 0) * Z), ty = Math.round((o.dy || 0) * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? L.x1 + 1 : L.x0) - cx) * sx, py = ((k & 2 ? L.y1 + 1 : L.y0) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    scratch(() => {
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const px = x + 0.5 - cx - tx, py = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (px * ca + py * sa) / sx), v = Math.floor(cy + (py * ca - px * sa) / sy);
        if (u >= L.x0 && u <= L.x1 && v >= L.y0 && v <= L.y1 && L.d[v * S + u]) set(x, y, L.d[v * S + u]);
      }
    }, M => comp(M, 0, 0, edge));
  }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }
  function glint(x, y, col, w = 0.8, h = w) {
    const c = C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) pdot(ax + i, ay + j, c);
  }
  function spark(x, y, r, col = "i") {
    const a = Math.round(x * Z), b = Math.round(y * Z), n = Math.round(r * Z * 1.25), c = C(col), w = C("W");
    for (let k = 0; k <= n; k++) {
      const q = k <= n * 0.55 ? w : c;
      pdot(a - k, b, q); pdot(a + k, b, q); pdot(a, b - k, q); pdot(a, b + k, q);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) { pdot(a + i, b + j, w); if (n > 3) pdot(a + i * 2, b + j * 2, c); }
  }
  // つやのある目。shut なら閉じる
  function eye(x, y, shut, rx = 1.2, ry = 1.6) {
    if (shut) { path([[x - rx - 0.3, y - 0.1], [x, y + 0.6], [x + rx + 0.3, y - 0.1]], "K", 0.55); return; }
    ell(x, y, rx, ry, "K1", { b: -0.25, g: 0 });
    dot(x - rx * 0.35, y - ry * 0.4, "W", rx * 0.6);
    dot(x + rx * 0.4, y + ry * 0.45, "M", 0.45);
  }

  function finish() {
    const fb = F.d;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) { data[i] = fb[i]; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  const velvet = (v, x, y) => v + (vn(x * 0.7, y * 0.35) - 0.5) * 0.18;
  function star(x, y) {
    line(x - 1.2, y, x + 1.2, y, "h", 0.45, true); line(x, y - 1.2, x, y + 1.2, "h", 0.45, true); dot(x, y, "j", 0.8);
  }
  function celestial(type) {
    if (type === "star") {
      part(() => {
        poly([[20, 15.2], [21.6, 18.8], [24.8, 20], [21.6, 21.6], [20, 24.8], [18.4, 21.6], [15.2, 20], [18.4, 18.8]], "hij", { bev: 1.4 });
        ell(20, 20.2, 1.3, 1.3, "joo", { b: 0.2 });
      });
    } else if (type === "planet") {
      part(() => {
        ell(20, 20, 4.1, 4.1, "bcde", { tex: (v, x, y) => v + (Math.sin(y * 3 + Math.sin(x * 0.8)) > 0.4 ? -0.18 : 0.04) });
        path([[16.6, 21], [20, 21.4], [23.4, 20]], "m", 0.45, true);
      });
      path(bez([15, 22], [15, 23.4], [25, 19.6], [25, 18], 14), "i", 0.55);
    } else {
      part(() => {
        ell(20, 20, 3.7, 3.7, "BCDE", { g: 0.3 });
        for (const [x, y, r] of [[21, 20, 1.1], [18.8, 21.4, 0.8], [19, 18.4, 0.6]]) { ell(x, y, r, r, "Bx", { over: true }); }
      });
    }
  }
  function shoes() {
    part(() => { for (const x of [24, 39]) { ell(x, 60, 4.6, 2.3, "pqrs"); line(x - 2.6, 59, x + 0.6, 58.6, "t", 0.45, true); ell(x, 58.6, 1, 0.8, "hij"); } });
  }
  function robe(sway, bob) {
    part(() => {
      poly([[23, 34 + bob], [39, 34 + bob], [44, 46], [47 + sway, 59], [38 + sway, 61], [31 + sway, 58], [23 + sway, 61], [15 + sway, 59], [18, 46]], "!$%&", { bev: 5, tex: velvet });
      for (const [a, b] of [[25, 20], [37, 42]]) path([[a, 47], [(a + b) / 2 + sway * 0.6, 53], [b + sway, 60]], "!", 0.8, true);
      path([[31, 36], [31 + sway * 0.5, 47], [31 + sway, 57]], "i", 0.55, true); path([[32, 36], [32 + sway * 0.5, 47], [32 + sway, 57]], "g", 0.4, true);
      path([[16 + sway, 58], [23 + sway, 60], [31 + sway, 57], [38 + sway, 60], [46 + sway, 58]], "h", 0.45, true);
      for (const [x, y] of [[23, 45], [39 + sway, 52], [24 + sway, 55], [39, 41]]) star(x, y);
      for (const [x, y] of [[27, 40], [20 + sway, 52], [36 + sway, 56], [42 + sway, 57], [27 + sway, 50]]) dot(x, y, "j", 0.45);
      poly([[22, 46], [41, 46], [41, 48.2], [22, 48.2]], "ghij", { bev: 0.8 });
      ell(31.5, 47, 1.4, 1.4, "hij");
    });
  }
  function backArm(bob) { part(() => { tube([[25, 37 + bob], [31, 45], [44, 35]], 3.7, 3.1, "!$%&", { tex: velvet }); }); }
  function head() {
    part(() => { ell(29, 26, 11, 10, "XYZ0", { g: 0.03 }); });
    part(() => {
      ell(20, 27, 4.1, 7.1, "MNOP");
      strokes(30, 20, 27, 3.6, 6.4, 2.2, 1.75, ["P", "O", "M", "W"], 3);
      poly([[24, 33], [30, 33.6], [36, 32], [35.4, 37], [34, 40], [30, 43], [26, 39]], "NOPW", { bev: 1.6 });
      for (let k = 0; k < 18; k++) { const x = 25 + k * 0.6, y = 34 + h2(k, 4) * 2; path([[x, y], [x + 0.4, y + 2.4], [x + (30 - x) * 0.4, y + 3 + h2(k, 5) * 3]], k % 3 === 0 ? "W" : k % 3 === 1 ? "N" : "O", 0.4, true); }
    });
    ell(33.4, 30.4, 1.8, 1.4, "XYZ");
    path([[28, 32], [31, 32.6], [33.6, 31.8], [36.4, 32.2], [38.4, 31]], "O", 0.8);
    ell(25.6, 30, 1.6, 1, "89", { over: true }); ell(40, 29.4, 1, 0.9, "89", { over: true });
    path([[25, 21.4], [28, 20.6], [30.6, 21.4]], "N", 0.55); path([[34.6, 21.4], [37, 20.6], [39.6, 21.4]], "N", 0.55);
    for (const x of [28, 37]) {
      part(() => { ell(x, 26, 4.1, 4.1, "fghij"); ell(x, 26, 2.9, 2.9, "DE", { b: 0.1, g: 0 }); });
    }
    line(32, 25.6, 33, 25.6, "h", 0.55);
  }
  function hat(sway) {
    part(() => {
      ell(29, 19, 14.2, 3.1, "!$%&", { tex: velvet });
      poly([[19, 19], [22, 14], [24, 10], [23, 6.6], [21 - sway, 4], [26, 4.6], [31, 8], [35, 13], [39, 19]], "!$%&", { bev: 3.4, tex: velvet });
      path([[19, 17.8], [29, 18.6], [39, 17.8]], "h", 0.8, true); path([[19, 17], [29, 17.8], [39, 17]], "j", 0.4, true);
      star(28, 13); dot(32.6, 15, "j", 0.45); dot(25, 8.4, "j", 0.45);
      ell(21 - sway, 4.4, 1.4, 1.4, "hij");
    });
  }
  function scope() {
    part(() => {
      const brass = (v, x, y) => v + (Math.sin((x * 0.45 + y * 0.9) * 3.4) > 0.8 ? 0.16 : 0);
      tube([[40, 27], [49, 23]], 2.5, 2.9, "fghij", { tex: brass });
      tube([[49, 23], [57, 19]], 3.5, 3.9, "fghij", { tex: brass });
      for (const [x, y, r] of [[49, 23, 3.4], [55, 20, 3.8], [42, 26.2, 2.6]]) { line(x - r * 0.44, y - r * 0.9, x + r * 0.44, y + r * 0.9, "f", 0.8, true); line(x - r * 0.44 - 0.8, y - r * 0.9, x + r * 0.44 - 0.8, y + r * 0.9, "j", 0.4, true); }
      line(44, 23.6, 53, 19.2, "o", 0.4, true);
      ell(57.5, 19, 1.8, 3.2, "BCDE"); dot(57, 17.6, "W", 0.45, 1.2);
    });
  }
  function frontArm(bob) {
    part(() => {
      tube([[38, 39 + bob], [46, 38], [47, 28]], 3.7, 2.9, "!$%&", { tex: velvet });
      path([[43.6, 29], [47, 30], [50, 29]], "h", 0.8, true);
      ell(47, 26, 3.1, 3.1, "XYZ0");
      for (let k = -1; k <= 1; k++) line(45.4, 26 + k * 1.1, 48.4, 25.4 + k * 1.1, "V", 0.4, true);
    });
  }
  function scene(f, p) {
    const sway = Math.round(Math.sin(p * 2) * 1.5), y = f % 24 < 12 ? 0 : 1;
    const orbit = [[0, "planet"], [TAU * 0.25, "star"], [TAU * 0.5, "moon"], [TAU * 0.75, "star"]].map(([o, type]) => {
      const a = p + o;
      return { x: 32 + Math.cos(a) * 21, y: 14 + Math.sin(a) * 6, front: Math.sin(a) > 0, type };
    });
    const body = o => xf(layer(o.type, () => celestial(o.type)), { cx: 20, cy: 20, dx: o.x - 20, dy: o.y - 20 });
    for (let k = 0; k < 60; k += 2) { const a = k / 60 * TAU; glint(32 + Math.cos(a) * 21, 14 + Math.sin(a) * 6, "g", 0.45); }
    orbit.filter(o => !o.front).forEach(body);
    use("shoes", shoes);
    use("robe" + sway + y, () => robe(sway, y));
    use("back" + y, () => backArm(y));
    use("head", head, 0, y);
    for (const x of [28, 37]) {
      if (f % 48 > 44) path([[x - 1.2, 26 + y], [x, 26.6 + y], [x + 1.2, 26 + y]], "K", 0.55);
      else eye(x + 0.2, 26.2 + y, false, 1, 1.5);
      line(x - 2, 25 + y, x - 0.8, 23.8 + y, "W", 0.45);
    }
    use("hat" + sway, () => hat(sway), 0, y);
    use("scope", scope);
    use("front" + y, () => frontArm(y));
    orbit.filter(o => o.front).forEach(body);
    if (f % 16 < 8) spark(f % 48 < 16 ? 60 : f % 48 < 32 ? 9 : 54, f % 48 < 16 ? 32 : f % 48 < 32 ? 38 : 44, f % 16 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clearLayer(F);
    post.length = 0;
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return astronomer_scholar_hi;
},
function(){
const tsuchinoko_hi = (() => {
  // ツチノコ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = {};
  for (const h of ("K251728 16e0f1e 2a3162a 3d02432 4ec4a3c 5ff7a62 a8a3410 bbd5414 ce8781c dff9c32 effc265 " +
    "f8a5a14 gc8881e hf2b632 iffd95a jfff29c kb98a5e ldcb481 mf0d3a2 nfbe9c4 offf8e4 " +
    "p3a1c1a q5c2e20 r83461f sad6a2e td2944a u174a33 v23703a w3a9a3c x6cc444 yb4e668 " +
    "A1c2f6b B27559c C3488cc D62bdea Eb6ecff F3a1a52 G622a7e H8e44a8 Ibb70cc Je6aef0 " +
    "L4a4a66 M74788f Na6acbe Od4d9e4 Pf6f7fb Wffffff Q1b1422 R2a2233 S3b3248 T544a64 U756a86 " +
    "Va85a44 Xd4855c Yefae7e Zffcfa2 0ffe8cc 6b8405e 7e8708a 8ff9cae 9ffccd4 " +
    "z45203c (6a344e )8f4c64 *b47080 [4a1a18 ]70281f {983a28 }bc5436 ^da7a4c !141a3c $222c5c %33447f &4d63a6").split(" ")) {
    const n = parseInt(h.slice(1), 16);
    HEX[h[0]] = [n >> 16, (n >> 8) & 255, n & 255];
  }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(k) { const c = HEX[k]; return pack(c[0], c[1], c[2]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // パレット文字の並び(暗→明)から、影とハイライトを足した20段階を作る
  const ramps = {};
  function R(spec) {
    if (ramps[spec]) return ramps[spec];
    const a = spec.split("").map(k => HEX[k]);
    const blend = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t);
    const src = [blend(a[0], [34, 12, 48], 0.42), ...a, blend(a[a.length - 1], [255, 250, 226], 0.45)];
    const out = new Uint32Array(20);
    for (let i = 0; i < 20; i++) {
      const f = i / 19 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      const c = blend(src[k], src[k + 1], f - k);
      out[i] = pack(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5);
    }
    return (ramps[spec] = out);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function shade(r, v, x, y) {
    const k = Math.floor(v * 19 + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.1);
    return r[k < 0 ? 0 : k > 19 ? 19 : k];
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25); }

  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const F = newLayer(), pool = [], cache = {}, post = [];
  let T = F, depth = 0;
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
  }
  // 設計座標(0〜68)の範囲を1画素ずつ塗る
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (over && !T.d[y * S + x]) continue;
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // o: tex(明るさ,x,y,a,b) / alt(x,y,a,b)=別の色段階 / b=明るさ補正 / g=ざらつき / over=下地がある所だけ
  function tint(r, v, lx, ly, x, y, a, b, o) {
    v += (o.b || 0) + (vn(x * 0.31, y * 0.31) - 0.5) * (o.g === undefined ? 0.09 : o.g);
    if (o.tex) v = o.tex(v, lx, ly, a, b);
    return shade((o.alt && o.alt(lx, ly, a, b)) || r, v, x, y);
  }
  function ell(cx, cy, rx, ry, spec, o = {}) {
    const r = R(spec);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, w = (ly - cy) / ry, d = u * u + w * w;
      return d > 1 ? 0 : tint(r, lt(u, w, Math.sqrt(1 - d)), lx, ly, x, y, u, w, o);
    }, o.over);
  }
  // 太さが変わる曲がった筒。a=根元からの位置0〜1, b=左右-1〜1
  function tube(pts, r0, r1, spec, o = {}) {
    const r = R(spec), m = pts.length - 1, M = Math.max(r0, r1);
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - M, b - M, e + M, f + M, (lx, ly, x, y) => {
      let best = 1, u = 0, w = 0, at = 0, side = 1;
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[k + 1], dx = q[0] - p[0], dy = q[1] - p[1];
        let t = ((lx - p[0]) * dx + (ly - p[1]) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const rr = r0 + (r1 - r0) * (k + t) / m;
        const ox = (lx - p[0] - t * dx) / rr, oy = (ly - p[1] - t * dy) / rr, d = ox * ox + oy * oy;
        if (d < best) { best = d; u = ox; w = oy; at = (k + t) / m; side = dx * oy - dy * ox < 0 ? -1 : 1; }
      }
      return best < 1 ? tint(r, lt(u, w, Math.sqrt(1 - best)), lx, ly, x, y, at, side * Math.sqrt(best), o) : 0;
    }, o.over);
  }
  // 多角形。縁を bev の幅だけ丸めて陰影を付ける
  function poly(p, spec, o = {}) {
    const r = R(spec), bev = o.bev || 2.2;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        let t = ((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; nx = qx; ny = qy; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best) || 0.01, k = d < bev ? 1 - d / bev : 0;
      const u = (lx - mx) / hw, w = (ly - my) / hh;
      const v = lt(nx / d * k, ny / d * k, Math.sqrt(1 - k * k * 0.85)) - u * 0.07 - w * 0.11;
      return tint(r, v, lx, ly, x, y, u, w, o);
    }, o.over);
  }
  function line(x0, y0, x1, y1, col, w = 0.45, over) {
    const c = typeof col === "number" ? col : C(col), s = Math.max(1, Math.round(w * Z)), h = (s - 1) >> 1;
    const ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), bx = Math.round(x1 * Z), by = Math.round(y1 * Z);
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n) - h, y = Math.round(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
        if (!over || T.d[(y + j) * S + x + i]) set(x + i, y + j, c);
      }
    }
  }
  function path(pts, col, w, over) { for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, w, over); }
  function dot(x, y, col, w = 0.45, h = w) {
    const c = typeof col === "number" ? col : C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) set(ax + i, ay + j, c);
  }
  function bez(a, b, c, d, n = 12) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      out.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return out;
  }
  function ink(c) { return pack(20 + (c & 255) * 0.27, 9 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.27); }

  // 層を今の描画先へ重ねる。edge なら重なる下地に輪郭線を引く
  function comp(L, dx, dy, edge) {
    const d = L.d;
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x, c = d[i];
        if (c) set(x + dx, y + dy, c);
        else if (edge && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) {
          const u = T.d[(y + dy) * S + x + dx];
          if (u) set(x + dx, y + dy, ink(u));
        }
      }
    }
  }
  function draw(L, fn) { const prev = T; T = L; fn(); T = prev; }
  function scratch(fn, done) {
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    clearLayer(L);
    draw(L, fn);
    done(L);
    depth--;
  }
  function part(fn, edge = true) { scratch(fn, L => comp(L, 0, 0, edge)); }
  function layer(key, fn) {
    if (!cache[key]) { cache[key] = newLayer(); draw(cache[key], fn); }
    return cache[key];
  }
  // 一度だけ描いて使い回す部品。dx,dy は設計座標のずれ
  function use(key, fn, dx = 0, dy = 0, edge = true) { comp(layer(key, fn), Math.round(dx * Z), Math.round(dy * Z), edge); }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }
  function glint(x, y, col, w = 0.8, h = w) {
    const c = C(col), sw = Math.max(1, Math.round(w * Z)), sh = Math.max(1, Math.round(h * Z));
    const ax = Math.round(x * Z - sw / 2), ay = Math.round(y * Z - sh / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) pdot(ax + i, ay + j, c);
  }

  function finish() {
    const fb = F.d;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) { data[i] = fb[i]; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let k = 0; k < post.length; k += 2) data[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  // 菱形のうろこ
  const scaly = (v, x, y) => {
    const u = (x + y) / 3.2, w = (x - y) / 3.2, a = u - Math.floor(u), b = w - Math.floor(w);
    return v + (a < 0.14 || b < 0.14 ? -0.15 : a > 0.6 && b > 0.6 ? 0.1 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.1;
  };
  function grass() {
    part(() => {
      for (const [x, s] of [[8, 0], [34, 2], [57, 1]]) {
        poly([[x - 4, 62], [x - 3, 56 + s], [x - 1, 60], [x + 1, 54 + s], [x + 2, 60], [x + 5, 57 + s], [x + 4, 62]], "uvwx", { bev: 0.8 });
        line(x + 1, 55.4 + s, x + 1, 61, "y", 0.4, true); line(x - 2.8, 57 + s, x - 2, 61, "y", 0.4, true);
      }
      ell(20, 61, 2.6, 1.6, "LMN"); ell(47, 61, 2.1, 1.5, "klm");
    });
  }
  function body(sq, wig) {
    part(() => { tube(bez([48, 48], [56, 49], [58, 44 + wig], [62, 36 + wig * 2], 16), 4.1, 1, "pqrst", { tex: scaly }); });
    part(() => {
      tube([[24, 42 + sq], [36, 44 + wig * 0.6 + sq], [49, 47 + sq * 0.5]], 10 + sq * 0.5, 7, "pqrst", { tex: scaly });
      ell(37, 44 + wig * 0.5 + sq, 15 + sq, 13 - sq, "pqrstt", { tex: scaly });
      for (const [x, y] of [[31, 34], [40, 33], [48, 39]]) {
        ell(x, y + wig * 0.4 + sq, 3.7, 3.1, "pq", { over: true, tex: scaly });
        ell(x - 0.6, y + wig * 0.4 + sq - 0.6, 1.6, 1.3, "qr", { over: true });
      }
    });
    part(() => {
      tube([[24, 50 + sq], [36, 54 + wig * 0.4], [48, 52]], 4.1, 2.6, "klmn");
      for (let x = 27; x < 47; x += 3) { path([[x, 49], [x + 0.7, 53], [x, 58]], "k", 0.45, true); path([[x + 0.8, 49], [x + 1.5, 53], [x + 0.8, 58]], "n", 0.4, true); }
    });
  }
  function head(sq) {
    part(() => {
      ell(19, 34, 13, 11 - sq * 0.5, "pqrst", { tex: scaly });
      ell(19, 40, 10, 5, "klmn", { over: true });
      ell(23, 27, 3.1, 2.1, "pq", { over: true, tex: scaly });
      path(bez([9, 29], [12, 24], [20, 23], [27, 26], 14), "t", 0.45, true);
    });
  }
  function scene(f, p) {
    const t = f % 24;
    const air = t >= 8 && t < 20 ? Math.sin((t - 8) / 12 * Math.PI) : 0;
    const h = air * 13;
    const sq = (t >= 5 && t < 8) || (t >= 20 && t < 22) ? 2 : 0;
    const wig = Math.round(Math.sin(p * 4) * (air ? 1 : 2));
    const flick = t < 4 || (t >= 12 && t < 16);
    use("grass", grass);
    use("body" + sq + "," + wig, () => body(sq, wig), 0, -h);
    const hy = 34 + sq * 1.5 - (air ? 2 : 0) + Math.round(wig * 0.4) - h;
    use("head" + sq, () => head(sq), 0, hy - 34);
    for (const x of [13, 24]) {
      if (t >= 8 && t < 18) path([[x - 2.2, hy], [x, hy - 2], [x + 2.2, hy]], "K", 0.9);
      else { ell(x, hy - 1, 2.8, 3.4, "K1", { b: -0.2, g: 0 }); dot(x - 0.8, hy - 2.4, "W", 1.6); dot(x + 1, hy + 0.8, "n", 0.8); }
    }
    ell(9.6, hy + 3.8, 2, 1.2, "78", { over: true }); ell(28.4, hy + 3.8, 2, 1.2, "78", { over: true });
    dot(16.4, hy + 3.2, "p", 0.8); dot(21.2, hy + 3.2, "p", 0.8);
    path([[14, hy + 5], [15.6, hy + 6.6], [17.4, hy + 7.2], [21, hy + 7.2], [22.8, hy + 6.6], [24, hy + 5]], "p", 0.55);
    if (flick) part(() => {
      line(19, hy + 8, 19, hy + 11.6, "3", 0.9);
      line(18.6, hy + 11.4, 15.6, hy + 14.4, "3", 0.55); line(19.4, hy + 11.4, 22.4, hy + 14.4, "4", 0.55);
    }, false);
    if (t >= 20 || t < 2) {
      const d = t >= 20 ? t - 20 : t + 4;
      for (const s of [-1, 1]) { glint(36 + s * (20 + d), 56 - d / 2, "N", 1.2); glint(36 + s * (21 + d), 55.4 - d / 2, "O", 0.45); glint(36 + s * (18 + d), 58, "N"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clearLayer(F);
    post.length = 0;
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return tsuchinoko_hi;
},
function(){
const amabie_hi = (() => {
  // アマビエ　12fps・48コマ
  const UNIT = 72;
  const S = 164, N = 48, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const Z = 160 / UNIT;
  const PX = u => 82 + (u - 36) * Z, PY = v => 82 + (v - 36) * Z;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function C(h) { const n = parseInt(h.slice(h[0] === "#" ? 1 : 0), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function ramp(s, n = 14) {
    const src = s.split(" ").map(C), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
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
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.2, 0, 1);

  // 素材ごとの色段階（暗→明）
  const R = {
    red: ramp("3c0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8"),
    gold: ramp("4a2410 7a4312 b8741a e8a52a ffd04a fff29a fffbe0"),
    wood: ramp("2c1410 4a2418 6e3a22 955530 bd7a44 e0a868 f6cf98"),
    green: ramp("0a2c30 12463a 1d6b46 2f9a52 62c45a b5e87a e6fbb8"),
    blue: ramp("121540 1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff eefaff"),
    steel: ramp("221f36 3d4260 646c8c 949db8 c6cee0 eef2fa ffffff"),
    cream: ramp("6e5a58 a89078 cdb79a ead9bd fbf0d8 fffaf0 ffffff"),
    white: ramp("5f6488 949db8 c6cee0 dfe4f2 eef2fa ffffff"),
    pink: ramp("4e1640 8e2a5c c4487c ec6e9c ff9dba ffd0dc fff0f4"),
    purple: ramp("1e1238 35205c 553a94 7f60c8 ab8ee8 d8c4ff f2eaff"),
    teal: ramp("082a38 0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 f0fffb"),
    dark: ramp("0e0a14 161020 2c2438 463c56 665a78 8a7e9c"),
    skin: ramp("6a3030 a85a48 d8886a f4b48a ffd6ae ffe8cc"),
    hair: ramp("2a1008 4a2418 6e3a22 955530 bd7a44 e0a868 ffdca0")
  };
  // 質感（明るさのゆらぎ）
  const T = {
    soft: (u, v) => (vn(u * 0.35, v * 0.35) - 0.5) * 0.07,
    grain: (u, v) => (Math.sin(v * 3.3 + vn(u * 0.17, v * 0.6) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 0.3, v * 2.2) - 0.5) * 0.13,
    vgrain: (u, v) => (Math.sin(u * 3.3 + vn(u * 0.6, v * 0.17) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 2.2, v * 0.3) - 0.5) * 0.13,
    rock: (u, v, x, y) => (vn(u * 0.3, v * 0.3) - 0.5) * 0.26 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? -0.1 : 0),
    fur: (u, v, x, y) => (vn(x * 0.85, y * 0.24 + x * 0.1) - 0.5) * 0.24,
    brush: (u, v, x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 0.1,
    weave: (u, v, x, y) => ((x + y) & 2 ? 0.022 : -0.022) + (vn(u * 0.4, v * 0.4) - 0.5) * 0.06,
    speck: (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.88 ? -0.09 : h < 0.07 ? 0.08 : 0; },
    leather: (u, v, x, y) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.12 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.12
  };
  const M = (r, t = null, b = 0) => ({ r: typeof r === "string" ? R[r] || ramp(r) : r, t, b });

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const fb = mk(), scr = mk(), post = [];
  let cur = fb;
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur.d[y * S + x] = c;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0))), xb = Math.min(S - 3, Math.ceil(PX(u1)));
    const ya = Math.max(2, Math.floor(PY(v0))), yb = Math.min(S - 3, Math.ceil(PY(v1)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn(36 + (x + 0.5 - 82) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function sh(m, nx, ny, nz, u, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(nx, ny, nz, u, v, x, y);
    return pick(m.r, lt(nx, ny, nz) + m.b + (m.t ? m.t(u, v, x, y) : 0), x, y);
  }
  // 楕円球（a は傾き）
  function ell(cx, cy, rx, ry, m, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    scan(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, p = (du * c + dv * s) / rx, q = (dv * c - du * s) / ry, d = p * p + q * q;
      return d > 1 ? 0 : sh(m, p * c - q * s, p * s + q * c, Math.sqrt(1 - d), u, v, x, y);
    });
  }
  // 太さが変わる丸棒（行ごとに必要な幅だけ走査する）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, w = Math.max(r0, r1);
    const ya = Math.max(2, Math.floor(PY(Math.min(y0, y1) - w))), yb = Math.min(S - 3, Math.ceil(PY(Math.max(y0, y1) + w)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - w - y0) / dy, q = (v + w - y0) / dy;
        ta = cl(Math.min(p, q), 0, 1); tb = cl(Math.max(p, q), 0, 1);
      }
      const xa = Math.max(2, Math.floor(PX(Math.min(x0 + dx * ta, x0 + dx * tb) - w)));
      const xb = Math.min(S - 3, Math.ceil(PX(Math.max(x0 + dx * ta, x0 + dx * tb) + w)));
      for (let x = xa; x <= xb; x++) {
        const u = 36 + (x + 0.5 - 82) / Z;
        const k = cl(((u - x0) * dx + (v - y0) * dy) / l2, 0, 1), ex = u - x0 - k * dx, ey = v - y0 - k * dy;
        const r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey;
        if (d > r * r) continue;
        const c = sh(m, ex / r, ey / r, Math.sqrt(1 - d / (r * r)), u, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function line(pts, r, m) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, m);
  }
  // 縁が面取りされた多角形
  function poly(pts, m, bev = 1.8) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v) && u < (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        const dx = q[0] - p[0], dy = q[1] - p[1], k = cl(((u - p[0]) * dx + (v - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = p[0] + k * dx - u, ey = p[1] + k * dy - v, e = ex * ex + ey * ey;
        if (e < best) { best = e; ox = ex; oy = ey; }
      }
      if (!inside) return 0;
      const e = Math.sqrt(best);
      if (e >= bev || e === 0) return sh(m, 0, 0, 1, u, v, x, y);
      const k = (1 - e / bev) * 0.85 / e;
      return sh(m, ox * k, oy * k, Math.sqrt(1 - Math.min(0.9, (ox * ox + oy * oy) * k * k)), u, v, x, y);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const qx = Math.abs(u - cx) - w / 2 + r, qy = Math.abs(v - cy) - h / 2 + r;
      const e = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      if (e < 0) return 0;
      if (e >= bev) return sh(m, 0, 0, 1, u, v, x, y);
      let nx = qx > 0 ? qx : 0, ny = qy > 0 ? qy : 0;
      if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
      const k = (1 - e / bev) * 0.85 / Math.hypot(nx, ny);
      nx *= u < cx ? -k : k; ny *= v < cy ? -k : k;
      return sh(m, nx, ny, Math.sqrt(1 - Math.min(0.9, nx * nx + ny * ny)), u, v, x, y);
    });
  }
  // 縦向き・横向きの円柱
  function cylv(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (u - x0) / w * 2 - 1;
      return sh(m, n, 0, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  function cylh(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (v - y0) / h * 2 - 1;
      return sh(m, 0, n, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  // 輪（th は太さの割合）
  function ring(cx, cy, rx, ry, th, m) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, e = Math.hypot(p, q);
      if (e > 1 || e < 1 - th) return 0;
      const s = (e - 1 + th / 2) / (th / 2);
      return sh(m, p / e * s, q / e * s, Math.sqrt(1 - s * s), u, v, x, y);
    });
  }
  function dot(u, v, c, w = 1, h = w) {
    const x = Math.round(PX(u) - w / 2), y = Math.round(PY(v) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  // 1画素幅の細線
  function hair(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const ax = PX(pts[i - 1][0]), ay = PY(pts[i - 1][1]), bx = PX(pts[i][0]), by = PY(pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) set(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n), c);
    }
  }
  const ink = c => (0xff000000 | ((28 + ((c >> 16) & 255) * 0.24) << 16) | ((10 + ((c >> 8) & 255) * 0.2) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  function rim(L) {
    const d = L.d, add = [];
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) add.push(i, ink(n));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = Math.max(1, L.x0 - 1); L.y0 = Math.max(1, L.y0 - 1);
    L.x1 = Math.min(S - 2, L.x1 + 1); L.y1 = Math.min(S - 2, L.y1 + 1);
  }
  function bake(fn, edge = 1) {
    const prev = cur, L = mk();
    cur = L;
    fn();
    if (edge) rim(L);
    cur = prev;
    return L;
  }
  // 焼いた層を描き込み先へそのまま貼る
  function paste(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fb.d[y * S + x] = c; }
  function blit(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + dy, c);
      }
    }
  }
  // 行ごと・列ごとのずらし
  function rows(L, fx, dy = 0) {
    for (let y = L.y0; y <= L.y1; y++) {
      const dx = Math.round(fx(y));
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + Math.round(dy), c);
      }
    }
  }
  function cols(L, fy, dx = 0) {
    for (let x = L.x0; x <= L.x1; x++) {
      const dy = Math.round(fy(x));
      for (let y = L.y0; y <= L.y1; y++) {
        const c = L.d[y * S + x];
        if (c) plot(x + Math.round(dx), y + dy, c);
      }
    }
  }
  // (cu,cv) を支点に a だけ回し、(dx,dy) 画素ずらし、k 倍して重ねる
  function spin(L, a, cu, cv, dx = 0, dy = 0, k = 1) {
    const cx = PX(cu), cy = PY(cv), c = Math.cos(a), s = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < 4; i++) {
      const px = ((i & 1 ? L.x1 + 1 : L.x0) - cx) * k, py = ((i & 2 ? L.y1 + 1 : L.y0) - cy) * k;
      const x = cx + dx + px * c - py * s, y = cy + dy + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const px = x + 0.5 - cx - dx, py = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + (px * c + py * s) / k), sy = Math.floor(cy + (py * c - px * s) / k);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const col = L.d[sy * S + sx];
        if (col) fb.d[y * S + x] = col;
      }
    }
  }
  // 毎コマ描く部品（輪郭つき）
  function part(fn) {
    cur = scr;
    fn();
    if (scr.x1 >= 0) {
      rim(scr);
      blit(scr);
      for (let y = scr.y0; y <= scr.y1; y++) scr.d.fill(0, y * S + scr.x0, y * S + scr.x1 + 1);
    }
    scr.x0 = scr.y0 = S; scr.x1 = scr.y1 = -1;
    cur = fb;
  }
  // きらめき（輪郭の後に重ねる）
  function spark(u, v, r, c = C("ffd04a")) { post.push([Math.round(PX(u)), Math.round(PY(v)), r, c]); }
  function grain(u, v, c, w = 2, h = w) { post.push([Math.round(PX(u)), Math.round(PY(v)), 0, c, w, h]); }
  const WHITE = C("ffffff");
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        out[i] = n ? ink(n) : 0;
      }
    }
    const put = (x, y, c) => { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; };
    for (const [x, y, r, c, w, h] of post) {
      if (!r) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) * 2 <= r ? WHITE : c;
        put(x + k, y, col); put(x, y + k, col);
      }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 髪の房（毛流れ入り）
  const locks = [[25, 16, 11, 52, "pink"], [47, 16, 61, 52, "blue"], [27, 20, 17, 57, "blue"], [45, 20, 55, 57, "pink"]].map(([x0, y0, x1, y1, col], k) => {
    const mx = (x0 + x1) / 2 + (x1 < 36 ? -3 : 3), my = (y0 + y1) / 2;
    const strand = (u, v) => Math.sin((u - x0 - (v - y0) * (x1 - x0) / (y1 - y0) + Math.sin(v * 0.22 + k) * 2.2) * 2.3) * 0.11 + (vn(u * 1.6, v * 0.18) - 0.5) * 0.16 + Math.max(0, Math.sin(v * 0.2 - 1.2)) * 0.09;
    const m = M(col, strand);
    return bake(() => {
      cap(x0, y0, mx, my, 7, 6.2, m);
      cap(mx, my, x1, y1, 6.2, 1.4, m);
      hair([[x0 - 3, y0 + 1], [mx - 3.5, my - 1], [x1 - 1, y1 - 4]], R[col][11]);
      hair([[x0 + 1, y0 + 4], [mx + 2, my + 1], [x1 + 1, y1 - 2]], R[col][3]);
      hair([[x0 - 1, y0 + 2], [mx - 1, my + 3], [x1, y1]], R[col][9]);
    });
  });
  // 胴の鱗（明るさ3段階を用意）
  const bodies = [0, 0.07, 0.15].map(g => bake(() => {
    ell(36, 40, 12.5, 14.5, (nx, ny, nz, u, v, x, y) => {
      const row = Math.floor(v / 2.8), off = (row & 1) * 2.1;
      const lx = ((u + off) % 4.2 + 4.2) % 4.2 - 2.1, ly = v - row * 2.8;
      const d = Math.hypot(lx / 2.2, (ly + 0.5) / 3);
      let k = lt(nx, ny, nz) + g + 0.04;
      k += d > 1 ? -0.24 : d > 0.82 ? -0.08 : 0.12 - ly * 0.07;
      if (d < 0.45 && lx < 0 && ly < 1.4) k += 0.12;
      return pick(R.teal, k, x, y);
    });
  }));
  const face = bake(() => {
    ell(36, 22, 12.8, 11.8, M("cream", T.soft, 0.1));
    for (const ex of [28, 44]) ell(ex, 26.4, 2.6, 1.4, (nx, ny, nz, u, v, x, y) => pick(R.pink, 0.78 - (nx * nx + ny * ny) * 0.12, x, y));
  });
  const bangs = bake(() => {
    const t = (u, v) => Math.sin((u + (v - 8) * (u < 36 ? 0.7 : -0.7)) * 2.6) * 0.09 + (14 - v) * 0.008;
    poly([[22.5, 23], [22.6, 15], [25, 10.6], [29, 8], [33, 6.8], [36.5, 6.8], [36, 12], [33, 14.5], [31, 15], [30, 17.5], [27, 16.5], [26.5, 20], [25, 24.5]], M("pink", t, 0.04), 2.4);
    poly([[49.5, 23], [49.4, 15], [47, 10.6], [43, 8], [39, 6.8], [35.8, 6.8], [36, 12], [39, 14.5], [41, 15], [42, 17.5], [45, 16.5], [45.5, 20], [47, 24.5]], M("blue", t, 0.04), 2.4);
    hair([[26, 13], [29, 10.4], [33, 9]], R.pink[12]);
    hair([[39.5, 9], [43, 10.4], [46, 13.4]], R.blue[12]);
  });
  const eyes = [false, true].map(shut => bake(() => {
    for (const ex of [30, 42]) {
      if (shut) {
        line([[ex - 2.8, 20.4], [ex, 21.6], [ex + 2.8, 20.4]], 0.5, C("251728"));
      } else {
        ell(ex, 20.5, 3.4, 3.7, C("251728"));
        ell(ex, 20.7, 2.7, 3, (nx, ny, nz, u, v, x, y) => pick(R.blue, 0.25 + ny * 0.42, x, y));
        ell(ex, 20.6, 1.3, 1.6, C("141030"));
        ell(ex - 1.1, 19.2, 1.15, 1.15, WHITE);
        dot(ex + 1.4, 22, C("b8e6ff"), 2);
        hair([[ex - 3.6, 18], [ex - 1.5, 16.6], [ex + 2, 16.8], [ex + 3.8, 18]], C("251728"));
      }
    }
  }, 0));
  const beak = bake(() => {
    const m = M("gold", T.soft, 0.08);
    poly([[31, 24.4], [36, 22.8], [41, 24.4], [38.4, 29], [36, 32.4], [33.6, 29]], m, 2.4);
    hair([[32.4, 26.8], [36, 28], [39.6, 26.8]], C("7a4312"));
    dot(34.6, 25, C("7a4312")); dot(37.4, 25, C("7a4312"));
    dot(35, 23.8, C("fffbe0"), 3, 1);
  });
  const finTex = (u, v) => Math.sin(Math.atan2(v - 46, u - 36) * 34) * 0.08;

  function scene(f) {
    const ph = f / N * TAU, glow = Math.sin(ph * 2);
    locks.forEach((L, k) => {
      const w = Math.sin(ph + k * 1.7) * 2 * Z;
      rows(L, y => { const t = cl((y - PY(18)) / (PY(55) - PY(18)), 0, 1); return w * t * t; });
    });
    // 波
    part(() => {
      scan(4, 50, 68, 67, (u, v, x, y) => {
        if (u < 5 || u > 67) return 0;
        const top = 56 - 3 * Math.abs(Math.sin(u * 0.21 - ph));
        const end = 66.4 - Math.max(0, Math.abs(u - 36) - 26);
        if (v < top || v > end) return 0;
        const d = v - top;
        if (d < 0.7) return R.white[13];
        if (d < 1.4) return R.blue[11];
        const curl = Math.sin(d * 1.5 + Math.sin(u * 0.42 - ph) * 2.4);
        let k = 0.72 - d * 0.052 + curl * 0.09;
        if (curl > 0.9 && vn(u * 0.5 - f / 6, v) > 0.5) k += 0.24;
        return pick(R.blue, k, x, y);
      });
    });
    // 三つの尾びれ
    [[20, 62], [52, 62], [36, 66]].forEach(([bx, by], k) => {
      const s = Math.sin(ph + k * 2.1) * 3, ex = bx + s, ey = by - Math.abs(s) * 0.3;
      part(() => {
        const mx = (36 + ex) / 2, my = (46 + ey) / 2;
        cap(36, 46, mx, my, 4.6, 3, M("teal", null, -0.04));
        poly([[mx - 2.2, my - 2], [ex - 7.4, ey - 1.6], [ex - 3.4, ey - 2.8], [ex, ey + 1.2], [ex + 3.4, ey - 2.8], [ex + 7.4, ey - 1.6], [mx + 2.2, my - 2]], M("teal", finTex, 0), 1.8);
        hair([[mx, my], [ex - 6, ey - 2]], R.teal[11]);
        hair([[mx, my], [ex + 6, ey - 2]], R.teal[11]);
        hair([[mx, my + 1], [ex, ey - 0.5]], R.teal[10]);
      });
    });
    blit(bodies[glow > 0.4 ? 2 : glow > -0.2 ? 1 : 0]);
    blit(face);
    blit(bangs);
    blit(eyes[f >= 40 && f <= 42 ? 1 : 0]);
    blit(beak);
    for (let k = 0; k < 5; k++) {
      const a = (f + k * 10) % 24;
      if (a < 10) spark([12, 59, 24, 50, 9][k], [34, 30, 46, 44, 17][k], a > 2 && a < 7 ? 5 : 3, k % 2 ? C("fff29a") : C("5fe0c4"));
    }
    if (glow > 0.4) { spark(31, 36, 3, C("c4fff0")); spark(41, 43, 2, C("c4fff0")); }
  }

  return function(frame = 0) {
    fb.d.fill(0);
    post.length = 0;
    cur = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return amabie_hi;
},
function(){
const raiju_beast_hi = (() => {
  // 雷獣　12fps・48コマ
  const UNIT = 76;
  const S = 164, N = 48, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const Z = 160 / UNIT;
  const PX = u => 82 + (u - 36) * Z, PY = v => 82 + (v - 36) * Z;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function C(h) { const n = parseInt(h.slice(h[0] === "#" ? 1 : 0), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function ramp(s, n = 14) {
    const src = s.split(" ").map(C), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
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
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.2, 0, 1);

  // 素材ごとの色段階（暗→明）
  const R = {
    red: ramp("3c0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8"),
    gold: ramp("4a2410 7a4312 b8741a e8a52a ffd04a fff29a fffbe0"),
    wood: ramp("2c1410 4a2418 6e3a22 955530 bd7a44 e0a868 f6cf98"),
    green: ramp("0a2c30 12463a 1d6b46 2f9a52 62c45a b5e87a e6fbb8"),
    blue: ramp("121540 1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff eefaff"),
    steel: ramp("221f36 3d4260 646c8c 949db8 c6cee0 eef2fa ffffff"),
    cream: ramp("6e5a58 a89078 cdb79a ead9bd fbf0d8 fffaf0 ffffff"),
    white: ramp("5f6488 949db8 c6cee0 dfe4f2 eef2fa ffffff"),
    pink: ramp("4e1640 8e2a5c c4487c ec6e9c ff9dba ffd0dc fff0f4"),
    purple: ramp("1e1238 35205c 553a94 7f60c8 ab8ee8 d8c4ff f2eaff"),
    teal: ramp("082a38 0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 f0fffb"),
    dark: ramp("0e0a14 161020 2c2438 463c56 665a78 8a7e9c"),
    skin: ramp("6a3030 a85a48 d8886a f4b48a ffd6ae ffe8cc"),
    hair: ramp("2a1008 4a2418 6e3a22 955530 bd7a44 e0a868 ffdca0")
  };
  // 質感（明るさのゆらぎ）
  const T = {
    soft: (u, v) => (vn(u * 0.35, v * 0.35) - 0.5) * 0.07,
    grain: (u, v) => (Math.sin(v * 3.3 + vn(u * 0.17, v * 0.6) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 0.3, v * 2.2) - 0.5) * 0.13,
    vgrain: (u, v) => (Math.sin(u * 3.3 + vn(u * 0.6, v * 0.17) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 2.2, v * 0.3) - 0.5) * 0.13,
    rock: (u, v, x, y) => (vn(u * 0.3, v * 0.3) - 0.5) * 0.26 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? -0.1 : 0),
    fur: (u, v, x, y) => (vn(x * 0.85, y * 0.24 + x * 0.1) - 0.5) * 0.24,
    brush: (u, v, x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 0.1,
    weave: (u, v, x, y) => ((x + y) & 2 ? 0.022 : -0.022) + (vn(u * 0.4, v * 0.4) - 0.5) * 0.06,
    speck: (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.88 ? -0.09 : h < 0.07 ? 0.08 : 0; },
    leather: (u, v, x, y) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.12 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.12
  };
  const M = (r, t = null, b = 0) => ({ r: typeof r === "string" ? R[r] || ramp(r) : r, t, b });

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const fb = mk(), scr = mk(), post = [];
  let cur = fb;
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur.d[y * S + x] = c;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0))), xb = Math.min(S - 3, Math.ceil(PX(u1)));
    const ya = Math.max(2, Math.floor(PY(v0))), yb = Math.min(S - 3, Math.ceil(PY(v1)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn(36 + (x + 0.5 - 82) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function sh(m, nx, ny, nz, u, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(nx, ny, nz, u, v, x, y);
    return pick(m.r, lt(nx, ny, nz) + m.b + (m.t ? m.t(u, v, x, y) : 0), x, y);
  }
  // 楕円球（a は傾き）
  function ell(cx, cy, rx, ry, m, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    scan(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, p = (du * c + dv * s) / rx, q = (dv * c - du * s) / ry, d = p * p + q * q;
      return d > 1 ? 0 : sh(m, p * c - q * s, p * s + q * c, Math.sqrt(1 - d), u, v, x, y);
    });
  }
  // 太さが変わる丸棒（行ごとに必要な幅だけ走査する）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, w = Math.max(r0, r1);
    const ya = Math.max(2, Math.floor(PY(Math.min(y0, y1) - w))), yb = Math.min(S - 3, Math.ceil(PY(Math.max(y0, y1) + w)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - w - y0) / dy, q = (v + w - y0) / dy;
        ta = cl(Math.min(p, q), 0, 1); tb = cl(Math.max(p, q), 0, 1);
      }
      const xa = Math.max(2, Math.floor(PX(Math.min(x0 + dx * ta, x0 + dx * tb) - w)));
      const xb = Math.min(S - 3, Math.ceil(PX(Math.max(x0 + dx * ta, x0 + dx * tb) + w)));
      for (let x = xa; x <= xb; x++) {
        const u = 36 + (x + 0.5 - 82) / Z;
        const k = cl(((u - x0) * dx + (v - y0) * dy) / l2, 0, 1), ex = u - x0 - k * dx, ey = v - y0 - k * dy;
        const r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey;
        if (d > r * r) continue;
        const c = sh(m, ex / r, ey / r, Math.sqrt(1 - d / (r * r)), u, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function line(pts, r, m) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, m);
  }
  // 縁が面取りされた多角形
  function poly(pts, m, bev = 1.8) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v) && u < (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        const dx = q[0] - p[0], dy = q[1] - p[1], k = cl(((u - p[0]) * dx + (v - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = p[0] + k * dx - u, ey = p[1] + k * dy - v, e = ex * ex + ey * ey;
        if (e < best) { best = e; ox = ex; oy = ey; }
      }
      if (!inside) return 0;
      const e = Math.sqrt(best);
      if (e >= bev || e === 0) return sh(m, 0, 0, 1, u, v, x, y);
      const k = (1 - e / bev) * 0.85 / e;
      return sh(m, ox * k, oy * k, Math.sqrt(1 - Math.min(0.9, (ox * ox + oy * oy) * k * k)), u, v, x, y);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const qx = Math.abs(u - cx) - w / 2 + r, qy = Math.abs(v - cy) - h / 2 + r;
      const e = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      if (e < 0) return 0;
      if (e >= bev) return sh(m, 0, 0, 1, u, v, x, y);
      let nx = qx > 0 ? qx : 0, ny = qy > 0 ? qy : 0;
      if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
      const k = (1 - e / bev) * 0.85 / Math.hypot(nx, ny);
      nx *= u < cx ? -k : k; ny *= v < cy ? -k : k;
      return sh(m, nx, ny, Math.sqrt(1 - Math.min(0.9, nx * nx + ny * ny)), u, v, x, y);
    });
  }
  // 縦向き・横向きの円柱
  function cylv(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (u - x0) / w * 2 - 1;
      return sh(m, n, 0, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  function cylh(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (v - y0) / h * 2 - 1;
      return sh(m, 0, n, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  // 輪（th は太さの割合）
  function ring(cx, cy, rx, ry, th, m) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, e = Math.hypot(p, q);
      if (e > 1 || e < 1 - th) return 0;
      const s = (e - 1 + th / 2) / (th / 2);
      return sh(m, p / e * s, q / e * s, Math.sqrt(1 - s * s), u, v, x, y);
    });
  }
  function dot(u, v, c, w = 1, h = w) {
    const x = Math.round(PX(u) - w / 2), y = Math.round(PY(v) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  // 1画素幅の細線
  function hair(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const ax = PX(pts[i - 1][0]), ay = PY(pts[i - 1][1]), bx = PX(pts[i][0]), by = PY(pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) set(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n), c);
    }
  }
  const ink = c => (0xff000000 | ((28 + ((c >> 16) & 255) * 0.24) << 16) | ((10 + ((c >> 8) & 255) * 0.2) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  function rim(L) {
    const d = L.d, add = [];
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) add.push(i, ink(n));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = Math.max(1, L.x0 - 1); L.y0 = Math.max(1, L.y0 - 1);
    L.x1 = Math.min(S - 2, L.x1 + 1); L.y1 = Math.min(S - 2, L.y1 + 1);
  }
  function bake(fn, edge = 1) {
    const prev = cur, L = mk();
    cur = L;
    fn();
    if (edge) rim(L);
    cur = prev;
    return L;
  }
  // 焼いた層を描き込み先へそのまま貼る
  function paste(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fb.d[y * S + x] = c; }
  function blit(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + dy, c);
      }
    }
  }
  // 行ごと・列ごとのずらし
  function rows(L, fx, dy = 0) {
    for (let y = L.y0; y <= L.y1; y++) {
      const dx = Math.round(fx(y));
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + Math.round(dy), c);
      }
    }
  }
  function cols(L, fy, dx = 0) {
    for (let x = L.x0; x <= L.x1; x++) {
      const dy = Math.round(fy(x));
      for (let y = L.y0; y <= L.y1; y++) {
        const c = L.d[y * S + x];
        if (c) plot(x + Math.round(dx), y + dy, c);
      }
    }
  }
  // (cu,cv) を支点に a だけ回し、(dx,dy) 画素ずらし、k 倍して重ねる
  function spin(L, a, cu, cv, dx = 0, dy = 0, k = 1) {
    const cx = PX(cu), cy = PY(cv), c = Math.cos(a), s = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < 4; i++) {
      const px = ((i & 1 ? L.x1 + 1 : L.x0) - cx) * k, py = ((i & 2 ? L.y1 + 1 : L.y0) - cy) * k;
      const x = cx + dx + px * c - py * s, y = cy + dy + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const px = x + 0.5 - cx - dx, py = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + (px * c + py * s) / k), sy = Math.floor(cy + (py * c - px * s) / k);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const col = L.d[sy * S + sx];
        if (col) fb.d[y * S + x] = col;
      }
    }
  }
  // 毎コマ描く部品（輪郭つき）
  function part(fn) {
    cur = scr;
    fn();
    if (scr.x1 >= 0) {
      rim(scr);
      blit(scr);
      for (let y = scr.y0; y <= scr.y1; y++) scr.d.fill(0, y * S + scr.x0, y * S + scr.x1 + 1);
    }
    scr.x0 = scr.y0 = S; scr.x1 = scr.y1 = -1;
    cur = fb;
  }
  // きらめき（輪郭の後に重ねる）
  function spark(u, v, r, c = C("ffd04a")) { post.push([Math.round(PX(u)), Math.round(PY(v)), r, c]); }
  function grain(u, v, c, w = 2, h = w) { post.push([Math.round(PX(u)), Math.round(PY(v)), 0, c, w, h]); }
  const WHITE = C("ffffff");
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        out[i] = n ? ink(n) : 0;
      }
    }
    const put = (x, y, c) => { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; };
    for (const [x, y, r, c, w, h] of post) {
      if (!r) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) * 2 <= r ? WHITE : c;
        put(x + k, y, col); put(x, y + k, col);
      }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const coat = ramp("1e2a66 2b4aa6 3a7bd5 62b4ee 9ed6f8 cfeeff f4fcff");
  const furTex = (u, v, x, y) => (vn(x * 0.33 + y * 0.6, y * 0.22 - x * 0.12) - 0.5) * 0.3 + (vn(u * 0.4, v * 0.4) - 0.5) * 0.1;
  const fur = M(coat, furTex, 0.12), furD = M(coat, furTex, -0.14), furL = M(coat, furTex, 0.24);
  // 毛束
  function tuft(x0, y0, tx, ty, w, m) {
    const dx = tx - x0, dy = ty - y0, d = Math.hypot(dx, dy) || 1;
    poly([[x0 - dy / d * w, y0 + dx / d * w], [x0 + dx * 0.5 - dy / d * w * 0.6, y0 + dy * 0.5 + dx / d * w * 0.6], [tx, ty], [x0 + dy / d * w, y0 - dx / d * w]], m, 1.2);
    hair([[x0 + dx * 0.15, y0 + dy * 0.15], [x0 + dx * 0.8, y0 + dy * 0.8]], coat[12]);
  }
  const tail = bake(() => {
    cap(21, 39, 10, 32, 4, 4.6, fur);
    cap(10, 32, 9, 20, 4.6, 3.6, fur);
    cap(9, 20, 15, 9, 3.6, 0.4, furL);
    cap(19, 37, 21, 26, 3.6, 3.6, fur);
    cap(21, 26, 17, 17, 3.6, 2.6, fur);
    cap(17, 17, 25, 9, 2.6, 0.4, furL);
    tuft(9, 29, 4.5, 26, 2.4, fur);
    tuft(8, 22, 5, 16, 1.8, furL);
    tuft(11, 34, 6, 37, 2.2, furD);
    tuft(21, 28, 26, 23, 2, fur);
    tuft(18, 20, 13, 16, 1.6, furL);
    hair([[18, 36], [11, 31], [9, 22], [13, 12]], coat[6]);
    hair([[20, 33], [20.6, 26], [17, 18]], coat[6]);
  });
  const back = bake(() => {
    cap(28, 44, 22, 53, 3.6, 2.5, furD);
    cap(45, 43, 47, 53, 3.6, 2.5, furD);
    for (const x of [22, 47]) for (let k = -1; k <= 1; k++) cap(x + k * 1.8, 54, x + k * 2.2, 56.4, 0.7, 0.2, M("gold", null, -0.1));
  });
  const bodies = [0, 1].map(v => bake(() => {
    for (let k = 0; k < 6; k++) {
      const x = 22 + k * 4.6, h = 9 + ((k + v) % 2) * 2;
      tuft(x, 33, x - 2.6, 31 - h + k, 3.2, k % 2 ? fur : furL);
    }
    ell(34, 39, 17.4, 11.4, fur);
    tuft(21, 41, 14.6, 48.4, 3, furD);
    tuft(23, 36, 16, 37, 2.4, fur);
    ell(36, 45, 9.6, 4.2, furL);
    for (let k = 0; k < 22; k++) {
      const x = 21 + (k * 7.3) % 27, y = 33 + (k * 4.7) % 12;
      hair([[x, y], [x - 1.6, y - 0.6], [x - 3, y - 2]], k % 3 ? coat[11] : coat[4]);
    }
  }));
  const front = bake(() => {
    for (const [x0, x1] of [[23, 15], [40, 40]]) {
      const leg = bake(() => {
        cap(x0, 43, x1, 52, 4.6, 3, fur);
        ell(x1 + 1, 53, 4.8, 3.2, furL);
        tuft(x0 + (x1 - x0) * 0.5, 47, x0 + (x1 - x0) * 0.5 - 5, 46, 1.6, fur);
        for (let k = 0; k < 3; k++) {
          cap(x1 - 1 + k * 2.6, 55.2, x1 - 1.6 + k * 2.8, 58, 0.85, 0.15, M("gold", null, 0.1));
          hair([[x1 + 0.4 + k * 2.4, 52.6], [x1 + 0.2 + k * 2.6, 55]], coat[4]);
        }
      });
      blitInto(leg);
    }
  }, 0);
  function blitInto(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  const head = bake(() => {
    const ear = (a, b, c, m) => {
      poly([a, b, c], m, 1.5);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      poly([[a[0] * 0.5 + mx * 0.5, a[1] * 0.5 + my * 0.5 - 1], [b[0] * 0.75 + mx * 0.25, b[1] * 0.75 + my * 0.25], [c[0] * 0.5 + mx * 0.5, c[1] * 0.5 + my * 0.5 - 1]], M(coat, furTex, -0.22), 1);
    };
    ear([43, 24], [39, 13], [51, 21], fur);
    ear([52, 22], [58, 12], [59, 23], furL);
    tuft(48, 22, 48, 11, 2.6, furL);
    tuft(58, 26, 66, 15, 3.2, fur);
    ell(52, 30, 11.8, 9.3, M(coat, furTex, 0.18));
    tuft(46, 30, 36, 34, 3, furL);
    tuft(46, 34, 39, 39, 2.6, fur);
    tuft(59, 33, 68, 34, 2.6, fur);
    tuft(58, 35, 66, 40, 2.6, furD);
    ell(55, 35, 6.2, 4.1, M("white", T.soft, 0.16));
    for (const ex of [48, 58]) {
      ell(ex, 29, 3.1, 2.6, C("251728"));
      ell(ex, 29.1, 2.5, 2.1, (nx, ny, nz, u, v, x, y) => pick(R.gold, 0.66 + ny * 0.3, x, y));
      ell(ex + 0.2, 29.2, 0.55, 2.1, C("251728"));
      dot(ex - 1.1, 28.2, WHITE, 2);
      line([[ex - 3.2, 25 + (ex < 52 ? -1 : 1)], [ex + 3.2, 25 + (ex < 52 ? 1 : -1)]], 0.65, M("dark", null, 0));
    }
    ell(55.2, 34, 1.7, 1.1, M("dark", null, -0.1));
    dot(54.8, 33.5, R.white[9], 2, 1);
    hair([[55.2, 35.2], [55.2, 36.6]], C("2b4aa6"));
    line([[52, 37], [55.2, 38], [59, 37]], 0.45, C("6e0f1e"));
    for (const x of [53, 57]) poly([[x - 0.7, 37.4], [x + 0.9, 37.4], [x, 39.8]], WHITE, 0.1);
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) hair([[55 + s * 3, 34.6 + k * 1.4], [55 + s * 9, 33 + k * 2.6]], coat[13]);
  });
  const cloud = bake(() => {
    const m = M("dark", (u, v) => (vn(u * 0.4, v * 0.55) - 0.5) * 0.3, 0.05);
    for (const [x, y, r] of [[13, 60, 8], [25, 59, 9], [39, 61, 10], [53, 59, 9], [61, 61, 6]]) {
      const puff = bake(() => ell(x, y, r, r * 0.7, m));
      blitInto(puff);
    }
  });
  function bolt(pts) {
    line(pts, 1.25, C("b8741a"));
    line(pts, 0.75, C("ffd04a"));
    hair(pts, C("fffbe0"));
  }

  function scene(f) {
    const ph = f / N * TAU;
    const bob = Math.round(Math.sin(ph) * 1.5 * Z), b = bob / Z;
    const sn = Math.sin(ph * 2), flick = f % 8 < 4;
    rows(tail, y => sn * 2.4 * Z * cl((PY(38) - y) / (PY(38) - PY(10)), 0, 1), bob);
    blit(back, 0, bob);
    blit(bodies[Math.floor(f / 4) % 2], 0, bob);
    blit(front, 0, bob);
    blit(head, 0, bob);
    blit(cloud, Math.sin(ph) * Z);
    part(() => {
      if (flick) {
        bolt([[24, 36 + b], [30, 39 + b], [28, 42 + b], [36, 45 + b]]);
        bolt([[14, 61], [19, 58], [21, 63], [27, 61]]);
      } else {
        bolt([[34, 33 + b], [39, 37 + b], [36, 40 + b], [43, 41 + b]]);
        bolt([[45, 63], [50, 58], [53, 62], [58, 58]]);
      }
    });
    const big = f % 12 < 6 ? 6 : 4;
    spark(15 + sn * 3, 8 + b, big);
    spark(25 - sn * 2, 8 + b, 10 - big);
    if (f % 16 < 5) {
      part(() => { bolt([[31, 8], [33, 11], [31, 12], [34, 16]]); bolt([[62, 45], [65, 48], [62, 49], [65, 53]]); });
    }
  }

  return function(frame = 0) {
    fb.d.fill(0);
    post.length = 0;
    cur = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return raiju_beast_hi;
},
function(){
const ouroboros_hi = (() => {
  // ウロボロス　12fps・48コマ
  const UNIT = 76;
  const S = 164, N = 48, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const Z = 160 / UNIT;
  const PX = u => 82 + (u - 36) * Z, PY = v => 82 + (v - 36) * Z;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function C(h) { const n = parseInt(h.slice(h[0] === "#" ? 1 : 0), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function ramp(s, n = 14) {
    const src = s.split(" ").map(C), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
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
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.2, 0, 1);

  // 素材ごとの色段階（暗→明）
  const R = {
    red: ramp("3c0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8"),
    gold: ramp("4a2410 7a4312 b8741a e8a52a ffd04a fff29a fffbe0"),
    wood: ramp("2c1410 4a2418 6e3a22 955530 bd7a44 e0a868 f6cf98"),
    green: ramp("0a2c30 12463a 1d6b46 2f9a52 62c45a b5e87a e6fbb8"),
    blue: ramp("121540 1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff eefaff"),
    steel: ramp("221f36 3d4260 646c8c 949db8 c6cee0 eef2fa ffffff"),
    cream: ramp("6e5a58 a89078 cdb79a ead9bd fbf0d8 fffaf0 ffffff"),
    white: ramp("5f6488 949db8 c6cee0 dfe4f2 eef2fa ffffff"),
    pink: ramp("4e1640 8e2a5c c4487c ec6e9c ff9dba ffd0dc fff0f4"),
    purple: ramp("1e1238 35205c 553a94 7f60c8 ab8ee8 d8c4ff f2eaff"),
    teal: ramp("082a38 0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 f0fffb"),
    dark: ramp("0e0a14 161020 2c2438 463c56 665a78 8a7e9c"),
    skin: ramp("6a3030 a85a48 d8886a f4b48a ffd6ae ffe8cc"),
    hair: ramp("2a1008 4a2418 6e3a22 955530 bd7a44 e0a868 ffdca0")
  };
  // 質感（明るさのゆらぎ）
  const T = {
    soft: (u, v) => (vn(u * 0.35, v * 0.35) - 0.5) * 0.07,
    grain: (u, v) => (Math.sin(v * 3.3 + vn(u * 0.17, v * 0.6) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 0.3, v * 2.2) - 0.5) * 0.13,
    vgrain: (u, v) => (Math.sin(u * 3.3 + vn(u * 0.6, v * 0.17) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 2.2, v * 0.3) - 0.5) * 0.13,
    rock: (u, v, x, y) => (vn(u * 0.3, v * 0.3) - 0.5) * 0.26 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? -0.1 : 0),
    fur: (u, v, x, y) => (vn(x * 0.85, y * 0.24 + x * 0.1) - 0.5) * 0.24,
    brush: (u, v, x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 0.1,
    weave: (u, v, x, y) => ((x + y) & 2 ? 0.022 : -0.022) + (vn(u * 0.4, v * 0.4) - 0.5) * 0.06,
    speck: (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.88 ? -0.09 : h < 0.07 ? 0.08 : 0; },
    leather: (u, v, x, y) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.12 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.12
  };
  const M = (r, t = null, b = 0) => ({ r: typeof r === "string" ? R[r] || ramp(r) : r, t, b });

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const fb = mk(), scr = mk(), post = [];
  let cur = fb;
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur.d[y * S + x] = c;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0))), xb = Math.min(S - 3, Math.ceil(PX(u1)));
    const ya = Math.max(2, Math.floor(PY(v0))), yb = Math.min(S - 3, Math.ceil(PY(v1)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn(36 + (x + 0.5 - 82) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function sh(m, nx, ny, nz, u, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(nx, ny, nz, u, v, x, y);
    return pick(m.r, lt(nx, ny, nz) + m.b + (m.t ? m.t(u, v, x, y) : 0), x, y);
  }
  // 楕円球（a は傾き）
  function ell(cx, cy, rx, ry, m, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    scan(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, p = (du * c + dv * s) / rx, q = (dv * c - du * s) / ry, d = p * p + q * q;
      return d > 1 ? 0 : sh(m, p * c - q * s, p * s + q * c, Math.sqrt(1 - d), u, v, x, y);
    });
  }
  // 太さが変わる丸棒（行ごとに必要な幅だけ走査する）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, w = Math.max(r0, r1);
    const ya = Math.max(2, Math.floor(PY(Math.min(y0, y1) - w))), yb = Math.min(S - 3, Math.ceil(PY(Math.max(y0, y1) + w)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - w - y0) / dy, q = (v + w - y0) / dy;
        ta = cl(Math.min(p, q), 0, 1); tb = cl(Math.max(p, q), 0, 1);
      }
      const xa = Math.max(2, Math.floor(PX(Math.min(x0 + dx * ta, x0 + dx * tb) - w)));
      const xb = Math.min(S - 3, Math.ceil(PX(Math.max(x0 + dx * ta, x0 + dx * tb) + w)));
      for (let x = xa; x <= xb; x++) {
        const u = 36 + (x + 0.5 - 82) / Z;
        const k = cl(((u - x0) * dx + (v - y0) * dy) / l2, 0, 1), ex = u - x0 - k * dx, ey = v - y0 - k * dy;
        const r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey;
        if (d > r * r) continue;
        const c = sh(m, ex / r, ey / r, Math.sqrt(1 - d / (r * r)), u, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function line(pts, r, m) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, m);
  }
  // 縁が面取りされた多角形
  function poly(pts, m, bev = 1.8) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v) && u < (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        const dx = q[0] - p[0], dy = q[1] - p[1], k = cl(((u - p[0]) * dx + (v - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = p[0] + k * dx - u, ey = p[1] + k * dy - v, e = ex * ex + ey * ey;
        if (e < best) { best = e; ox = ex; oy = ey; }
      }
      if (!inside) return 0;
      const e = Math.sqrt(best);
      if (e >= bev || e === 0) return sh(m, 0, 0, 1, u, v, x, y);
      const k = (1 - e / bev) * 0.85 / e;
      return sh(m, ox * k, oy * k, Math.sqrt(1 - Math.min(0.9, (ox * ox + oy * oy) * k * k)), u, v, x, y);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const qx = Math.abs(u - cx) - w / 2 + r, qy = Math.abs(v - cy) - h / 2 + r;
      const e = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      if (e < 0) return 0;
      if (e >= bev) return sh(m, 0, 0, 1, u, v, x, y);
      let nx = qx > 0 ? qx : 0, ny = qy > 0 ? qy : 0;
      if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
      const k = (1 - e / bev) * 0.85 / Math.hypot(nx, ny);
      nx *= u < cx ? -k : k; ny *= v < cy ? -k : k;
      return sh(m, nx, ny, Math.sqrt(1 - Math.min(0.9, nx * nx + ny * ny)), u, v, x, y);
    });
  }
  // 縦向き・横向きの円柱
  function cylv(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (u - x0) / w * 2 - 1;
      return sh(m, n, 0, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  function cylh(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (v - y0) / h * 2 - 1;
      return sh(m, 0, n, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  // 輪（th は太さの割合）
  function ring(cx, cy, rx, ry, th, m) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, e = Math.hypot(p, q);
      if (e > 1 || e < 1 - th) return 0;
      const s = (e - 1 + th / 2) / (th / 2);
      return sh(m, p / e * s, q / e * s, Math.sqrt(1 - s * s), u, v, x, y);
    });
  }
  function dot(u, v, c, w = 1, h = w) {
    const x = Math.round(PX(u) - w / 2), y = Math.round(PY(v) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  // 1画素幅の細線
  function hair(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const ax = PX(pts[i - 1][0]), ay = PY(pts[i - 1][1]), bx = PX(pts[i][0]), by = PY(pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) set(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n), c);
    }
  }
  const ink = c => (0xff000000 | ((28 + ((c >> 16) & 255) * 0.24) << 16) | ((10 + ((c >> 8) & 255) * 0.2) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  function rim(L) {
    const d = L.d, add = [];
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) add.push(i, ink(n));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = Math.max(1, L.x0 - 1); L.y0 = Math.max(1, L.y0 - 1);
    L.x1 = Math.min(S - 2, L.x1 + 1); L.y1 = Math.min(S - 2, L.y1 + 1);
  }
  function bake(fn, edge = 1) {
    const prev = cur, L = mk();
    cur = L;
    fn();
    if (edge) rim(L);
    cur = prev;
    return L;
  }
  // 焼いた層を描き込み先へそのまま貼る
  function paste(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fb.d[y * S + x] = c; }
  function blit(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + dy, c);
      }
    }
  }
  // 行ごと・列ごとのずらし
  function rows(L, fx, dy = 0) {
    for (let y = L.y0; y <= L.y1; y++) {
      const dx = Math.round(fx(y));
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + Math.round(dy), c);
      }
    }
  }
  function cols(L, fy, dx = 0) {
    for (let x = L.x0; x <= L.x1; x++) {
      const dy = Math.round(fy(x));
      for (let y = L.y0; y <= L.y1; y++) {
        const c = L.d[y * S + x];
        if (c) plot(x + Math.round(dx), y + dy, c);
      }
    }
  }
  // (cu,cv) を支点に a だけ回し、(dx,dy) 画素ずらし、k 倍して重ねる
  function spin(L, a, cu, cv, dx = 0, dy = 0, k = 1) {
    const cx = PX(cu), cy = PY(cv), c = Math.cos(a), s = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < 4; i++) {
      const px = ((i & 1 ? L.x1 + 1 : L.x0) - cx) * k, py = ((i & 2 ? L.y1 + 1 : L.y0) - cy) * k;
      const x = cx + dx + px * c - py * s, y = cy + dy + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const px = x + 0.5 - cx - dx, py = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + (px * c + py * s) / k), sy = Math.floor(cy + (py * c - px * s) / k);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const col = L.d[sy * S + sx];
        if (col) fb.d[y * S + x] = col;
      }
    }
  }
  // 毎コマ描く部品（輪郭つき）
  function part(fn) {
    cur = scr;
    fn();
    if (scr.x1 >= 0) {
      rim(scr);
      blit(scr);
      for (let y = scr.y0; y <= scr.y1; y++) scr.d.fill(0, y * S + scr.x0, y * S + scr.x1 + 1);
    }
    scr.x0 = scr.y0 = S; scr.x1 = scr.y1 = -1;
    cur = fb;
  }
  // きらめき（輪郭の後に重ねる）
  function spark(u, v, r, c = C("ffd04a")) { post.push([Math.round(PX(u)), Math.round(PY(v)), r, c]); }
  function grain(u, v, c, w = 2, h = w) { post.push([Math.round(PX(u)), Math.round(PY(v)), 0, c, w, h]); }
  const WHITE = C("ffffff");
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        out[i] = n ? ink(n) : 0;
      }
    }
    const put = (x, y, c) => { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; };
    for (const [x, y, r, c, w, h] of post) {
      if (!r) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) * 2 <= r ? WHITE : c;
        put(x + k, y, col); put(x, y + k, col);
      }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const cx = 36, cy = 36, rad = 19.5, gap = TAU - 0.42;
  const half = rel => rel > 4 ? 6.2 - (rel - 4) / (gap - 4) * 3.7 : 6.2;
  // 輪の画素を極座標で控えておく
  const ringPx = [];
  scan(5, 5, 67, 67, (u, v, x, y) => {
    const dx = u - cx, dy = v - cy, r = Math.hypot(dx, dy);
    if (r > rad - 6.4 && r < rad + 11.4) ringPx.push(x, y, r, Math.atan2(dy, dx), -(dx + dy) / (r * 1.414));
    return 0;
  });
  // 頭とくわえた尾は右側に置いて、回して使う
  const head = bake(() => {
    const hp = (u, v) => [cx + rad + v * 1.15, cy - u * 1.15];
    const skin = M("green", (u, v) => { const lx = ((u * 0.55) % 1 + 1) % 1, ly = ((v * 0.55 + (Math.floor(u * 0.55) & 1) * 0.5) % 1 + 1) % 1; return Math.hypot(lx - 0.5, ly - 0.3) > 0.5 ? -0.1 : 0.03; }, 0.06);
    const horn = M("gold", (u, v) => Math.sin(v * 3) * 0.07, 0.04);
    poly([hp(-3, 6), hp(-12.4, 9.6), hp(-8, 4), hp(-5, 2)], horn, 1.6);
    poly([hp(-1, 7), hp(-8, 11), hp(-4, 6.6)], horn, 1.2);
    poly([hp(0, 3), hp(11, 3), hp(10, -5), hp(0, -4)], M("red", null, -0.34), 1.5);
    poly([hp(-4, -2), hp(2, -2.5), hp(11, -4), hp(11.4, -5.4), hp(9, -6.6), hp(3, -8), hp(-3, -6)], M("green", null, -0.06), 2);
    poly([hp(-4, 2), hp(-3, 7), hp(3, 8), hp(8, 6), hp(12.4, 5.8), hp(13.6, 3.8), hp(13, 2.4), hp(2, 1.5)], skin, 2.6);
    const h = hp(-2, 1);
    ell(h[0], h[1], 7.2, 7.2, skin);
    for (const q of [[10.6, 2.4], [8, 2], [5.4, 1.8]]) poly([hp(q[0] - 0.9, q[1] + 0.3), hp(q[0] + 0.9, q[1] + 0.3), hp(q[0], q[1] - 2.3)], M("cream", null, 0.2), 0.5);
    for (const q of [[9.4, -4.2], [6, -3.4]]) poly([hp(q[0] - 0.8, q[1] - 0.2), hp(q[0] + 0.8, q[1] - 0.2), hp(q[0], q[1] + 1.8)], M("cream", null, 0.14), 0.5);
    // 尾の先
    const at = d => [cx + Math.cos(-d) * rad, cy + Math.sin(-d) * rad];
    cap(...at(0.68), ...at(0.46), 2.6, 2.2, M("green", skin.t, 0.12));
    cap(...at(0.46), ...at(0.28), 2.2, 1.5, M("green", skin.t, 0.24));
    cap(...at(0.28), ...at(0.15), 1.5, 0.4, M("gold", null, 0.14));
    hair([hp(-5, 3.4), hp(-1, 7), hp(3, 6.6)], R.green[11]);
    hair([hp(-5, -3), hp(0, -5.4), hp(6, -6)], R.gold[8]);
    const e = hp(0, 4);
    ell(e[0], e[1], 2.9, 2.9, C("251728"));
    ell(e[0], e[1], 2.2, 2.2, (nx, ny, nz, u, v, x, y) => pick(R.red, 0.66 + ny * 0.2, x, y));
    ell(e[0], e[1], 0.5, 1.8, C("3c0a18"));
    dot(e[0] - 0.9, e[1] - 0.9, R.gold[12], 2);
    line([hp(-3.4, 6.6), hp(0, 7.4), hp(3.4, 6)], 0.7, horn);
    const n = hp(11, 4.4);
    ell(n[0], n[1], 0.8, 0.8, C("12463a"));
  });

  function scene(f) {
    const T2 = f / N, a = T2 * TAU;
    for (let i = 0; i < ringPx.length; i += 5) {
      const x = ringPx[i], y = ringPx[i + 1], r = ringPx[i + 2], light = ringPx[i + 4];
      let rel = (ringPx[i + 3] - a) % TAU;
      if (rel < 0) rel += TAU;
      if (rel > gap) continue;
      const h = half(rel), v = (r - rad) / h;
      if (v < -1) continue;
      if (v > 1) {
        // 金の背びれ
        const k = Math.round((rel - 0.55) / 0.42), c = 0.55 + k * 0.42;
        if (k < 0 || k > 11) continue;
        const q = (rel - c) / 0.19, tall = h * 0.62 * (q < 0.25 ? (q + 1) / 1.25 : (1 - q) / 0.75);
        const up = r - rad - h;
        if (up < tall) fb.d[y * S + x] = pick(R.gold, 0.58 + light * 0.2 + (q < 0.25 ? 0.14 : -0.1) - (up < 0.7 ? 0.16 : 0), x, y);
        continue;
      }
      // 丸み
      const nz = Math.sqrt(1 - v * v * 0.94);
      let k = 0.3 + nz * 0.3 + light * v * 0.34;
      const shine = Math.cos(rel * 2 - T2 * TAU * 3);
      const bright = shine > 0.8 ? (shine - 0.8) * 1.1 : 0;
      let col;
      if (v < -0.4) {
        // 腹の蛇腹
        const s = (rel * 7.6) % 1;
        k += s < 0.16 ? -0.24 : s < 0.4 ? 0.14 : 0.04;
        if (v > -0.5) k -= 0.2;
        col = pick(R.gold, k + 0.08 + bright * 0.6, x, y);
      } else {
        const rowf = (v + 0.4) * 3.3, row = Math.floor(rowf);
        const sc = rel * 11.5 + (row & 1) * 0.5, lx = sc - Math.floor(sc), ly = rowf - row;
        const d = Math.hypot((lx - 0.62) * 1.35, ly - 0.5);
        k += d > 0.66 ? -0.2 : d > 0.5 ? -0.05 : lx > 0.5 && ly > 0.4 ? 0.13 : 0.04;
        if (v > 0.82) k -= 0.1;
        col = pick(R.green, k + bright, x, y);
      }
      fb.d[y * S + x] = col;
    }
    spin(head, a, cx, cy);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 12) spark([36, 33, 40][k], [33, 40, 39][k], s > 3 && s < 9 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    fb.d.fill(0);
    post.length = 0;
    cur = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return ouroboros_hi;
},
function(){
const shoe_shaped_house_hi = (() => {
  // 長靴の家　12fps・48コマ
  const UNIT = 72;
  const S = 164, N = 48, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const Z = 160 / UNIT;
  const PX = u => 82 + (u - 36) * Z, PY = v => 82 + (v - 36) * Z;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function C(h) { const n = parseInt(h.slice(h[0] === "#" ? 1 : 0), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function ramp(s, n = 14) {
    const src = s.split(" ").map(C), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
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
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.2, 0, 1);

  // 素材ごとの色段階（暗→明）
  const R = {
    red: ramp("3c0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8"),
    gold: ramp("4a2410 7a4312 b8741a e8a52a ffd04a fff29a fffbe0"),
    wood: ramp("2c1410 4a2418 6e3a22 955530 bd7a44 e0a868 f6cf98"),
    green: ramp("0a2c30 12463a 1d6b46 2f9a52 62c45a b5e87a e6fbb8"),
    blue: ramp("121540 1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff eefaff"),
    steel: ramp("221f36 3d4260 646c8c 949db8 c6cee0 eef2fa ffffff"),
    cream: ramp("6e5a58 a89078 cdb79a ead9bd fbf0d8 fffaf0 ffffff"),
    white: ramp("5f6488 949db8 c6cee0 dfe4f2 eef2fa ffffff"),
    pink: ramp("4e1640 8e2a5c c4487c ec6e9c ff9dba ffd0dc fff0f4"),
    purple: ramp("1e1238 35205c 553a94 7f60c8 ab8ee8 d8c4ff f2eaff"),
    teal: ramp("082a38 0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 f0fffb"),
    dark: ramp("0e0a14 161020 2c2438 463c56 665a78 8a7e9c"),
    skin: ramp("6a3030 a85a48 d8886a f4b48a ffd6ae ffe8cc"),
    hair: ramp("2a1008 4a2418 6e3a22 955530 bd7a44 e0a868 ffdca0")
  };
  // 質感（明るさのゆらぎ）
  const T = {
    soft: (u, v) => (vn(u * 0.35, v * 0.35) - 0.5) * 0.07,
    grain: (u, v) => (Math.sin(v * 3.3 + vn(u * 0.17, v * 0.6) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 0.3, v * 2.2) - 0.5) * 0.13,
    vgrain: (u, v) => (Math.sin(u * 3.3 + vn(u * 0.6, v * 0.17) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 2.2, v * 0.3) - 0.5) * 0.13,
    rock: (u, v, x, y) => (vn(u * 0.3, v * 0.3) - 0.5) * 0.26 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? -0.1 : 0),
    fur: (u, v, x, y) => (vn(x * 0.85, y * 0.24 + x * 0.1) - 0.5) * 0.24,
    brush: (u, v, x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 0.1,
    weave: (u, v, x, y) => ((x + y) & 2 ? 0.022 : -0.022) + (vn(u * 0.4, v * 0.4) - 0.5) * 0.06,
    speck: (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.88 ? -0.09 : h < 0.07 ? 0.08 : 0; },
    leather: (u, v, x, y) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.12 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.12
  };
  const M = (r, t = null, b = 0) => ({ r: typeof r === "string" ? R[r] || ramp(r) : r, t, b });

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const fb = mk(), scr = mk(), post = [];
  let cur = fb;
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur.d[y * S + x] = c;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0))), xb = Math.min(S - 3, Math.ceil(PX(u1)));
    const ya = Math.max(2, Math.floor(PY(v0))), yb = Math.min(S - 3, Math.ceil(PY(v1)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn(36 + (x + 0.5 - 82) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function sh(m, nx, ny, nz, u, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(nx, ny, nz, u, v, x, y);
    return pick(m.r, lt(nx, ny, nz) + m.b + (m.t ? m.t(u, v, x, y) : 0), x, y);
  }
  // 楕円球（a は傾き）
  function ell(cx, cy, rx, ry, m, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    scan(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, p = (du * c + dv * s) / rx, q = (dv * c - du * s) / ry, d = p * p + q * q;
      return d > 1 ? 0 : sh(m, p * c - q * s, p * s + q * c, Math.sqrt(1 - d), u, v, x, y);
    });
  }
  // 太さが変わる丸棒（行ごとに必要な幅だけ走査する）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, w = Math.max(r0, r1);
    const ya = Math.max(2, Math.floor(PY(Math.min(y0, y1) - w))), yb = Math.min(S - 3, Math.ceil(PY(Math.max(y0, y1) + w)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - w - y0) / dy, q = (v + w - y0) / dy;
        ta = cl(Math.min(p, q), 0, 1); tb = cl(Math.max(p, q), 0, 1);
      }
      const xa = Math.max(2, Math.floor(PX(Math.min(x0 + dx * ta, x0 + dx * tb) - w)));
      const xb = Math.min(S - 3, Math.ceil(PX(Math.max(x0 + dx * ta, x0 + dx * tb) + w)));
      for (let x = xa; x <= xb; x++) {
        const u = 36 + (x + 0.5 - 82) / Z;
        const k = cl(((u - x0) * dx + (v - y0) * dy) / l2, 0, 1), ex = u - x0 - k * dx, ey = v - y0 - k * dy;
        const r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey;
        if (d > r * r) continue;
        const c = sh(m, ex / r, ey / r, Math.sqrt(1 - d / (r * r)), u, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function line(pts, r, m) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, m);
  }
  // 縁が面取りされた多角形
  function poly(pts, m, bev = 1.8) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v) && u < (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        const dx = q[0] - p[0], dy = q[1] - p[1], k = cl(((u - p[0]) * dx + (v - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = p[0] + k * dx - u, ey = p[1] + k * dy - v, e = ex * ex + ey * ey;
        if (e < best) { best = e; ox = ex; oy = ey; }
      }
      if (!inside) return 0;
      const e = Math.sqrt(best);
      if (e >= bev || e === 0) return sh(m, 0, 0, 1, u, v, x, y);
      const k = (1 - e / bev) * 0.85 / e;
      return sh(m, ox * k, oy * k, Math.sqrt(1 - Math.min(0.9, (ox * ox + oy * oy) * k * k)), u, v, x, y);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const qx = Math.abs(u - cx) - w / 2 + r, qy = Math.abs(v - cy) - h / 2 + r;
      const e = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      if (e < 0) return 0;
      if (e >= bev) return sh(m, 0, 0, 1, u, v, x, y);
      let nx = qx > 0 ? qx : 0, ny = qy > 0 ? qy : 0;
      if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
      const k = (1 - e / bev) * 0.85 / Math.hypot(nx, ny);
      nx *= u < cx ? -k : k; ny *= v < cy ? -k : k;
      return sh(m, nx, ny, Math.sqrt(1 - Math.min(0.9, nx * nx + ny * ny)), u, v, x, y);
    });
  }
  // 縦向き・横向きの円柱
  function cylv(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (u - x0) / w * 2 - 1;
      return sh(m, n, 0, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  function cylh(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (v - y0) / h * 2 - 1;
      return sh(m, 0, n, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  // 輪（th は太さの割合）
  function ring(cx, cy, rx, ry, th, m) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, e = Math.hypot(p, q);
      if (e > 1 || e < 1 - th) return 0;
      const s = (e - 1 + th / 2) / (th / 2);
      return sh(m, p / e * s, q / e * s, Math.sqrt(1 - s * s), u, v, x, y);
    });
  }
  function dot(u, v, c, w = 1, h = w) {
    const x = Math.round(PX(u) - w / 2), y = Math.round(PY(v) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  // 1画素幅の細線
  function hair(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const ax = PX(pts[i - 1][0]), ay = PY(pts[i - 1][1]), bx = PX(pts[i][0]), by = PY(pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) set(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n), c);
    }
  }
  const ink = c => (0xff000000 | ((28 + ((c >> 16) & 255) * 0.24) << 16) | ((10 + ((c >> 8) & 255) * 0.2) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  function rim(L) {
    const d = L.d, add = [];
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) add.push(i, ink(n));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = Math.max(1, L.x0 - 1); L.y0 = Math.max(1, L.y0 - 1);
    L.x1 = Math.min(S - 2, L.x1 + 1); L.y1 = Math.min(S - 2, L.y1 + 1);
  }
  function bake(fn, edge = 1) {
    const prev = cur, L = mk();
    cur = L;
    fn();
    if (edge) rim(L);
    cur = prev;
    return L;
  }
  // 焼いた層を描き込み先へそのまま貼る
  function paste(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fb.d[y * S + x] = c; }
  function blit(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + dy, c);
      }
    }
  }
  // 行ごと・列ごとのずらし
  function rows(L, fx, dy = 0) {
    for (let y = L.y0; y <= L.y1; y++) {
      const dx = Math.round(fx(y));
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + Math.round(dy), c);
      }
    }
  }
  function cols(L, fy, dx = 0) {
    for (let x = L.x0; x <= L.x1; x++) {
      const dy = Math.round(fy(x));
      for (let y = L.y0; y <= L.y1; y++) {
        const c = L.d[y * S + x];
        if (c) plot(x + Math.round(dx), y + dy, c);
      }
    }
  }
  // (cu,cv) を支点に a だけ回し、(dx,dy) 画素ずらし、k 倍して重ねる
  function spin(L, a, cu, cv, dx = 0, dy = 0, k = 1) {
    const cx = PX(cu), cy = PY(cv), c = Math.cos(a), s = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < 4; i++) {
      const px = ((i & 1 ? L.x1 + 1 : L.x0) - cx) * k, py = ((i & 2 ? L.y1 + 1 : L.y0) - cy) * k;
      const x = cx + dx + px * c - py * s, y = cy + dy + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const px = x + 0.5 - cx - dx, py = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + (px * c + py * s) / k), sy = Math.floor(cy + (py * c - px * s) / k);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const col = L.d[sy * S + sx];
        if (col) fb.d[y * S + x] = col;
      }
    }
  }
  // 毎コマ描く部品（輪郭つき）
  function part(fn) {
    cur = scr;
    fn();
    if (scr.x1 >= 0) {
      rim(scr);
      blit(scr);
      for (let y = scr.y0; y <= scr.y1; y++) scr.d.fill(0, y * S + scr.x0, y * S + scr.x1 + 1);
    }
    scr.x0 = scr.y0 = S; scr.x1 = scr.y1 = -1;
    cur = fb;
  }
  // きらめき（輪郭の後に重ねる）
  function spark(u, v, r, c = C("ffd04a")) { post.push([Math.round(PX(u)), Math.round(PY(v)), r, c]); }
  function grain(u, v, c, w = 2, h = w) { post.push([Math.round(PX(u)), Math.round(PY(v)), 0, c, w, h]); }
  const WHITE = C("ffffff");
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        out[i] = n ? ink(n) : 0;
      }
    }
    const put = (x, y, c) => { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; };
    for (const [x, y, r, c, w, h] of post) {
      if (!r) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) * 2 <= r ? WHITE : c;
        put(x + k, y, col); put(x, y + k, col);
      }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const leather = M("wood", T.leather, 0.02);
  const house = bake(() => {
    // 煙突（石積み）
    const chim = bake(() => {
      cylv(50, 11, 7, 15, (nx, ny, nz, u, v, x, y) => {
        const row = Math.floor(v / 2.4), lx = (u + (row & 1) * 1.8) % 3.6;
        return pick(R.red, lt(nx, ny, nz) - 0.08 + (v - row * 2.4 < 0.5 || lx < 0.5 ? -0.2 : h2(Math.floor(u / 3.6), row) * 0.14), x, y);
      });
      box(48.8, 9.4, 9.4, 3.4, M("steel", T.rock, -0.06), 0.6, 1);
    });
    put2(chim);
    // 靴の胴
    const body = bake(() => {
      poly([[29, 24], [58, 24], [57, 40], [59, 49], [63, 55], [63.5, 62], [8, 62], [5.8, 57], [7, 50], [10, 46], [15, 43], [24, 41], [29, 36]], leather, 4.4);
      // つま先の丸み
      ell(17, 52, 11.4, 9.4, (nx, ny, nz, u, v, x, y) => v > 61.4 ? 0 : pick(R.wood, lt(nx * 0.8, ny * 0.8, nz) + 0.02 + T.leather(u, v), x, y));
      // 縫い目
      for (let x = 9; x <= 28; x += 2.6) {
        const y = 46.4 + (x - 18) * (x - 18) / 22;
        hair([[x, y], [x + 1.3, y - 0.2]], R.wood[12]);
      }
      hair([[29, 40], [36, 43], [40, 47], [42, 53], [42.5, 61]], R.wood[1]);
      for (let k = 0; k < 9; k++) hair([[30.6 + [0, 3, 6, 9, 10, 11, 11.6, 12, 12][k] * 0.9, 41 + k * 2.3], [30.6 + [0, 3, 6, 9, 10, 11, 11.6, 12, 12][k] * 0.9 + 0.1, 42 + k * 2.3]], R.wood[11]);
      // 履き口の折り返し
      box(28.4, 26, 30.4, 3.8, M("wood", T.leather, -0.16), 1.4, 1.4);
      for (let x = 30; x < 58; x += 2.8) hair([[x, 27.8], [x + 1.4, 27.8]], R.wood[10]);
      // ひだ
      hair([[20, 44], [24, 46], [27, 45]], R.wood[2]);
      hair([[55, 45], [58, 50], [61, 53]], R.wood[2]);
      hair([[53, 58], [58, 57], [62, 59]], R.wood[2]);
    });
    put2(body);
    const sole = bake(() => {
      box(5.6, 60.6, 59, 3.6, M("wood", T.grain, -0.22), 1.6, 1.2);
      for (let x = 9; x < 62; x += 5.2) box(x, 63.4, 3, 2.6, M("dark", null, 0.06), 0.6, 0.8);
      for (let x = 8; x < 64; x += 3) dot(x, 61.8, R.gold[7]);
    });
    put2(sole);
    // 屋根瓦
    const roof = bake(() => {
      poly([[21.5, 27], [42, 6], [65.5, 27]], (nx, ny, nz, u, v, x, y) => {
        const row = Math.floor((v - 6) / 3.1), ly = v - 6 - row * 3.1;
        const s = (u + (row & 1) * 2.2) / 4.4, lx = (s - Math.floor(s)) * 4.4 - 2.2;
        let k = 0.62 - (u - 42) * 0.008 + h2(Math.floor(s), row) * 0.12;
        if (ly > 2.1 + 0.9 * (1 - lx * lx / 4.8) - 0.6) k = 0.14;
        else if (Math.abs(lx) > 1.85) k -= 0.22;
        else if (ly < 1) k += 0.04; else if (lx < 0) k += 0.1;
        return pick(R.red, k, x, y);
      }, 0.1);
      cap(21.5, 27, 42, 6, 1.4, 1.4, M("red", T.soft, 0.12));
      cap(42, 6, 65.5, 27, 1.4, 1.4, M("red", T.soft, -0.04));
      box(22, 25.6, 43.4, 2.8, M("wood", T.grain, -0.12), 0.6, 0.9);
      ell(42, 6, 1.8, 1.8, M("gold"));
    });
    put2(roof);
  }, 0);
  function put2(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  // 灯る二段階の丸窓
  const panes = [true, false].map(lit => bake(() => {
    for (const [px, py, r] of [[42, 18, 3.6], [50, 35, 4.2], [17, 53, 3.2]]) {
      const one = bake(() => {
        ell(px, py, r + 1.8, r + 1.8, M("cream", T.speck, -0.06));
        ell(px, py, r + 0.5, r + 0.5, C("4a2418"));
        ell(px, py, r, r, (nx, ny, nz, u, v, x, y) => pick(R.gold, (lit ? 0.9 : 0.62) - Math.hypot(nx + 0.2, ny + 0.2) * (lit ? 0.3 : 0.24), x, y));
        line([[px, py - r], [px, py + r]], 0.45, M("wood", null, -0.1));
        line([[px - r, py], [px + r, py]], 0.45, M("wood", null, -0.1));
        dot(px - r * 0.55, py - r * 0.55, lit ? WHITE : R.gold[10], 3, 2);
        box(px - r - 1.4, py + r + 0.9, r * 2 + 2.8, 1.5, M("wood", T.grain, 0.04), 0.4, 0.6);
      });
      put2(one);
    }
  }, 0));
  const door = bake(() => {
    ell(51.5, 51.5, 7.4, 7.2, M("cream", T.rock, -0.14));
    box(44.2, 51, 14.6, 11, M("cream", T.rock, -0.14), 0.4, 0.8);
    const wood = M("gold", T.vgrain, -0.2);
    ell(51.5, 52, 5.6, 5.8, wood);
    box(45.9, 52, 11.2, 10, wood, 0.3, 1);
    for (let x = 48.6; x < 56; x += 2.8) hair([[x, 47.4], [x, 62]], R.wood[3]);
    for (const y of [52.6, 58.6]) { line([[46, y], [50, y]], 0.55, M("dark", null, 0.04)); dot(46.8, y, R.steel[9]); }
    ell(54.6, 56.4, 1.1, 1.1, M("gold", null, 0.16));
    box(43.6, 61.4, 15.6, 2, M("steel", T.rock, -0.14), 0.4, 0.8);
  });
  const laces = bake(() => {
    const lace = M("cream", null, 0.06);
    for (let k = 0; k < 3; k++) {
      const y = 31 + k * 5;
      cap(31, y, 39, y + 4, 0.8, 0.8, lace);
      cap(39, y, 31, y + 4, 0.8, 0.8, lace);
      for (const x of [31, 39]) { ell(x, y, 1.25, 1.25, M("gold")); dot(x, y, C("4a2410")); }
    }
  });

  function scene(f) {
    const ph = f / N * TAU, sway = Math.sin(ph) * 1.6;
    blit(house);
    blit(panes[Math.sin(ph * 2) > -0.3 ? 0 : 1]);
    blit(door);
    blit(laces);
    part(() => {
      const lace = M("cream", null, 0.1);
      line([[33, 31], [29.4, 27.2], [26, 28], [25.4, 30.6], [28, 32.4], [33, 31.6]], 0.8, lace);
      line([[33, 31], [31.6, 34.6], [31, 38], [28 + sway, 43]], 0.8, lace);
      line([[34, 31], [30.4, 33], [27, 36], [23 + sway, 39]], 0.8, lace);
      for (const [x, y] of [[28 + sway, 43], [23 + sway, 39]]) ell(x, y + 0.6, 0.9, 1.4, M("gold"));
      ell(33, 31.2, 2.1, 2, lace);
    });
    // 煙
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = 54 + s * 7 + Math.sin(s * 6) * 2, y = Math.max(5, 8 - s * 4);
      part(() => {
        const m = M("white", (u, v) => (vn(u * 0.7 - s * 9, v * 0.7) - 0.5) * 0.2, 0.02);
        ell(x, y, 2 + s * 1.8, 2 + s, m);
        ell(x - 1.6 - s, y + 0.8, 1.2 + s, 1.1 + s * 0.6, m);
      });
    }
    if (f % 24 < 8) spark(46.5, 32, f % 24 < 4 ? 3 : 4, C("fff29a"));
  }

  return function(frame = 0) {
    fb.d.fill(0);
    post.length = 0;
    cur = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return shoe_shaped_house_hi;
},
function(){
const open_air_music_shell_hi = (() => {
  // 野外音楽堂　12fps・48コマ
  const UNIT = 76;
  const S = 164, N = 48, PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const Z = 160 / UNIT;
  const PX = u => 82 + (u - 36) * Z, PY = v => 82 + (v - 36) * Z;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function C(h) { const n = parseInt(h.slice(h[0] === "#" ? 1 : 0), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  function ramp(s, n = 14) {
    const src = s.split(" ").map(C), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8 + 0.5);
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
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.2, 0, 1);

  // 素材ごとの色段階（暗→明）
  const R = {
    red: ramp("3c0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a8"),
    gold: ramp("4a2410 7a4312 b8741a e8a52a ffd04a fff29a fffbe0"),
    wood: ramp("2c1410 4a2418 6e3a22 955530 bd7a44 e0a868 f6cf98"),
    green: ramp("0a2c30 12463a 1d6b46 2f9a52 62c45a b5e87a e6fbb8"),
    blue: ramp("121540 1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff eefaff"),
    steel: ramp("221f36 3d4260 646c8c 949db8 c6cee0 eef2fa ffffff"),
    cream: ramp("6e5a58 a89078 cdb79a ead9bd fbf0d8 fffaf0 ffffff"),
    white: ramp("5f6488 949db8 c6cee0 dfe4f2 eef2fa ffffff"),
    pink: ramp("4e1640 8e2a5c c4487c ec6e9c ff9dba ffd0dc fff0f4"),
    purple: ramp("1e1238 35205c 553a94 7f60c8 ab8ee8 d8c4ff f2eaff"),
    teal: ramp("082a38 0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 f0fffb"),
    dark: ramp("0e0a14 161020 2c2438 463c56 665a78 8a7e9c"),
    skin: ramp("6a3030 a85a48 d8886a f4b48a ffd6ae ffe8cc"),
    hair: ramp("2a1008 4a2418 6e3a22 955530 bd7a44 e0a868 ffdca0")
  };
  // 質感（明るさのゆらぎ）
  const T = {
    soft: (u, v) => (vn(u * 0.35, v * 0.35) - 0.5) * 0.07,
    grain: (u, v) => (Math.sin(v * 3.3 + vn(u * 0.17, v * 0.6) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 0.3, v * 2.2) - 0.5) * 0.13,
    vgrain: (u, v) => (Math.sin(u * 3.3 + vn(u * 0.6, v * 0.17) * 7) > 0.8 ? -0.13 : 0) + (vn(u * 2.2, v * 0.3) - 0.5) * 0.13,
    rock: (u, v, x, y) => (vn(u * 0.3, v * 0.3) - 0.5) * 0.26 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? -0.1 : 0),
    fur: (u, v, x, y) => (vn(x * 0.85, y * 0.24 + x * 0.1) - 0.5) * 0.24,
    brush: (u, v, x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 0.1,
    weave: (u, v, x, y) => ((x + y) & 2 ? 0.022 : -0.022) + (vn(u * 0.4, v * 0.4) - 0.5) * 0.06,
    speck: (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.88 ? -0.09 : h < 0.07 ? 0.08 : 0; },
    leather: (u, v, x, y) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.12 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.12
  };
  const M = (r, t = null, b = 0) => ({ r: typeof r === "string" ? R[r] || ramp(r) : r, t, b });

  function mk() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  const fb = mk(), scr = mk(), post = [];
  let cur = fb;
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    cur.d[y * S + x] = c;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0))), xb = Math.min(S - 3, Math.ceil(PX(u1)));
    const ya = Math.max(2, Math.floor(PY(v0))), yb = Math.min(S - 3, Math.ceil(PY(v1)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn(36 + (x + 0.5 - 82) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function sh(m, nx, ny, nz, u, v, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(nx, ny, nz, u, v, x, y);
    return pick(m.r, lt(nx, ny, nz) + m.b + (m.t ? m.t(u, v, x, y) : 0), x, y);
  }
  // 楕円球（a は傾き）
  function ell(cx, cy, rx, ry, m, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), r = Math.max(rx, ry);
    scan(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, p = (du * c + dv * s) / rx, q = (dv * c - du * s) / ry, d = p * p + q * q;
      return d > 1 ? 0 : sh(m, p * c - q * s, p * s + q * c, Math.sqrt(1 - d), u, v, x, y);
    });
  }
  // 太さが変わる丸棒（行ごとに必要な幅だけ走査する）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, w = Math.max(r0, r1);
    const ya = Math.max(2, Math.floor(PY(Math.min(y0, y1) - w))), yb = Math.min(S - 3, Math.ceil(PY(Math.max(y0, y1) + w)));
    for (let y = ya; y <= yb; y++) {
      const v = 36 + (y + 0.5 - 82) / Z;
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - w - y0) / dy, q = (v + w - y0) / dy;
        ta = cl(Math.min(p, q), 0, 1); tb = cl(Math.max(p, q), 0, 1);
      }
      const xa = Math.max(2, Math.floor(PX(Math.min(x0 + dx * ta, x0 + dx * tb) - w)));
      const xb = Math.min(S - 3, Math.ceil(PX(Math.max(x0 + dx * ta, x0 + dx * tb) + w)));
      for (let x = xa; x <= xb; x++) {
        const u = 36 + (x + 0.5 - 82) / Z;
        const k = cl(((u - x0) * dx + (v - y0) * dy) / l2, 0, 1), ex = u - x0 - k * dx, ey = v - y0 - k * dy;
        const r = r0 + (r1 - r0) * k, d = ex * ex + ey * ey;
        if (d > r * r) continue;
        const c = sh(m, ex / r, ey / r, Math.sqrt(1 - d / (r * r)), u, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function line(pts, r, m) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, m);
  }
  // 縁が面取りされた多角形
  function poly(pts, m, bev = 1.8) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[i], q = pts[j];
        if ((p[1] > v) !== (q[1] > v) && u < (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        const dx = q[0] - p[0], dy = q[1] - p[1], k = cl(((u - p[0]) * dx + (v - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = p[0] + k * dx - u, ey = p[1] + k * dy - v, e = ex * ex + ey * ey;
        if (e < best) { best = e; ox = ex; oy = ey; }
      }
      if (!inside) return 0;
      const e = Math.sqrt(best);
      if (e >= bev || e === 0) return sh(m, 0, 0, 1, u, v, x, y);
      const k = (1 - e / bev) * 0.85 / e;
      return sh(m, ox * k, oy * k, Math.sqrt(1 - Math.min(0.9, (ox * ox + oy * oy) * k * k)), u, v, x, y);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, m, r = 1, bev = 1.6) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const qx = Math.abs(u - cx) - w / 2 + r, qy = Math.abs(v - cy) - h / 2 + r;
      const e = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
      if (e < 0) return 0;
      if (e >= bev) return sh(m, 0, 0, 1, u, v, x, y);
      let nx = qx > 0 ? qx : 0, ny = qy > 0 ? qy : 0;
      if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
      const k = (1 - e / bev) * 0.85 / Math.hypot(nx, ny);
      nx *= u < cx ? -k : k; ny *= v < cy ? -k : k;
      return sh(m, nx, ny, Math.sqrt(1 - Math.min(0.9, nx * nx + ny * ny)), u, v, x, y);
    });
  }
  // 縦向き・横向きの円柱
  function cylv(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (u - x0) / w * 2 - 1;
      return sh(m, n, 0, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  function cylh(x0, y0, w, h, m) {
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      if (u < x0 || u > x0 + w || v < y0 || v > y0 + h) return 0;
      const n = (v - y0) / h * 2 - 1;
      return sh(m, 0, n, Math.sqrt(1 - n * n), u, v, x, y);
    });
  }
  // 輪（th は太さの割合）
  function ring(cx, cy, rx, ry, th, m) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const p = (u - cx) / rx, q = (v - cy) / ry, e = Math.hypot(p, q);
      if (e > 1 || e < 1 - th) return 0;
      const s = (e - 1 + th / 2) / (th / 2);
      return sh(m, p / e * s, q / e * s, Math.sqrt(1 - s * s), u, v, x, y);
    });
  }
  function dot(u, v, c, w = 1, h = w) {
    const x = Math.round(PX(u) - w / 2), y = Math.round(PY(v) - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  }
  // 1画素幅の細線
  function hair(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const ax = PX(pts[i - 1][0]), ay = PY(pts[i - 1][1]), bx = PX(pts[i][0]), by = PY(pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) set(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n), c);
    }
  }
  const ink = c => (0xff000000 | ((28 + ((c >> 16) & 255) * 0.24) << 16) | ((10 + ((c >> 8) & 255) * 0.2) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  function rim(L) {
    const d = L.d, add = [];
    for (let y = Math.max(1, L.y0 - 1); y <= Math.min(S - 2, L.y1 + 1); y++) {
      for (let x = Math.max(1, L.x0 - 1); x <= Math.min(S - 2, L.x1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) add.push(i, ink(n));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = Math.max(1, L.x0 - 1); L.y0 = Math.max(1, L.y0 - 1);
    L.x1 = Math.min(S - 2, L.x1 + 1); L.y1 = Math.min(S - 2, L.y1 + 1);
  }
  function bake(fn, edge = 1) {
    const prev = cur, L = mk();
    cur = L;
    fn();
    if (edge) rim(L);
    cur = prev;
    return L;
  }
  // 焼いた層を描き込み先へそのまま貼る
  function paste(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fb.d[y * S + x] = c; }
  function blit(L, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + dy, c);
      }
    }
  }
  // 行ごと・列ごとのずらし
  function rows(L, fx, dy = 0) {
    for (let y = L.y0; y <= L.y1; y++) {
      const dx = Math.round(fx(y));
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) plot(x + dx, y + Math.round(dy), c);
      }
    }
  }
  function cols(L, fy, dx = 0) {
    for (let x = L.x0; x <= L.x1; x++) {
      const dy = Math.round(fy(x));
      for (let y = L.y0; y <= L.y1; y++) {
        const c = L.d[y * S + x];
        if (c) plot(x + Math.round(dx), y + dy, c);
      }
    }
  }
  // (cu,cv) を支点に a だけ回し、(dx,dy) 画素ずらし、k 倍して重ねる
  function spin(L, a, cu, cv, dx = 0, dy = 0, k = 1) {
    const cx = PX(cu), cy = PY(cv), c = Math.cos(a), s = Math.sin(a);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let i = 0; i < 4; i++) {
      const px = ((i & 1 ? L.x1 + 1 : L.x0) - cx) * k, py = ((i & 2 ? L.y1 + 1 : L.y0) - cy) * k;
      const x = cx + dx + px * c - py * s, y = cy + dy + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const px = x + 0.5 - cx - dx, py = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + (px * c + py * s) / k), sy = Math.floor(cy + (py * c - px * s) / k);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const col = L.d[sy * S + sx];
        if (col) fb.d[y * S + x] = col;
      }
    }
  }
  // 毎コマ描く部品（輪郭つき）
  function part(fn) {
    cur = scr;
    fn();
    if (scr.x1 >= 0) {
      rim(scr);
      blit(scr);
      for (let y = scr.y0; y <= scr.y1; y++) scr.d.fill(0, y * S + scr.x0, y * S + scr.x1 + 1);
    }
    scr.x0 = scr.y0 = S; scr.x1 = scr.y1 = -1;
    cur = fb;
  }
  // きらめき（輪郭の後に重ねる）
  function spark(u, v, r, c = C("ffd04a")) { post.push([Math.round(PX(u)), Math.round(PY(v)), r, c]); }
  function grain(u, v, c, w = 2, h = w) { post.push([Math.round(PX(u)), Math.round(PY(v)), 0, c, w, h]); }
  const WHITE = C("ffffff");
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        out[i] = n ? ink(n) : 0;
      }
    }
    const put = (x, y, c) => { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; };
    for (const [x, y, r, c, w, h] of post) {
      if (!r) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
        continue;
      }
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) * 2 <= r ? WHITE : c;
        put(x + k, y, col); put(x, y + k, col);
      }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    ctx.putImageData(img, 0, 0);
  }

  const cx = 36, cy = 50;
  function put2(L) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { const c = L.d[y * S + x]; if (c) set(x, y, c); }
  }
  const stand = bake(() => {
    // 貝殻形の屋根
    for (const [rx, ry, bias] of [[30, 34, -0.04], [25, 28, 0.12], [20, 22, -0.02]]) {
      put2(bake(() => {
        scan(cx - rx - 3, cy - ry - 4, cx + rx + 3, cy + 2, (u, v, x, y) => {
          if (v > cy + 2) return 0;
          const ex = (u - cx) / rx, ey = Math.min(0, v - cy) / ry, ang = Math.atan2(-ey, ex);
          const rib = Math.abs(Math.sin(ang * 7)), e = Math.hypot(ex, ey);
          const lim = 1 + 0.075 * rib;
          if (e > lim) return 0;
          let k = 0.5 + bias + rib * 0.24 - ex * 0.14 - ey * 0.04;
          if (rib < 0.13) k -= 0.24;
          if (e > lim - 0.06) k += 0.14;
          else if (e > lim - 0.1) k -= 0.14;
          if (e < 0.83) k -= (0.83 - e) * 0.9;
          return pick(R.white, k + T.soft(u, v), x, y);
        });
      }));
    }
    put2(bake(() => {
      scan(cx - 16, cy - 18, cx + 16, cy + 2, (u, v, x, y) => {
        const q = Math.hypot((u - cx) / 15.4, Math.min(0, v - cy) / 17.4);
        if (q > 1 || v > cy + 2) return 0;
        const fold = Math.sin((u - cx) * 1.5 + Math.sin(v * 0.2)) * 0.09;
        if (q > 0.9) return pick(R.purple, 0.55 - (u - cx) * 0.008, x, y);
        return pick(R.purple, 0.12 + q * 0.2 + fold + Math.max(0, v - cy + 8) * 0.018, x, y);
      });
    }));
    // 舞台の側面と床板
    put2(bake(() => {
      ell(36, 58, 31.4, 8.2, (nx, ny, nz, u, v, x, y) => pick(R.wood, 0.4 - nx * 0.18 + ((u % 4 + 4) % 4 < 0.5 ? -0.16 : 0) + T.vgrain(u, v), x, y));
      cylv(4.6, 53, 62.8, 5.2, (nx, ny, nz, u, v, x, y) => pick(R.wood, 0.42 - nx * 0.2 + ((u % 4 + 4) % 4 < 0.5 ? -0.16 : 0) + T.vgrain(u, v), x, y));
      ell(36, 53, 31.4, 8.2, (nx, ny, nz, u, v, x, y) => {
        const row = Math.floor(v / 2.3), lx = ((u + row * 7.7) % 13 + 13) % 13;
        let k = 0.66 - nx * 0.1 + h2(row, Math.floor((u + row * 7.7) / 13)) * 0.12 + T.grain(u, v);
        if (v - row * 2.3 < 0.45 || lx < 0.5) k -= 0.24;
        if (nx * nx + ny * ny > 0.86) k += 0.1;
        return pick(R.wood, k, x, y);
      });
      for (let x = 12; x <= 60; x += 8) box(x, 61 + (x > 22 && x < 50 ? 2.4 : 0), 2.4, 2.6, M("gold", null, -0.22), 0.6, 0.8);
    }));
    // 譜面台とマイク
    put2(bake(() => {
      ell(36, 54.4, 5.2, 1.6, M("steel", null, -0.3));
      cylv(35.2, 40, 1.8, 14.4, M("steel", null, -0.04));
      ell(36, 39, 3.2, 3.7, M("steel", (u, v, x, y) => ((x + y) % 3 === 0 || (x - y + 165) % 3 === 0 ? -0.2 : 0.04), 0));
      box(33, 41.6, 6, 1.4, M("steel", null, -0.14), 0.4, 0.6);
    }));
  }, 0);
  const hues = ["red", "gold", "green", "blue", "pink"];
  const lamps = hues.concat("off").map(h => bake(() => {
    ell(36, 36, 2.8, 2.8, M("steel", null, -0.24));
    ell(36, 36, 2.1, 2.1, h === "off" ? M("steel", null, -0.04) : (nx, ny, nz, u, v, x, y) => pick(R[h], 0.86 - Math.hypot(nx + 0.3, ny + 0.3) * 0.36, x, y));
    dot(35.2, 35.2, h === "off" ? R.steel[10] : WHITE, 2);
  }));
  const noteCols = ["gold", "pink", "teal"].map(c => M(c, null, 0.12));
  const notes = [0, 1, 2].map(k => bake(() => {
    const m = noteCols[k];
    ell(35, 39, 2.7, 2.1, m, -0.4);
    box(36.6, 31, 1.3, 8.4, m, 0.3, 0.6);
    if (k === 1) {
      ell(42, 38, 2.7, 2.1, m, -0.4);
      box(43.6, 30, 1.3, 8.4, m, 0.3, 0.6);
      poly([[36.6, 31], [44.9, 29], [44.9, 32], [36.6, 34]], m, 0.8);
    } else {
      line([[37.6, 31.4], [40, 33.4], [41, 36]], 0.75, m);
    }
    dot(34, 38.2, WHITE, 2, 1);
  }));

  function scene(f) {
    blit(stand);
    // 順に色づく照明
    for (let k = 0; k < 7; k++) {
      const ang = PI * (0.1 + k * 0.133);
      const x = cx + Math.cos(ang) * 27.6, y = cy - Math.sin(ang) * 31.2;
      const on = (Math.floor(f / 4) + k) % 7;
      const hue = (k + Math.floor(f / 12)) % 5;
      blit(lamps[on < 4 ? hue : 5], (x - 36) * Z, (y - 36) * Z);
      if (on === 0) spark(x, y, 6, R[hues[hue]][11]);
    }
    // 舞い出る音符
    const path = [[24, -1], [36, 0.3], [48, 1]];
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = path[k][0] + path[k][1] * s * 13 + Math.sin(s * 9 + k) * 2, y = 44 - s * 34;
      blit(notes[k], (x - 36) * Z, (y - 36) * Z);
    }
    if (f % 24 < 10) spark(33.6, 38, f % 24 < 5 ? 3 : 4, C("eefaff"));
  }

  return function(frame = 0) {
    fb.d.fill(0);
    post.length = 0;
    cur = fb;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return open_air_music_shell_hi;
}
]);
