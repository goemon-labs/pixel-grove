window.pixelBatch("4401-hi",[
function(){
const sarauduon_crispy_hi = (() => {
  // 皿うどん　12fps・48コマ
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
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = Math.round((a < 0.15 || a > 0.8 ? 4 : 8) * Z);
    for (let k = 0; k <= len; k++) {
      const q = k / len, sx = (x + Math.sin(k / Z * 0.75 + a * TAU) * 1.4) * Z, sy = Math.round(by * Z - k);
      const w = 2 + Math.round(3.4 * Math.sin(q * Math.PI)), x0 = Math.round(sx - w / 2);
      for (let i = 0; i < w; i++) {
        if ((q < 0.18 || q > 0.8 || a > 0.85) && ((x0 + i + sy) & 1)) continue;
        pdot(x0 + i, sy, C(i === 0 ? "N" : i === w - 1 ? "N" : i === 1 ? "P" : "O"));
      }
    }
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

  function plate() {
    ell(34, 48, 29, 14, "MNOPW");
    ell(34, 47.4, 26.6, 12.4, "NOPW", { b: 0.08 });
    ell(34, 47, 25, 11.2, "NOOP", { tex: (v, x, y, u, w) => 0.66 - w * 0.2 - u * 0.08 });
    for (let k = 0; k <= 60; k++) {
      const a = k / 60 * TAU;
      dot(34 + Math.cos(a) * 27.7, 48 + Math.sin(a) * 13.1, k % 10 < 6 ? "C" : "B", 0.8, 0.45);
    }
    path([[10, 52], [16, 56.5], [24, 59.3]], "W", 0.45);
  }
  function noodles() {
    ell(34, 42, 23, 12, "bghi", { g: 0.3 });
    for (let k = 0; k < 230; k++) {
      const a = k * 2.39996, r = Math.sqrt((k % 47) / 47) * 1.02;
      const x = 34 + Math.cos(a) * 23 * r, y = 42 + Math.sin(a) * 11.8 * r;
      const d = h2(k, 3) * TAU, l = 2.5 + h2(k, 5) * 2.5;
      const pts = bez([x, y], [x + Math.cos(d) * l, y + Math.sin(d) * l * 0.5 - 1.5], [x + Math.cos(d + 1.3) * l, y + Math.sin(d + 1.3) * l * 0.6], [x + Math.cos(d + 0.5) * l * 1.5, y + Math.sin(d + 0.5) * l * 0.8], 6);
      const lit = (x - 34) / 23 + (y - 42) / 12;
      path(pts.map(q => [q[0], q[1] + 0.45]), "s", 0.4);
      path(pts, lit < -0.5 ? (k % 2 ? "j" : "i") : lit > 0.6 ? (k % 2 ? "h" : "g") : k % 5 === 0 ? "j" : k % 3 ? "i" : "h", 0.4);
    }
  }
  function hakusai(p, spine) {
    part(() => {
      poly(p, "wxyoo", { alt: (x, y) => vn(x * 0.5, y * 0.5) > 0.56 ? R("noWW") : null, bev: 1.4 });
      path(spine, "o", 0.8);
      path(spine.map(q => [q[0] + 0.5, q[1] + 0.6]), "n", 0.4);
      for (let k = 0; k < spine.length; k++) line(spine[k][0], spine[k][1], spine[k][0] + 2.2, spine[k][1] + 0.6, "o", 0.4, true);
    });
  }
  function carrot(p) {
    part(() => {
      poly(p, "abcde", { bev: 1 });
      const mx = (p[0][0] + p[2][0]) / 2, my = (p[0][1] + p[2][1]) / 2;
      line(mx - 1.6, my - 0.4, mx + 1.6, my + 0.4, "e", 0.4, true);
      dot(mx - 0.8, my + 0.8, "e", 0.45); dot(mx + 1, my - 0.8, "c", 0.45);
    });
  }
  function shrimp(x, y, m) {
    part(() => {
      const at = a => [x + Math.cos(a) * 5.4 * m, y + Math.sin(a) * 5];
      const arc = [];
      for (let k = 0; k <= 12; k++) arc.push(at(2 + k * 0.33));
      tube(arc, 3.1, 1.3, "4589", { tex: (v, lx, ly, t, s) => v + ((t * 7) % 1 < 0.18 ? -0.26 : (t * 7) % 1 < 0.34 ? 0.16 : 0) });
      for (const a of [2.6, 3.4, 4.2, 5]) line(x + Math.cos(a) * 2 * m, y + Math.sin(a) * 1.9, x + Math.cos(a) * 7.4 * m, y + Math.sin(a) * 6.9, "4", 0.4, true);
      path(arc.map((q, k) => [q[0] + (x - q[0]) * -0.2, q[1] + (y - q[1]) * -0.2 - 0.3]).slice(3, 8), "9", 0.45, true);
      const [tx, ty] = at(5.9);
      poly([[tx - m, ty], [tx + 5 * m, ty + 2], [tx + 2 * m, ty + 3], [tx + 2.4 * m, ty + 7], [tx - m, ty + 3]], "234", { bev: 1 });
      line(tx, ty + 1, tx + 3.6 * m, ty + 2.2, "5"); line(tx, ty + 2, tx + 1.8 * m, ty + 5.4, "5");
    });
  }
  function toppings() {
    hakusai([[19, 36], [21, 32], [23, 30], [26, 31], [28, 32], [26, 38], [21, 39]], [[21, 37], [23, 35], [25, 33], [27, 32]]);
    hakusai([[34, 27], [38, 26], [41, 27], [42, 33], [39, 34], [36, 33]], [[37, 32], [38, 30], [39, 28]]);
    hakusai([[30, 43], [33, 41.5], [36, 41], [39, 44], [33, 46]], [[32, 43], [35, 43], [37, 44]]);
    carrot([[26, 28], [31, 26], [33, 30], [28, 31]]);
    carrot([[36, 37], [41, 35], [42, 40], [37, 41]]);
    carrot([[20, 44], [25, 43], [26, 46], [21, 47]]);
    part(() => { ell(31, 30.5, 3.4, 2.4, "pqrs"); strokes(10, 31, 30.5, 2.5, 1.5, 1, 0.3, ["t"], 4); });
    part(() => { ell(44, 33, 2.8, 2.2, "uvwx"); ell(46, 34, 2, 1.8, "uvwx"); dot(43, 32, "y", 0.8); });
    shrimp(29, 36, 1);
    shrimp(45, 39, -1);
  }
  function scene(f, p) {
    use("plate", plate, 0, 0, false);
    use("noodles", noodles);
    const d1 = Math.round(2 * Math.sin(p) * 2) / 2, d2 = Math.round(2 * Math.sin(p + 2.2) * 2) / 2;
    use("sauce" + d1 + "," + d2, () => {
      const o = { g: 0.22, tex: (v, x, y) => v + (vn(x * 0.45, y * 0.6) > 0.68 ? 0.17 : 0) };
      ell(34, 36, 17, 9, "rsth", o);
      ell(24, 40, 7, 5, "rst", o);
      ell(44, 40, 8, 5, "rst", o);
      tube([[20, 41], [19, 47 + d1]], 2.5, 1.9, "rsth", o);
      tube([[46, 42], [47, 49 + d2]], 2.6, 2, "rsth", o);
      tube([[34, 43], [33, 48 - d1]], 2.2, 1.7, "rst", o);
      for (const [x, y] of [[19, 46 + d1], [47, 48 + d2], [33, 47 - d1]]) { dot(x - 0.7, y - 0.3, "j", 0.45, 1.2); dot(x - 0.7, y + 1, "W", 0.45); }
      path(bez([20, 33], [24, 28], [31, 27], [36, 28], 10), "i", 0.45, true);
    });
    use("toppings", toppings, 0, 0, false);
    const t = Math.floor(f / 8) % 6;
    const gl = [[27, 33], [39, 35], [46, 39], [20, 43], [34, 31], [30, 37]][t];
    spark(gl[0], gl[1], f % 8 < 4 ? 2 : 1);
    glint(25, 37, "W", 1.2, 0.45); glint(41, 39.5, "W", 0.8, 0.45); glint(37, 45, "j", 1.2, 0.45);
    steam(23, 26, f, 0, 12);
    steam(34, 22, f, 8, 10);
    steam(47, 27, f, 16, 12);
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
return sarauduon_crispy_hi;
},
function(){
const taimeshi_pot_hi = (() => {
  // 鯛めし　12fps・48コマ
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
  function spark(x, y, r, col = "i") {
    const a = Math.round(x * Z), b = Math.round(y * Z), n = Math.round(r * Z * 1.25), c = C(col), w = C("W");
    for (let k = 0; k <= n; k++) {
      const q = k <= n * 0.55 ? w : c;
      pdot(a - k, b, q); pdot(a + k, b, q); pdot(a, b - k, q); pdot(a, b + k, q);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) { pdot(a + i, b + j, w); if (n > 3) pdot(a + i * 2, b + j * 2, c); }
  }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = Math.round((a < 0.15 || a > 0.8 ? 4 : 8) * Z);
    for (let k = 0; k <= len; k++) {
      const q = k / len, sx = (x + Math.sin(k / Z * 0.75 + a * TAU) * 1.4) * Z, sy = Math.round(by * Z - k);
      const w = 2 + Math.round(3.4 * Math.sin(q * Math.PI)), x0 = Math.round(sx - w / 2);
      for (let i = 0; i < w; i++) {
        if ((q < 0.18 || q > 0.8 || a > 0.85) && ((x0 + i + sy) & 1)) continue;
        pdot(x0 + i, sy, C(i === 0 ? "N" : i === w - 1 ? "N" : i === 1 ? "P" : "O"));
      }
    }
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

  const glaze = (v, x, y) => v + (h2(x * 5 | 0, y * 5 | 0) > 0.93 ? 0.2 : 0) + (vn(x * 0.35, y * 0.5) - 0.5) * 0.16;
  function pot() {
    part(() => { ell(9, 45, 4, 3.5, "pqrs", { tex: glaze }); ell(59, 45, 4, 3.5, "pqrs", { tex: glaze }); });
    part(() => {
      poly([[9, 42], [59, 42], [56, 55], [49, 61], [19, 61], [12, 55]], "pqrrs", { bev: 7, tex: glaze });
      for (let x = 15; x < 55; x += 6) { path([[x, 53], [x + 1, 55], [x + 2, 56]], "m", 0.45, true); path([[x + 2, 56], [x + 3, 54.5], [x + 4, 53]], "l", 0.45, true); }
      line(12, 50, 56, 50, "l", 0.45, true); line(12, 50.8, 56, 50.8, "q", 0.45, true);
      path([[11, 45], [13, 52], [17, 57]], "t", 0.8, true);
      poly([[22, 60.5], [28, 60.5], [27, 62.4], [23, 62.4]], "q"); poly([[40, 60.5], [46, 60.5], [45, 62.4], [41, 62.4]], "q");
    });
    part(() => { ell(34, 42, 27, 9, "pqrst", { tex: glaze }); });
    path(bez([8, 43], [14, 52], [50, 53], [60, 43], 20), "t", 0.45, true);
    part(() => {
      ell(34, 41, 23.4, 7.2, "lmnoW", { b: 0.05 });
      for (let k = 0; k < 190; k++) {
        const a = k * 2.39996, r = Math.sqrt((k + 0.5) / 190) * 0.93;
        const x = 34 + Math.cos(a) * 23 * r, y = 41 + Math.sin(a) * 6.8 * r, d = h2(k, 9) * 3.14;
        line(x, y + 0.5, x + Math.cos(d) * 1.1, y + Math.sin(d) * 0.7 + 0.5, "l", 0.45, true);
        line(x, y, x + Math.cos(d) * 1.1, y + Math.sin(d) * 0.7, k % 3 ? "W" : "o", 0.45, true);
      }
      for (let k = 0; k < 16; k++) dot(14 + h2(k, 1) * 40, 38 + h2(k, 2) * 9, k % 2 ? "d" : "t", 0.45);
    });
  }
  function tai() {
    part(() => {
      poly([[47, 36], [52, 31], [58, 28], [55.5, 37], [59, 44], [53, 42], [48, 41]], "2345", { bev: 1.2 });
      for (let k = 0; k < 6; k++) line(49, 37.5 + k * 0.6, 56.5 - Math.abs(k - 2.5) * 0.3, 30 + k * 2.6, k % 2 ? "5" : "2", 0.4, true);
    });
    part(() => {
      poly([[24, 33], [29, 27], [33, 25], [37, 27], [42, 28], [46, 34]], "2345", { bev: 1 });
      for (let x = 28; x < 44; x += 2) line(x, 33, x + 2.4, 26, "1", 0.4, true);
    });
    part(() => {
      tube(bez([15, 40], [22, 29], [39, 29], [51, 39], 14), 5.5, 3, "2345");
      ell(28, 37, 13, 6.5, "23458");
      ell(27, 41, 11, 3, "789", { b: 0.05 });
      // うろこ
      for (let row = 0; row < 6; row++) for (let k = 0; k < 10; k++) {
        const x = 25 + k * 2.6 + (row % 2) * 1.3, y = 32 + row * 1.7;
        path([[x, y - 0.7], [x + 0.9, y], [x, y + 0.7]], row < 3 ? "2" : "4", 0.4, true);
        dot(x - 0.2, y, row < 3 ? "5" : "9", 0.4);
      }
      // 焼き目
      for (const x of [30, 36, 42]) {
        path([[x, 33], [x + 1.4, 36], [x + 3, 39]], "r", 0.9, true);
        path([[x + 0.8, 33.6], [x + 2, 36], [x + 3.4, 38.4]], "q", 0.45, true);
        path([[x - 0.7, 33.4], [x + 0.6, 36.6], [x + 2, 39.2]], "e", 0.4, true);
      }
      path(bez([23, 32.5], [26, 35], [25.5, 39], [23, 42], 10), "1", 0.5, true);
      path(bez([17, 34], [24, 29.5], [36, 29], [46, 33], 12), "8", 0.45, true);
      ell(18, 36, 2.8, 2.8, "noW"); eye(17.5, 36, false, 1.4, 1.5);
      path([[13, 40.5], [15.5, 41.8], [18.5, 42]], "1", 0.5, true);
      poly([[27, 39], [34, 40.5], [30, 44.6]], "345", { bev: 0.8 });
      line(28, 39.6, 30.5, 43, "2", 0.4, true); line(29.5, 40, 32.5, 41.5, "2", 0.4, true);
    });
  }
  function herbs() {
    for (const [x, y] of [[20, 45], [44, 45]]) {
      part(() => {
        ell(x - 2.6, y, 2.9, 2.1, "vwxy"); ell(x + 2.6, y, 2.9, 2.1, "vwxy"); ell(x, y - 2.5, 2.1, 2.7, "vwxy");
        line(x, y, x - 4, y - 0.3, "y", 0.4, true); line(x, y, x + 4, y - 0.3, "y", 0.4, true); line(x, y, x, y - 4, "y", 0.4, true);
        line(x, y, x + 1, y + 3.2, "v", 0.5);
      });
    }
  }
  function lid() {
    const y = 16.5;
    part(() => {
      poly([[16, y + 2], [20, y - 4], [28, y - 7], [40, y - 7], [48, y - 4], [52, y + 2]], "pqrst", { bev: 4, tex: glaze });
      ell(34, y + 2, 19, 3, "pqrs", { tex: glaze });
      path(bez([19, y - 1], [26, y - 3.6], [42, y - 3.6], [49, y - 1], 14), "m", 0.45, true);
      for (let x = 23; x < 46; x += 5.5) { ell(x, y - 0.3, 1.3, 1.1, "lmn"); }
      path([[21, y - 3], [24, y - 5], [29, y - 6.2]], "t", 0.8, true);
      path([[18, y + 3], [26, y + 4.4], [34, y + 4.8]], "t", 0.4, true);
      ell(34, y - 8, 5.2, 2.6, "qrst", { tex: glaze });
      line(31, y - 9, 34, y - 9.6, "d", 0.45, true);
    });
  }
  function scene(f, p) {
    use("pot", pot);
    use("tai", tai);
    use("herbs", herbs);
    use("lid", lid, 0, 2.4 * Math.sin(p * 2));
    steam(12, 34, f, 0, 14);
    steam(56, 26, f, 12, 12);
    steam(21, 29, f, 6, 6);
    steam(46, 26, f, 18, 5);
    if (f % 12 < 6) spark(40, 39, 1);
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
return taimeshi_pot_hi;
},
function(){
const chinsuko_hi = (() => {
  // ちんすこう　12fps・48コマ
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

  function cloth() {
    const weave = (v, x, y) => {
      const a = Math.floor((x * 0.82 + y * 0.57) * 2.4), b = Math.floor((y * 0.82 - x * 0.57) * 2.4);
      return v + (((a + b) & 1) ? 0.07 : -0.07) + (b % 6 === 0 ? 0.08 : 0);
    };
    poly([[5, 49], [28, 38], [63, 47], [42, 61]], "!$%&", { bev: 1.6, tex: weave });
    path([[12, 49], [40, 58]], "%", 0.45); path([[27, 41], [55, 48]], "&", 0.45);
    // 絣の十字柄
    for (let k = 0; k < 7; k++) {
      const x = 13 + k * 7, y = 49 + (k % 3) * 2 - 1;
      line(x - 0.9, y, x + 0.9, y, "D", 0.45, true); line(x, y - 0.9, x, y + 0.9, "D", 0.45, true);
    }
    for (let k = 0; k <= 22; k++) { const t = k / 22; dot(8 + t * 33.5, 49.3 + t * 9.6, "C", 0.8, 0.45); dot(59.6 - t * 17.4, 47.1 + t * 12, "B", 0.8, 0.45); }
  }
  // 波形の縁を持つ焼き菓子。a,b は切り口の有無
  function cookie(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(2, Math.round(Math.hypot(dx, dy) / 4.6));
    for (let k = 0; k <= n; k++) {
      const x = x0 + dx * k / n, y = y0 + dy * k / n;
      ell(x, y - 3.6, 2.6, 2.3, "ghim"); ell(x, y + 3.6, 2.6, 2.3, "gshi");
    }
    tube([[x0, y0], [x1, y1]], 4.2, 4.2, "hhimn", { g: 0.2, tex: (v, x, y, t, s) => v * 0.72 + 0.2 + (Math.abs(s) > 0.66 ? -0.16 : 0.05) + (vn(x * 1.1, y * 1.1) - 0.5) * 0.18 });
    for (let k = 1; k < n; k++) {
      const x = x0 + dx * k / n, y = y0 + dy * k / n;
      line(x - 0.6, y - 1, x + 0.6, y + 1, "s", 0.5, true); line(x - 1.1, y - 1.2, x + 0.1, y + 0.8, "n", 0.4, true);
    }
    for (let k = 0; k < 14; k++) {
      const t = h2(k, x0 | 0), x = x0 + dx * t, y = y0 + dy * t + (h2(k, y0 | 0) - 0.5) * 8;
      dot(x, y, k % 3 ? "t" : "o", 0.4);
    }
    path([[x0, y0 + 3.2], [x1, y1 + 3.2]], "g", 0.45, true);
    for (const [on, x, y] of [[a, x0, y0], [b, x1, y1]]) if (on) {
      ell(x, y, 1.6, 4, "immn", { g: 0.35, over: true });
      for (let k = 0; k < 6; k++) dot(x + (h2(k, 4) - 0.5) * 2, y - 3 + k * 1.2, "h", 0.4);
    }
  }
  function stack() {
    part(() => cookie(14, 43, 37, 35));
    part(() => cookie(31, 35, 54, 44));
    part(() => cookie(20, 31, 43, 27));
  }
  function scene(f, p) {
    use("cloth", cloth);
    use("stack", stack, 0, 0, true);
    const t = f < 16 ? 0 : f < 22 ? (f - 16) / 2 : f < 36 ? 3 : (48 - f) / 4;
    const lift = Math.sin(Math.min(1, t / 3) * Math.PI) * 1.5;
    use("left", () => cookie(19, 51, 30, 50, false, true), -t, -t - lift);
    use("right", () => cookie(36, 50, 47, 48, true, false), t, t * 0.6 - lift);
    if (t < 0.3) { path([[33, 45.5], [32, 49], [33.6, 51.6], [33, 54]], "s", 0.45); path([[33.4, 46], [32.5, 49]], "m", 0.4); }
    if (f >= 16 && f < 38) {
      const a = (f - 16) / 22;
      for (let k = 0; k < 24; k++) {
        const an = k * 2.4, r = 3 + a * (6 + k % 5 * 2.2);
        const x = 33 + Math.cos(an) * r, y = 47 + Math.sin(an) * r * 0.8 - a * 6 + a * a * 9;
        if (a < 0.75 || k % 2) glint(x, y, k % 3 ? "m" : "h", k % 4 ? 0.45 : 1.1);
      }
    }
    if (f >= 2 && f < 14) spark(26, 27, f < 8 ? 2 : 1);
    if (f >= 38) spark(48, 40, f < 43 ? 2 : 1);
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
return chinsuko_hi;
},
function(){
const karinto_hi = (() => {
  // かりんとう　12fps・48コマ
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
  function spark(x, y, r, col = "i") {
    const a = Math.round(x * Z), b = Math.round(y * Z), n = Math.round(r * Z * 1.25), c = C(col), w = C("W");
    for (let k = 0; k <= n; k++) {
      const q = k <= n * 0.55 ? w : c;
      pdot(a - k, b, q); pdot(a + k, b, q); pdot(a, b - k, q); pdot(a, b + k, q);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) { pdot(a + i, b + j, w); if (n > 3) pdot(a + i * 2, b + j * 2, c); }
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

  function stick(x0, y0, x1, y1) {
    part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const gloss = (v, x, y) => v * 0.9 + (vn(x * 1.3, y * 1.3) - 0.5) * 0.28;
      tube([[x0, y0], [mx + 1, my - 0.8], [x1, y1]], 3.3, 3, "pqrs", { tex: gloss });
      ell(x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 + 1, 2.7, 2.7, "pqr", { tex: gloss });
      ell(x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.72 - 1, 2.5, 2.5, "qrst", { tex: gloss });
      const a = (t, o) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - o];
      path([a(0.12, 0.8), a(0.3, 1.8), a(0.5, 2.1)], "t", 0.8, true);
      path([a(0.16, 1.2), a(0.34, 2.2)], "d", 0.4, true);
      dot(a(0.74, 2)[0], a(0.74, 2)[1], "m", 0.8, 0.45);
      for (let k = 0; k < 9; k++) { const q = a(h2(k, x0 | 0), (h2(k, y0 | 0) - 0.6) * 4); dot(q[0], q[1], k % 3 ? "p" : "t", 0.4); }
    });
  }
  const list = [[17, 35, 28, 27], [28, 25, 40, 32], [42, 28, 49, 39], [12, 40, 23, 35], [22, 30, 36, 38], [34, 25, 27, 37], [37, 38, 50, 34], [23, 22, 33, 28], [14, 37, 30, 42], [30, 42, 45, 40], [38, 30, 34, 42]];
  function pile() {
    ell(30, 40, 24, 8, "pqr");
    for (const s of list) stick(s[0], s[1], s[2], s[3]);
  }
  function bowl() {
    const wood = (v, x, y) => {
      const g = Math.sin((y - Math.pow((x - 30) / 14, 2) * -2.2) * 2.3 + vn(x * 0.25, y * 0.5) * 5);
      return v + (g > 0.72 ? -0.22 : g < -0.8 ? 0.1 : 0);
    };
    poly([[5, 40], [15, 45], [30, 47], [45, 45], [55, 40], [52, 51], [43, 59], [17, 59], [8, 51]], "qrstt", { bev: 7, tex: wood });
    path(bez([8, 48], [18, 56], [44, 56], [53, 46], 16), "q", 0.45);
    path(bez([8, 48.9], [18, 57], [44, 57], [53, 46.8], 16), "d", 0.4);
    path([[10, 45.5], [18, 49.5], [28, 51]], "e", 0.8, true);
    poly([[19, 58.5], [41, 58.5], [40, 62], [20, 62]], "qrr", { bev: 1.5 });
    part(() => {
      tube(bez([5, 40], [14, 48], [46, 48], [55, 40], 16), 1.9, 1.9, "rsted", { tex: wood });
      path(bez([7, 40.6], [15, 46.8], [44, 46.8], [53, 40.6], 16), "d", 0.4, true);
    });
  }
  function scene(f, p) {
    use("pile", pile);
    const hot = Math.floor(f / 4) % 12;
    list.forEach((s, i) => {
      if ((i * 5) % 12 !== hot) return;
      const a = t => [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t - 2];
      path([a(0.2), a(0.5), a(0.75)], "n", 0.45, true);
      const q = a(0.4); spark(q[0], q[1], 1.4, "m");
    });
    use("bowl", bowl);
    const q = (1 - Math.cos(p)) / 2;
    const cx = 54 - q * 4, cy = 55, a = 1.25 - q * 2.5;
    xf(layer("roll", () => stick(24, 24, 36, 24)), { cx: 30, cy: 24, a, dx: cx - 30, dy: cy - 24 });
    const gl = [[23, 30], [40, 27], [46, 36], [30, 34]][Math.floor(f / 12)];
    if (f % 12 < 8) spark(gl[0], gl[1], f % 12 < 4 ? 2 : 1);
    if (f % 24 < 6) spark(cx - 2, cy - 4, 1);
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
return karinto_hi;
},
function(){
const sweet_chestnut_kinton_hi = (() => {
  // 栗きんとん　12fps・48コマ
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

  function dish() {
    ell(34, 51, 29, 10, "QRSTU");
    ell(34, 49.6, 27.4, 8.4, "RSTU", { b: 0.05 });
    ell(34, 49, 26, 7, "QRS", { g: 0.02 });
    for (let k = 0; k <= 70; k++) {
      const a = k / 70 * TAU;
      dot(34 + Math.cos(a) * 28.2, 50.6 + Math.sin(a) * 9.3, Math.sin(a) > 0 ? (Math.cos(a) < 0 ? "i" : "h") : "g", 0.8, 0.45);
    }
    path([[12, 56], [20, 58.6], [28, 60]], "U", 0.8, true);
    path([[13, 47], [18, 45], [25, 43.6]], "T", 0.45, true);
    for (const [x, y] of [[52, 49], [56, 51], [50, 53]]) { dot(x, y, "h", 0.45); dot(x + 0.5, y - 0.5, "j", 0.4); }
  }
  function kinton(x, y) {
    part(() => {
      const grain = (v, px, py) => v * 0.82 + 0.14 + (h2(px * 3 | 0, py * 3 | 0) - 0.5) * 0.17 + (vn(px * 0.8, py * 0.8) - 0.5) * 0.14;
      ell(x, y, 11, 9, "ghijn", { tex: grain });
      poly([[x - 7.4, y - 5], [x - 4, y - 9], [x - 1, y - 11], [x + 1, y - 14.4], [x + 3, y - 10.4], [x + 5.4, y - 8.6], [x + 7.4, y - 5]], "hijn", { bev: 3, tex: grain });
      for (const [ex, ey] of [[-9, 2], [-6, 6.4], [-1.5, 8.4], [4, 7.6], [8.6, 3.4]]) {
        const pts = bez([x + 1, y - 11.4], [x + ex * 0.2, y - 8], [x + ex, y - 4], [x + ex, y + ey], 12);
        path(pts.slice(1, -1), "h", 0.45, true);
        path(pts.slice(1, -2).map(q => [q[0] + 0.5, q[1]]), "g", 0.4, true);
        path(pts.slice(2, -2).map(q => [q[0] + 1.2, q[1]]), "n", 0.4, true);
      }
      // 栗の粒
      for (const [a, b] of [[-5, 1], [3, 3], [6, -2], [-2, -5]]) { ell(x + a, y + b, 1.3, 1, "hij", { over: true }); dot(x + a - 0.4, y + b - 0.4, "n", 0.4); }
      dot(x + 0.6, y - 13, "o", 0.45, 1.2);
    });
  }
  function chestnut() {
    part(() => {
      poly([[48, 46], [54, 38], [56, 35.6], [58, 39], [63, 46], [62.4, 52], [56, 55], [50, 52]], "pqrst", { bev: 5 });
      for (let k = -3; k <= 3; k++) path(bez([56, 37], [56 + k * 2, 41], [56 + k * 3, 46], [56 + k * 2.2, 52], 10), k % 2 ? "q" : "t", 0.4, true);
      path([[51, 45], [52.5, 42], [54.5, 39.6]], "e", 0.8, true);
      dot(52, 43, "m", 0.45, 1.2);
      ell(56, 52.4, 6.6, 3, "klmn", { over: true, g: 0.3 });
      path(bez([49.6, 51], [53, 48.6], [59, 48.6], [62.6, 51], 10), "p", 0.45, true);
      line(56, 35, 56.6, 33.4, "m", 0.45);
    });
  }
  function scene(f, p) {
    use("dish", dish);
    const hop = (x, y, ph, i) => {
      const t = (f + 48 - ph) % 48;
      const h = t < 10 ? Math.sin(t / 10 * Math.PI) * 5 : 0;
      const sq = t === 10 || t === 11 ? 1 : 0;
      xf(layer("k" + i, () => kinton(x, y)), { cx: x, cy: y + 9, dy: -h, sx: sq ? 1.07 : 1, sy: sq ? 0.91 : 1 });
      if (t >= 10 && t < 16) for (const s of [-1, 1]) {
        glint(x + s * (10 + (t - 10) * 0.8), y + 7 - (t - 10) * 0.7, "j", 0.8);
        glint(x + s * (8 + (t - 10) * 1.1), y + 9, "n", 0.45);
      }
    };
    hop(29, 33, 0, 0);
    hop(18, 46, 16, 1);
    hop(40, 47, 32, 2);
    use("chestnut", chestnut);
    const spots = [[10, 24], [48, 20], [40, 30], [12, 39], [53, 29], [20, 18]];
    spots.forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(s[0], s[1], t < 3 || t > 5 ? 1 : 2, "h");
      else if (t < 14) glint(s[0], s[1] + (t - 8), "h");
    });
    glint(26, 31, "i", 0.45); glint(36, 45, "i", 0.45); glint(15, 43, "W"); glint(32, 27, "W", 0.45);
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
return sweet_chestnut_kinton_hi;
},
function(){
const jalebi_sweet_hi = (() => {
  // ジャレビ　12fps・48コマ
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

  function dish() {
    ell(34, 50, 28, 11.5, "MNOPW");
    ell(34, 49.4, 26.4, 10.2, "NOPW", { b: 0.08 });
    ell(34, 49, 25, 9, "NOOP", { tex: (v, x, y, u, w) => 0.66 - w * 0.2 - u * 0.08 });
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * TAU, x = 34 + Math.cos(a) * 26.8, y = 49.8 + Math.sin(a) * 10.5;
      dot(x, y, "g", 0.8, 0.45); dot(x, y - 0.45, "i", 0.4);
    }
    ell(34, 52, 18, 5.4, "bcd", { b: 0.05 });
    path(bez([21, 52], [26, 56], [36, 57], [44, 55], 12), "e", 0.45, true);
    path([[10, 52], [15, 56], [22, 58.6]], "W", 0.45);
  }
  function coilPts(cx, cy, r, turn) {
    const pts = [];
    for (let k = 0; k <= 56; k++) {
      const t = k / 56, a = turn + t * TAU * 2.25, rr = 1 + t * (r - 1);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75]);
    }
    return pts;
  }
  const coils = [[23, 31, 13, 0.4, 0], [45, 33, 13, 2.6, 8], [33, 45, 14, 4.4, 16]].map(c => ({ pts: coilPts(c[0], c[1], c[2], c[3]), ph: c[4] }));
  function fry(pts) {
    part(() => {
      tube(pts, 2.2, 2.55, "abcde", { g: 0.24, tex: (v, x, y) => v * 0.92 + 0.06 + (h2(x * 3 | 0, y * 3 | 0) > 0.95 ? 0.2 : 0) });
      for (let k = 2; k < 55; k++) {
        const a = pts[k - 1], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        let nx = -dy / l, ny = dx / l;
        if (nx * -0.45 + ny * -0.55 < 0) { nx = -nx; ny = -ny; }
        if (k % 7 < 4) dot(pts[k][0] + nx * 0.9, pts[k][1] + ny * 0.9, "e", 0.45);
      }
    });
  }
  function scene(f, p) {
    use("dish", dish);
    coils.forEach((c, i) => {
      use("c" + i, () => fry(c.pts));
      const h = Math.floor(((f + c.ph) % 24) / 24 * 56);
      for (let k = 0; k < 9; k++) {
        const q = c.pts[Math.min(56, h + k)];
        dot(q[0] - 0.2, q[1] - 0.9, k > 2 && k < 6 ? "j" : "e", k > 1 && k < 7 ? 0.8 : 0.45);
      }
      const q = c.pts[Math.min(56, h + 4)];
      glint(q[0] - 0.3, q[1] - 1.2, "W", 0.8, 0.45);
    });
    for (const [x, y, off] of [[12, 34, 0], [55, 38, 12], [24, 54, 6]]) {
      const t = (f + off) % 24;
      part(() => {
        const len = t < 14 ? t / 3 : 1;
        tube([[x, y - 0.6], [x, y + len]], 1.1, t < 14 ? 1.8 : 0.9, "bcde", { b: 0.08 });
        dot(x - 0.5, y + len - 0.6, "j", 0.45, 0.8);
      }, false);
      if (t >= 14 && t < 22) {
        const d = t - 14, yy = y + 6 + d * d * 0.22;
        if (yy < 61) {
          part(() => { ell(x, yy + 0.8, 1.1, 1.4, "bcde", { b: 0.1 }); poly([[x - 0.8, yy + 0.2], [x, yy - 1.6], [x + 0.8, yy + 0.2]], "d"); dot(x - 0.4, yy + 0.3, "j", 0.4); });
        }
      }
    }
    if (f % 16 < 8) {
      const s = [[18, 22], [52, 26], [40, 40]][Math.floor(f / 16)];
      spark(s[0], s[1], f % 16 < 4 ? 2 : 1);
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
return jalebi_sweet_hi;
},
function(){
const tres_tamales_hi = (() => {
  // タマル　12fps・48コマ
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
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = Math.round((a < 0.15 || a > 0.8 ? 4 : 8) * Z);
    for (let k = 0; k <= len; k++) {
      const q = k / len, sx = (x + Math.sin(k / Z * 0.75 + a * TAU) * 1.4) * Z, sy = Math.round(by * Z - k);
      const w = 2 + Math.round(3.4 * Math.sin(q * Math.PI)), x0 = Math.round(sx - w / 2);
      for (let i = 0; i < w; i++) {
        if ((q < 0.18 || q > 0.8 || a > 0.85) && ((x0 + i + sy) & 1)) continue;
        pdot(x0 + i, sy, C(i === 0 ? "N" : i === w - 1 ? "N" : i === 1 ? "P" : "O"));
      }
    }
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

  // 皮の筋: 葉脈のような細い縞
  const husk = (ang, k) => (v, x, y) => {
    const s = y * Math.cos(ang) - x * Math.sin(ang);
    const q = Math.sin(s * k + vn(x * 0.2, y * 0.2) * 3);
    return v * 0.85 + 0.08 + (q > 0.82 ? -0.2 : q < -0.7 ? 0.09 : 0);
  };
  function sheet() {
    poly([[4, 50], [11, 46.5], [18, 43], [42, 41], [54, 44], [64, 49], [52, 58], [38, 60.5], [24, 61]], "uvwx", { bev: 2.5, tex: husk(0.1, 4.2) });
    path(bez([7, 50], [24, 47], [44, 52], [61, 50], 16), "x", 0.45, true);
    path([[14, 54], [30, 57], [50, 57]], "u", 0.45, true); path([[16, 47], [30, 43.8], [44, 44]], "y", 0.4, true);
  }
  function tied() {
    part(() => {
      for (const p of [[[8, 21], [14, 25], [14, 37], [7, 42], [6, 36], [9, 31], [5, 26]], [[52, 22], [46, 26], [46, 38], [53, 43], [54, 36], [51, 31], [55, 27]]]) poly(p, "klmn", { bev: 1.2, tex: husk(0.3, 5) });
      for (let k = 0; k < 5; k++) { line(14, 27 + k * 2.4, 6.5, 23 + k * 4, "k", 0.4, true); line(46, 28 + k * 2.3, 53.5, 24 + k * 4.2, "k", 0.4, true); }
    });
    part(() => {
      poly([[13, 25], [20, 21], [40, 21], [47, 26], [47, 37], [40, 42], [20, 42], [13, 37]], "klmnn", { bev: 6, tex: husk(0.04, 3.4) });
      for (const y of [25, 29, 34, 38]) { path(bez([14, y], [24, y - 1.2], [36, y + 2], [46, y + 1], 14), "l", 0.45, true); path(bez([14, y + 0.6], [24, y - 0.6], [36, y + 2.6], [46, y + 1.6], 14), "n", 0.4, true); }
      path([[17, 23], [28, 22], [42, 23.4]], "o", 0.8, true);
    });
    part(() => {
      for (const x of [16, 44]) {
        tube([[x + 0.6, 21.6], [x - 0.3, 41.4]], 1.3, 1.3, "rst", { tex: (v, px, py, t) => v + ((t * 16) % 1 < 0.35 ? -0.22 : 0.06) });
      }
      for (const [a, b, c] of [[16, 12, 18.4], [16, 19.4, 17], [44, 40.6, 17], [44, 48.4, 18.4]]) tube([[a, 22], [(a + b) / 2, c + 0.8], [b, c]], 0.9, 0.6, "rst");
      ell(16.6, 22.4, 1.6, 1.3, "rst"); ell(44.4, 22.4, 1.6, 1.3, "rst");
    });
  }
  function opened() {
    part(() => {
      poly([[18, 46], [28, 36], [48, 33], [56, 36], [63, 39], [58, 52], [44, 60], [34, 59], [27, 57]], "klmnn", { bev: 4, tex: husk(-0.45, 3.6) });
      for (const [x, y] of [[30, 57], [44, 58], [56, 50], [60, 41]]) path(bez([40, 47], [(40 + x) / 2 + 2, (47 + y) / 2], [x, y - 2], [x, y], 10), "l", 0.45, true);
      path([[22, 45], [28, 40], [34, 38]], "o", 0.8, true);
    });
    part(() => {
      const o = { g: 0.32, tex: (v, x, y) => v * 0.86 + 0.1 + (h2(x * 3 | 0, y * 3 | 0) - 0.5) * 0.2 };
      ell(41, 45, 15, 9, "ghij", o);
      tube([[29, 49], [52, 41]], 5, 5, "ghij", o);
      for (let k = 0; k < 40; k++) {
        const x = 28 + h2(k, 11) * 27, y = 39 + h2(k, 12) * 12;
        dot(x, y, k % 3 ? "g" : "j", 0.8, 0.45); dot(x, y + 0.4, "g", 0.4);
      }
    });
    part(() => {
      const o = { g: 0.3 };
      ell(42, 43, 8, 4.5, "1234", o);
      ell(36, 45, 4, 3, "234", o); ell(48, 41, 4, 3, "234", o);
      for (const [x, y, c] of [[39, 43, "5"], [46, 44, "d"], [43, 40.6, "x"], [36, 46.4, "x"], [49.6, 40, "e"], [42, 45.6, "d"], [34.6, 44, "5"], [46, 41.6, "y"]]) {
        ell(x, y, 1.1, 0.9, c === "5" ? "45" : c === "d" || c === "e" ? "bcde" : "vwxy", { b: 0.1 }); dot(x - 0.4, y - 0.4, "j", 0.4);
      }
    });
    part(() => {
      poly([[17, 46], [27, 50], [34, 58], [23, 57]], "lmno", { bev: 2, tex: husk(0.7, 4.4) });
      path(bez([19, 47], [24, 49], [27, 53], [30, 56], 10), "l", 0.45, true);
    });
  }
  function scene(f, p) {
    use("sheet", sheet);
    use("tied", tied);
    use("opened", opened);
    const bob = Math.sin(p);
    glint(34, 40 + bob * 0.6, "W", 1.2, 0.8); glint(33, 41.2 + bob * 0.6, "j");
    steam(30, 17, f, 0, 9);
    steam(41, 30, f, 8, 14);
    steam(52, 33, f, 16, 14);
    if (f % 24 < 8) spark(47, 45, f % 24 < 4 ? 2 : 1);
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
return tres_tamales_hi;
},
function(){
const khachapuri_boat_hi = (() => {
  // ハチャプリ　12fps・48コマ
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
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = Math.round((a < 0.15 || a > 0.8 ? 4 : 8) * Z);
    for (let k = 0; k <= len; k++) {
      const q = k / len, sx = (x + Math.sin(k / Z * 0.75 + a * TAU) * 1.4) * Z, sy = Math.round(by * Z - k);
      const w = 2 + Math.round(3.4 * Math.sin(q * Math.PI)), x0 = Math.round(sx - w / 2);
      for (let i = 0; i < w; i++) {
        if ((q < 0.18 || q > 0.8 || a > 0.85) && ((x0 + i + sy) & 1)) continue;
        pdot(x0 + i, sy, C(i === 0 ? "N" : i === w - 1 ? "N" : i === 1 ? "P" : "O"));
      }
    }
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

  const crust = (v, x, y) => {
    const n = vn(x * 0.35, y * 0.42);
    return v + (n > 0.62 ? -0.2 : n < 0.3 ? 0.1 : 0) + (h2(x * 3 | 0, y * 3 | 0) > 0.94 ? -0.16 : 0);
  };
  function bread() {
    poly([[6, 33], [11, 36], [18, 27], [34, 23], [50, 27], [57, 36], [62, 33], [59, 43], [50, 54], [34, 59], [18, 54], [9, 43]], "abcde", { bev: 6, tex: crust });
    ell(8, 35, 2.8, 2.8, "rsde", { tex: crust }); ell(60, 35, 2.8, 2.8, "rsde", { tex: crust });
    part(() => {
      tube(bez([10, 37], [20, 20], [48, 20], [58, 37], 20), 3.5, 3.5, "bcdem", { tex: crust });
      tube(bez([10, 38], [19, 60], [49, 60], [58, 38], 20), 4.3, 4.3, "abcde", { tex: crust });
      for (const [x, y] of [[20, 53], [34, 56], [47, 53], [24, 27], [43, 27]]) {
        path([[x, y], [x + 1.6, y - 1], [x + 3.4, y - 1.2]], "r", 0.8, true);
        path([[x, y + 0.9], [x + 1.6, y - 0.1], [x + 3.4, y - 0.3]], "e", 0.4, true);
      }
      for (const [x, y] of [[14, 30], [30, 24], [52, 33], [28, 55], [41, 54]]) { dot(x, y, "m", 1.2, 0.45); dot(x + 0.8, y + 0.4, "e", 0.8, 0.45); }
    });
  }
  function cheese() {
    part(() => {
      poly([[11, 39], [15, 35], [19, 32], [27, 29], [34, 28], [42, 29.4], [49, 32], [54, 35], [57, 39], [53, 44], [49, 48], [40, 51], [34, 52], [26, 51], [19, 48]], "hjnoo", { bev: 2.6, tex: (v, x, y) => v + (vn(x * 0.4, y * 0.5) - 0.5) * 0.4, alt: (x, y) => vn(x * 0.28 + 9, y * 0.34) > 0.66 ? R("ghij") : null });
      for (const [x, y] of [[20, 40], [27, 46], [45, 45], [49, 37]]) path(bez([x, y], [x + 1, y - 0.8], [x + 2.4, y + 1.6], [x + 3.6, y + 0.8], 8), "i", 0.45, true);
      for (let k = 0; k < 18; k++) { const x = 16 + h2(k, 21) * 36, y = 31 + h2(k, 22) * 18; dot(x, y, k % 3 ? "h" : "g", 0.8, 0.45); dot(x, y - 0.4, "W", 0.4); }
    });
  }
  function scene(f, p) {
    const jig = Math.sin(p * 4) * (f < 24 ? 1 : 0.4);
    use("bread", bread);
    use("cheese", cheese);
    for (const [x, y, off] of [[18, 40, 0], [48, 41, 9], [24, 46, 17], [44, 34, 5], [40, 48, 13]]) {
      const t = (f + off) % 24;
      if (t < 16) {
        const r = 1 + t / 8;
        ell(x, y, r + 0.3, r, "ijoo", { b: 0.05 });
        path([[x - r + 0.4, y + r * 0.7], [x, y + r], [x + r - 0.4, y + r * 0.7]], "h");
        dot(x - r * 0.4, y - r * 0.4, "W", 0.45);
      } else if (t < 19) {
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = 1.6 + (t - 16) * 0.6; dot(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, k < 3 ? "h" : "W", 0.45); }
      }
    }
    part(() => {
      ell(34, 39 - jig * 0.5, 9.5 + jig, 7.5 - jig, "bcdei", { g: 0.05 });
      ell(34, 39 - jig * 0.5, 9.5 + jig, 7.5 - jig, "bcdei", { over: true, g: 0.05, tex: (v, x, y, u, w) => u * u + w * w > 0.68 && w > 0.1 && u > -0.2 ? v + 0.2 : v });
      ell(30.6 + jig * 0.5, 36, 2.4, 1.7, "ijj", { b: 0.2 });
      dot(29.9 + jig * 0.5, 35.4, "W", 1.6, 0.8); dot(32.6 + jig * 0.5, 36.4, "W", 0.45);
    });
    const by = Math.sin(p * 2) * 0.6;
    part(() => {
      poly([[42, 37 + by], [50, 35 + by], [53, 39 + by], [45, 41 + by]], "ij", { bev: 0.8 });
      poly([[42, 37 + by], [45, 41 + by], [45, 45 + by], [42, 42 + by]], "gh", { bev: 0.5 });
      poly([[45, 41 + by], [53, 39 + by], [53, 43 + by], [45, 45 + by]], "hi", { bev: 0.5 });
      path([[43, 37.2 + by], [49.6, 35.6 + by]], "o", 0.45);
    });
    for (const [x, y] of [[22, 36], [29, 48], [39, 32], [50, 46], [17, 43]]) { line(x, y, x + 1, y + 0.8, "w", 0.45); dot(x + 1, y, "x", 0.45); }
    steam(21, 24, f, 0, 10);
    steam(35, 20, f, 9, 9);
    steam(49, 24, f, 17, 10);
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
return khachapuri_boat_hi;
},
function(){
const semla_bun_hi = (() => {
  // セムラ　12fps・48コマ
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

  const crumb = (v, x, y) => v + (vn(x * 0.4, y * 0.5) - 0.5) * 0.26 + (h2(x * 3 | 0, y * 3 | 0) > 0.93 ? -0.18 : 0);
  function base() {
    ell(34, 49, 25, 12, "pqrst", { tex: crumb });
    poly([[9, 43], [59, 43], [57, 52], [47, 59], [34, 60.6], [21, 59], [11, 52]], "rstde", { bev: 7, tex: crumb });
    path(bez([13, 52], [22, 61], [46, 61], [55, 52], 16), "r", 0.45, true);
    path(bez([15, 53], [18, 55], [20, 56], [23, 57], 8), "e", 0.8, true);
    ell(34, 43, 25, 5, "mnoo", { g: 0.3 });
    for (let k = 0; k < 40; k++) { const a = h2(k, 2) * TAU, q = Math.sqrt(h2(k, 3)); dot(34 + Math.cos(a) * 23.6 * q, 43 + Math.sin(a) * 4.4 * q, k % 3 ? "l" : "k", 0.45); }
    part(() => {
      ell(34, 43, 22, 4.5, "rstl", { g: 0.4 });
      for (let k = 0; k < 34; k++) {
        const x = 14 + k * 1.2, y = 43 + (h2(k, 5) - 0.5) * 5;
        ell(x, y, 1, 0.8, k % 3 === 0 ? "lmn" : k % 3 === 1 ? "st" : "pqr", { over: true });
      }
    });
  }
  function puff(x, y, rx, ry) {
    part(() => {
      ell(x, y, rx, ry, "NOPWW", { b: 0.04, g: 0.03 });
      path(bez([x - rx * 0.92, y + ry * 0.3], [x - rx * 0.6, y + ry * 1.05], [x + rx * 0.6, y + ry * 1.05], [x + rx * 0.92, y + ry * 0.3], 14), "N", 0.45, true);
      path(bez([x - rx * 0.7, y + ry * 0.2], [x - rx * 0.3, y - ry * 0.4], [x + rx * 0.3, y + ry * 0.5], [x + rx * 0.7, y - ry * 0.2], 10), "O", 0.45, true);
      path(bez([x - rx * 0.6, y - ry * 0.25], [x - rx * 0.3, y - ry * 0.75], [x + rx * 0.1, y - ry * 0.3], [x + rx * 0.3, y - ry * 0.65], 8), "W", 0.45, true);
    }, false);
  }
  function lid() {
    const y = 17;
    part(() => {
      poly([[15, y + 5], [18, y - 2], [25, y - 7], [34, y - 8], [43, y - 7], [50, y - 2], [53, y + 5], [45, y + 7], [34, y + 8], [23, y + 7]], "qrstt", { bev: 6, tex: crumb });
      ell(34, y, 18, 7, "rstde", { tex: crumb });
      path(bez([17, y + 4.6], [26, y + 7.4], [42, y + 7.4], [51, y + 4.6], 16), "n", 0.8, true);
      for (let k = 0; k < 120; k++) {
        const a = h2(k, 31) * TAU, q = Math.sqrt(h2(k, 32));
        dot(33.5 + Math.cos(a) * 13 * q, y - 3.6 + Math.sin(a) * 4.4 * q, k % 4 ? (k % 2 ? "P" : "o") : "W", k % 9 ? 0.4 : 0.8);
      }
      ell(33, y - 5.4, 8, 2.2, "OPW", { b: 0.1, g: 0.35 });
    });
  }
  function scene(f, p) {
    const lift = 2 * Math.sin(p), wob = Math.sin(p * 2 + 1);
    use("base", base);
    const q = Math.round(wob * 2) / 2;
    use("cream" + q, () => {
      for (const x of [16, 25, 34, 43, 52]) puff(x + (x === 34 ? 0 : q * (x < 34 ? -0.5 : 0.5)), 39, 6.5, 5.5);
      for (const x of [22, 34, 46]) puff(x + q * 0.6, 34, 7, 5.5);
      puff(34 + q, 30, 9, 5);
    });
    use("lid", lid, 0, lift);
    const y = 17 + lift;
    for (let k = 0; k < 18; k++) {
      const t = ((f + k * 7) % 24) / 24;
      const x = 9 + (k * 17) % 50 + Math.sin(t * TAU + k) * 1.5;
      const yy = y + 2 + t * 20;
      if (x < 15 || x > 53 || t < 0.3) { glint(x, yy, k % 2 ? "O" : "N", 0.8); if (k % 4 === 0) glint(x + 0.8, yy - 0.8, "W", 0.45); }
    }
    if (f % 24 < 8) spark(f < 24 ? 14 : 54, 30, f % 24 < 4 ? 2 : 1);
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
return semla_bun_hi;
},
function(){
const halo_halo_hi = (() => {
  // ハロハロ　12fps・48コマ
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

  function glassBack() {
    poly([[16, 25], [52, 25], [47, 53], [42, 56], [26, 56], [21, 53]], "DEPP", { bev: 3, g: 0.03 });
    ell(34, 60.4, 13, 3, "CDEP");
    ell(34, 59.6, 9, 1.8, "DEPW");
    poly([[31, 55], [37, 55], [36.4, 59.6], [31.6, 59.6]], "CDE", { bev: 1.4 });
    line(32.4, 55.6, 32.8, 59, "W", 0.45);
  }
  function layers() {
    part(() => {
      poly([[20, 43], [48, 43], [46, 52], [41, 55], [27, 55], [22, 52]], "r", { bev: 2 });
      for (let k = 0; k < 18; k++) {
        const x = 24 + (k % 6) * 3.7 + (k / 6 | 0) % 2 * 1.6, y = 46 + (k / 6 | 0) * 3;
        ell(x, y, 2.1, 1.7, ["1234", "gij", "vxy"][k % 3]);
        dot(x - 0.8, y - 0.7, ["5", "o", "y"][k % 3], 0.45);
      }
    }, false);
    poly([[19, 37], [49, 37], [48, 43], [20, 43]], "GHI", { bev: 1, g: 0.3 });
    for (let k = 0; k < 6; k++) {
      const x = 20.4 + k * 4.85, y = 38 + k % 2;
      part(() => {
        poly([[x, y], [x + 4, y - 0.3], [x + 4.2, y + 3.8], [x + 0.2, y + 4]], k % 3 === 0 ? "bcd" : k % 3 === 1 ? "wxy" : "hij", { bev: 1.2 });
        line(x + 0.7, y + 0.7, x + 2.4, y + 0.6, "o", 0.45);
      });
    }
    part(() => {
      poly([[17, 27], [51, 27], [49, 37], [19, 37]], "OPW", { bev: 1.2, g: 0.4 });
      for (let k = 0; k < 80; k++) {
        const x = 19.5 + h2(k, 41) * 29, y = 28 + h2(k, 42) * 8.4;
        line(x, y, x + 0.8, y - 0.5, k % 3 === 0 ? "E" : k % 3 === 1 ? "W" : "O", 0.4, true);
      }
    });
    path([[19.4, 36.8], [48.6, 36.8]], "N", 0.45);
    // ガラスの反射と縁
    line(20, 29, 24, 51, "W", 0.8); line(21.8, 30, 25.2, 49, "E", 0.4);
    line(47.4, 29, 44.4, 50, "E", 0.45); line(48.6, 29, 46.4, 42, "W", 0.4);
    part(() => {
      poly([[15, 23.8], [54, 23.8], [53.4, 26.4], [15.6, 26.4]], "DEW", { bev: 0.9 });
      line(17, 24.4, 29, 24.4, "W", 0.45); line(44, 25.6, 51, 25.6, "C", 0.4);
    });
    path(bez([20, 53], [24, 57], [44, 57], [48, 53], 14), "E", 0.45);
  }
  function spoon() {
    part(() => {
      tube([[47, 23], [56, 10]], 1.5, 1.7, "MNOPW");
      ell(57, 10, 3.5, 4.5, "MNOPW");
      ell(57.3, 10.4, 2.2, 3.1, "MNO", { tex: (v, x, y, u, w) => 0.35 + u * 0.25 + w * 0.3 });
      line(55.4, 8, 56.2, 6.6, "W", 0.45); line(48, 21, 54, 12.4, "W", 0.4);
    });
  }
  function scoop() {
    part(() => {
      ell(34, 23, 17, 5, "NOPWW", { g: 0.4 });
      ell(22, 22, 5, 4, "OPWW", { g: 0.4 }); ell(47, 22, 5, 4, "OPWW", { g: 0.4 });
      for (let k = 0; k < 50; k++) { const x = 18 + h2(k, 51) * 32, y = 19 + h2(k, 52) * 8; line(x, y, x + 0.8, y - 0.6, k % 2 ? "W" : "E", 0.4, true); }
    });
    part(() => {
      const o = { g: 0.18, tex: (v, x, y) => v + (h2(x * 2.4 | 0, y * 2.4 | 0) > 0.94 ? 0.18 : 0) };
      ell(32, 15, 11, 9, "FGHIJ", o);
      ell(32, 21, 12.5, 3.5, "GHI", o);
      for (let x = 22; x < 44; x += 4) ell(x, 22 + (x % 3) * 0.5, 2.2, 1.8, "GHI", o);
      path(bez([23, 14], [27, 9], [37, 12], [41, 17], 12), "I", 0.45, true);
      path(bez([24, 17], [28, 13.6], [35, 18], [40, 20], 12), "G", 0.45, true);
    });
  }
  function scene(f, p) {
    const melt = f % 48;
    use("back", glassBack);
    use("layers", layers);
    use("spoon", spoon);
    use("scoop", scoop);
    const d = melt < 36 ? melt / 6 : 6;
    part(() => {
      tube([[24, 20.6], [23, 24 + d * 0.5]], 1.6, 1.2, "GHIJ");
      tube([[39, 21.6], [40, 24 + d]], 1.4, 1.25, "GHIJ");
      dot(22.6, 23.4 + d * 0.5, "J", 0.45); dot(39.5, 23.4 + d, "J", 0.45);
    }, false);
    if (melt >= 36) { const y = 31 + (melt - 36) * 1.1; glint(40, y, "I", 0.8, 1.6); glint(39.8, y - 0.4, "J", 0.45); }
    part(() => { ell(44, 19, 5, 3.5, "ghij", { g: 0.2 }); ell(43, 17.8, 2, 1.2, "ij", { b: 0.15 }); });
    dot(28, 11, "W", 1.6, 0.8); dot(27, 12.2, "W", 0.45); dot(30, 10, "J", 0.8);
    if (f % 24 < 8) spark(f < 24 ? 14 : 54, f < 24 ? 16 : 32, f % 24 < 4 ? 2 : 1, "E");
    if (f % 12 < 6) glint(46, 32, "W");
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
return halo_halo_hi;
}
]);
