window.pixelBatch("4411-hi",[
function(){
const binturong_hi = (() => {
  // ビントロング　12fps・48コマ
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

  function fur(cx, cy, rx, ry, spec, seed) {
    ell(cx, cy, rx, ry, spec, { g: 0.14 });
    for (let k = 0; k < 46; k++) {
      const a = k / 46 * TAU, x = cx + Math.cos(a) * (rx - 0.7), y = cy + Math.sin(a) * (ry - 0.7);
      const d = a + (h2(k, seed) - 0.3) * 0.7, l = 1.6 + h2(k, seed + 1) * 1.6;
      line(x, y, x + Math.cos(d) * l, y + Math.sin(d) * l + 0.5, spec[k % 3 === 0 ? 2 : 1], 0.45);
    }
    strokes(rx * ry * 0.75, cx, cy, rx * 0.94, ry * 0.94, 2, (x, y) => Math.atan2(y - cy + ry * 0.7, x - cx), [spec[2], spec[3], spec[0], spec[1]], seed + 5);
  }
  function tail(c, curl) {
    part(() => {
      const a = bez([45, 35], [62, 33], [60 - c * 0.3, 59], [46 + c * 0.7, 56 - curl * 2], 18);
      const b = bez([46 + c * 0.7, 56 - curl * 2], [38 + c, 54], [43 + c, 47 + curl], [50 + c * 0.6, 51], 12);
      tube(a, 5.6, 4, "RSTU", { g: 0.2 });
      tube(b, 4, 2.5, "RSTU", { g: 0.2 });
      for (const pts of [a, b]) for (let k = 0; k < pts.length - 1; k++) {
        const [x, y] = pts[k], dx = pts[k + 1][0] - x, dy = pts[k + 1][1] - y, l = Math.hypot(dx, dy) || 1;
        for (const s of [-1, 1]) {
          const r = pts === a ? 4.6 - k * 0.08 : 3 - k * 0.08, nx = -dy / l * s, ny = dx / l * s;
          line(x + nx * r, y + ny * r, x + nx * (r + 1.4) + dx / l * 1.2, y + ny * (r + 1.4) + dy / l * 1.2, k % 2 ? "S" : "T", 0.45);
          line(x + nx * r * 0.4, y + ny * r * 0.4, x + nx * r * 0.4 + dx / l * 2, y + ny * r * 0.4 + dy / l * 2, (k + s) % 3 ? "U" : "M", 0.4, true);
        }
      }
    });
  }
  function branch() {
    part(() => {
      const bark = (v, x, y) => v + (Math.sin(y * 4 + vn(x * 0.4, y) * 6) > 0.7 ? -0.24 : 0) + (vn(x * 1.4, y * 0.7) - 0.5) * 0.18;
      tube([[8, 49], [20, 47], [40, 49], [58, 46]], 3.7, 3, "pqrs", { tex: bark });
      tube([[14, 49], [10, 56]], 2.1, 1.2, "pqrs", { tex: bark });
      for (let x = 11; x < 55; x += 7) path([[x, 47.6], [x + 1.6, 47], [x + 3.2, 47.6]], "t", 0.4, true);
      ell(33, 49, 1.8, 1.3, "pq"); ell(33, 49, 0.8, 0.6, "st");
    });
    part(() => {
      for (const [x, y, rx, ry] of [[9, 57, 3.5, 2.5], [14, 59, 3, 2], [58, 42, 2.8, 2]]) {
        ell(x, y, rx, ry, "vwxy"); line(x - rx * 0.8, y, x + rx * 0.8, y - 0.3, "y", 0.4);
        line(x, y, x + 1, y - 1.2, "v", 0.4, true); line(x - 1, y, x, y + 1.2, "v", 0.4, true);
      }
    });
  }
  function legs() {
    for (const [a, b] of [[46, 48], [27, 24]]) part(() => {
      tube([[a, 40], [b, 48]], 4.6, 3.3, "QRST", { g: 0.2 });
      strokes(20, (a + b) / 2, 44, 3.6, 5, 1.8, Math.PI / 2, ["T", "U", "R"], a);
      for (let k = 0; k < 3; k++) { const x = b - 2.2 + k * 1.9; line(x, 49.4, x - 0.3, 51, "m", 0.45); dot(x, 49.2, "o", 0.4); }
    });
  }
  function head(yawn) {
    const hy = 1 - Math.round(yawn);
    part(() => {
      for (const [p, t, e] of [[[[8, 18], [6, 5], [11, 8], [16, 13]], [6, 5], -1], [[[30, 13], [35, 8], [39, 5], [38, 19]], [39, 5], 1]]) {
        poly(p.map(q => [q[0], q[1] + hy]), "QRSTU");
        for (let k = 0; k < 6; k++) line(t[0] - e * k * 0.3, t[1] + hy + k * 0.5, t[0] + e * (1.6 - k * 0.5), t[1] + hy - 1.8 + k * 0.6, k % 2 ? "P" : "M", 0.45);
      }
      line(6, 5 + hy, 7, 14 + hy, "P", 0.45); line(39, 5 + hy, 38, 14 + hy, "P", 0.45);
      line(9, 10 + hy, 12, 13 + hy, "M", 0.8); line(36, 10 + hy, 33, 13 + hy, "M", 0.8);
    });
    part(() => {
      fur(23, 25 + hy, 14, 12, "RSTU", 61);
      ell(23, 30 + hy + yawn * 2, 9, 7 + yawn * 2, "LMN", { g: 0.3 });
      strokes(60, 23, 30 + hy + yawn * 2, 8.6, 6.6 + yawn * 2, 1.5, (x, y) => Math.atan2(y - 28, x - 23), ["N", "M", "O"], 77);
    });
    if (yawn >= 0.5) {
      for (const x of [17, 29]) path([[x - 3, 24 + hy], [x, 22 + hy], [x + 3, 24 + hy]], "P", 0.55);
    }
    part(() => { ell(23, 28 + hy, 3.1, 2.1, "678"); dot(22, 27.2 + hy, "9", 0.8, 0.45); dot(21.6, 28.6 + hy, "K", 0.45); dot(24.4, 28.6 + hy, "K", 0.45); });
    if (yawn > 0) {
      const o = yawn * 5;
      part(() => {
        ell(23, 33 + hy + o * 0.5, 4 + yawn * 2, 1 + o, "1", { b: -0.1 });
        ell(23, 34 + hy + o, 3 * yawn + 1, 2 * yawn + 0.3, "678");
        line(23, 33 + hy + o, 23, 35 + hy + o, "6", 0.4, true);
      });
      if (yawn > 0.6) for (const x of [20, 25.4]) poly([[x, 32.8 + hy], [x + 1.4, 32.8 + hy], [x + 0.7, 35.4 + hy]], "oW");
    } else {
      path([[23, 30 + hy], [23, 32 + hy], [20, 33 + hy]], "Q", 0.45); line(23, 32 + hy, 26, 33 + hy, "Q", 0.45);
    }
    for (const s of [-1, 1]) {
      path(bez([23 + s * 6, 30 + hy], [23 + s * 10, 28.4 + hy], [23 + s * 14, 27 + hy], [23 + s * 17.4, 27.4 + hy], 10), "P", 0.4);
      path(bez([23 + s * 6, 32 + hy], [23 + s * 10, 31.6 + hy], [23 + s * 14, 32 + hy], [23 + s * 17, 34 + hy], 10), "O", 0.4);
      for (let k = 0; k < 3; k++) dot(23 + s * (4.4 + k), 30.4 + hy + (k % 2), "Q", 0.4);
    }
  }
  function scene(f, p) {
    const yawn = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? (38 - f) / 8 : 0;
    const curl = Math.round(Math.sin(p) * 5) / 5;
    use("tail" + curl, () => tail(curl * 4, curl), 0, 0, true);
    use("branch", branch);
    use("body", () => fur(37, 34, 17, 13, "RSTU", 3));
    use("legs", legs);
    const q = Math.round(yawn * 4) / 4, hy = 1 - Math.round(q);
    use("head" + q, () => head(q));
    if (q < 0.5) {
      for (const x of [17, 28]) {
        if (q > 0 || f % 48 === 44) path([[x - 2.4, 23 + hy], [x, 24 + hy], [x + 2.4, 23.4 + hy]], "j", 0.55);
        else { ell(x, 23 + hy, 2.7, 2.7, "fghi", { b: 0.1 }); eye(x, 23.2 + hy, false, 1, 2); }
      }
    }
    if (yawn >= 1) { const d = (f - 16) * 0.12; glint(33.4, 26.4 + hy + d, "E", 0.8, 1.2); glint(33.1, 25.8 + hy + d, "W", 0.45); }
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
return binturong_hi;
},
function(){
const aardwolf_hi = (() => {
  // アードウルフ　12fps・48コマ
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

  const coat = (v, x, y) => v + (vn(x * 1.3, y * 0.45) - 0.5) * 0.24;
  function farLegs() {
    part(() => {
      tube([[30, 40], [31, 57]], 3.1, 2.1, "qrs", { tex: coat }); tube([[48, 40], [50, 57]], 3.6, 2.1, "qrs", { tex: coat });
      tube([[31, 57], [28, 58]], 2.1, 2.1, "QRS"); tube([[50, 57], [47, 58]], 2.1, 2.1, "QRS");
    });
  }
  function body() {
    part(() => {
      ell(38, 36, 15, 10, "sdtmn", { tex: coat });
      ell(27, 36, 9, 11, "rsdtm", { tex: coat });
      strokes(260, 36, 36, 16, 10, 1.8, 0.35, ["t", "d", "m", "s"], 5);
      for (const x of [28, 34, 40, 46]) {
        for (let k = 0; k <= 38; k++) {
          const y = 26 + k * 0.5, mid = x + 2 - Math.abs(y - 35.5) * 0.2, half = 1.5 * (1 - Math.abs(y - 35) / 14) + 0.2;
          const l = mid - half - h2(k, x) * 0.6, rr = mid + half + h2(k, x + 1) * 0.6;
          line(l, y, rr, y + 0.5, k % 4 === 0 ? "S" : k % 4 === 2 ? "Q" : "R", 0.45, true);
        }
      }
    });
  }
  function mane(ph) {
    part(() => {
      for (let k = 0; k < 10; k++) {
        const x = 24 + k * 2.8, h = 6 + (k % 2) * 2 + Math.sin(ph + k) * 0.9, top = 27 - (k > 6 ? 0 : 1);
        poly([[x - 2, top + 3], [x + 3.2, top - h], [x + 3.6, top + 3]], k % 3 === 1 ? "QRS" : "rsdt", { bev: 1 });
        line(x, top + 2, x + 3, top - h + 1.4, k % 3 === 1 ? "T" : "m", 0.4, true);
        line(x + 1.6, top + 2.6, x + 3, top - h + 3, "q", 0.4, true);
        line(x - 1, top + 3, x + 0.6, top - h * 0.35, "R", 0.4);
      }
    });
  }
  function nearLegs() {
    part(() => {
      for (const [x0, x1] of [[24, 22], [43, 43]]) {
        tube([[x0 + 1, 40], [x1, 50]], 3.3, 2.5, "sdtm", { tex: coat });
        tube([[x1, 50], [x1, 59]], 2.5, 2.2, "sdtm", { tex: coat });
        tube([[x1, 59], [x1 - 3, 60]], 2.3, 2.1, "QRS");
        for (const y of [44, 48, 53]) { line(x1 - 2.4, y, x1 + 3, y + 1, "R", 0.8, true); line(x1 - 2, y + 0.9, x1 + 2.4, y + 1.8, "r", 0.4, true); }
        for (let k = 0; k < 3; k++) line(x1 - 4.4 + k * 1.4, 60.6, x1 - 4 + k * 1.4, 61.6, "Q", 0.4, true);
      }
    });
  }
  function tail(s) {
    part(() => {
      const pts = bez([48, 32], [59, 29], [59, 40], [56 + s, 51], 14);
      tube(pts, 3.5, 4.5, "sdtm", { tex: coat });
      ell(56 + s, 51, 4, 5.6, "QRS", { g: 0.2 });
      strokes(70, 56 + s, 44, 4.4, 10, 2.4, Math.PI / 2 + 0.2, ["d", "t", "r", "m"], 19);
      strokes(30, 56 + s, 52, 3.6, 5, 2.2, Math.PI / 2, ["S", "T", "R"], 23);
      for (let k = -2; k <= 2; k++) line(56 + s + k * 1.3, 54, 56 + s + k * 1.7, 58 - Math.abs(k), "R", 0.45);
    });
  }
  function head(perk) {
    part(() => {
      poly([[20, 20], [23 + perk, 6], [28, 22]], "rsdtm", { bev: 1.4 });
      poly([[22, 19], [23 + perk, 11], [25, 20]], "67", { bev: 1 });
      line(23 + perk, 6, 23 + perk, 9, "R", 0.8, true);
    });
    part(() => {
      poly([[10, 20], [10 - perk, 7], [17, 19]], "rsdtm", { bev: 1.4 });
      poly([[11, 19], [11 - perk, 12], [14, 19]], "67", { bev: 1 });
      line(10 - perk, 7, 10 - perk, 10, "R", 0.8, true);
      line(12, 16, 13.4, 13.6, "n", 0.4, true); line(23, 17, 23.6, 14, "n", 0.4, true);
    });
    part(() => {
      ell(18, 26, 9, 8, "sdtmn", { tex: coat });
      strokes(70, 19, 25, 8, 7, 1.6, 0.5, ["m", "d", "n", "t"], 29);
      poly([[11, 24], [3, 32], [5, 35], [17, 33]], "QRST", { bev: 2.4, tex: coat });
      ell(4.6, 33, 2.1, 2, "QR"); dot(3.8, 32.2, "M", 0.8, 0.45);
      for (const [x, y] of [[8, 32], [9.6, 31], [8.6, 33.4], [11, 32.4]]) dot(x, y, "U", 0.4);
      line(17, 24, 21, 30, "R", 0.8, true);
    });
    path([[13, 20], [15.6, 19.8], [18, 21]], "q", 0.55);
    path([[5, 35], [9, 34.8], [13, 34]], "K", 0.45);
    line(22, 28, 25, 31, "R", 0.45);
    for (let k = 0; k < 3; k++) line(7, 32.6 + k * 0.5, 2.6, 30 + k * 2.4, "n", 0.4);
  }
  function scene(f, p) {
    const lick = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? (44 - f) / 6 : 0;
    const tongue = lick === 1 ? Math.abs(Math.sin((f - 18) * Math.PI / 5)) : 0;
    const perk = f % 24 < 3 ? 1 : 0;
    const hx = -lick + 3, hy = lick * 13;
    use("far", farLegs);
    use("body", body);
    const mk = f % 8;
    use("mane" + mk, () => mane(mk / 8 * TAU));
    use("near", nearLegs);
    const s = Math.round(Math.sin(p * 2) * 4) / 4 * 1.5;
    use("tail" + s, () => tail(s));
    const lq = Math.round(lick * 6) / 6;
    use("neck" + lq, () => part(() => {
      const x = 3 - lq, y = lq * 13;
      tube([[28, 34], [21 + x, 30 + y * 0.6], [18 + x, 26 + y]], 6.6, 5.1, "rsdtm", { tex: coat });
      path([[22 + x, 29 + y * 0.7], [25, 31 + y * 0.45], [27, 32 + y * 0.3]], "R", 0.8, true);
    }));
    use("head" + perk, () => head(perk), hx, hy);
    eye(15 + hx, 23.2 + hy, f % 48 > 44, 1.3, 1.7);
    if (lick > 0.5) {
      const len = 3 + tongue * 4;
      part(() => {
        const pts = [[9 + hx, 35.6 + hy], [8 + hx - tongue * 2, 36 + hy + len], [5 + hx - tongue * 2, 37 + hy + len]];
        tube(pts, 2.1, 1.7, "789");
        path(pts, "6", 0.4, true);
      });
    }
    part(() => { ell(9, 61, 2.2, 1.5, "LMN"); ell(16, 62, 1.7, 1.2, "klm"); ell(38, 61, 2.6, 1.6, "klm"); });
    if (lick === 1 && tongue < 0.4) { glint(5, 58, "k"); glint(15, 57, "k"); glint(13, 59, "l", 0.45); }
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
return aardwolf_hi;
},
function(){
const douc_langur_hi = (() => {
  // アカアシドゥクラングール　12fps・48コマ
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

  const pelt = (v, x, y) => v + (vn(x * 1.1, y * 0.5) - 0.5) * 0.2;
  function branch() {
    part(() => {
      tube([[9, 55], [30, 53], [58, 56]], 3.5, 3.1, "pqrs", { tex: (v, x, y) => v + (Math.sin(y * 4.2 + vn(x * 0.35, y) * 6) > 0.7 ? -0.26 : 0) + (vn(x * 1.4, y * 0.6) - 0.5) * 0.18 });
      for (let x = 12; x < 54; x += 8) path([[x, 53], [x + 1.8, 52.6], [x + 3.4, 53.2]], "t", 0.45, true);
      ell(52, 56, 1.6, 1.1, "pq"); ell(52, 56, 0.7, 0.5, "t");
    });
    part(() => { for (const [x, y] of [[9, 51], [57, 52]]) { ell(x, y, 3, 2, "vwxy"); line(x - 2.4, y, x + 2.4, y - 0.4, "y", 0.4); } });
  }
  function tail(s) {
    part(() => {
      const pts = bez([45, 46], [57, 42], [48 + s * 0.7, 59], [54 + s * 0.7, 59], 18);
      tube(pts, 2.9, 2, "NOPW", { tex: pelt });
      for (let k = 2; k < 17; k += 2) line(pts[k][0] - 0.8, pts[k][1] - 0.6, pts[k][0] + 0.6, pts[k][1] + 1.2, "M", 0.4, true);
      for (let k = -1; k <= 1; k++) line(54 + s * 0.7, 59 + k, 57 + s * 0.7, 59.4 + k * 2, "O", 0.45);
    });
  }
  function body() {
    part(() => {
      ell(36, 39, 13, 14, "LMNO", { tex: pelt });
      strokes(190, 36, 39, 12.4, 13.4, 1.8, (x, y) => Math.PI / 2 + (x - 36) * 0.05, ["N", "O", "M", "L"], 3);
    });
    part(() => {
      tube([[43, 45], [53, 40], [49, 53]], 5.1, 3, "1234", { tex: pelt });
      strokes(30, 48, 44, 5.6, 4, 1.8, 0.9, ["4", "3", "2"], 7);
      tube([[49, 53], [45, 54]], 2.7, 2.5, "QRS");
    });
    part(() => {
      tube([[30, 47], [17, 43], [20, 53]], 5.6, 3, "12345", { tex: pelt });
      strokes(36, 23, 46, 8, 4, 1.8, 2.2, ["4", "5", "2"], 9);
      tube([[20, 53], [25, 54]], 2.9, 2.5, "QRS");
      for (let k = 0; k < 3; k++) line(23 + k * 1.3, 54.4, 23.6 + k * 1.3, 56, "T", 0.4, true);
    });
    part(() => { tube([[44, 33], [46, 42], [36, 42]], 4.1, 2.7, "NOPW", { tex: pelt }); });
  }
  function head() {
    const y = 2;
    part(() => {
      ell(20, 20 + y, 3, 3.5, "LMN"); ell(50, 20 + y, 3, 3.5, "LMN"); ell(20, 20 + y, 1.4, 1.9, "67"); ell(50, 20 + y, 1.4, 1.9, "67");
      ell(35, 18 + y, 14, 13, "LMNO", { tex: pelt });
      strokes(110, 35, 12 + y, 12, 6, 2, (x, py) => Math.atan2(py - 20, x - 35), ["N", "M", "O"], 13);
      ell(35, 7.4 + y, 6, 2.6, "LM", { over: true });
      for (const s of [-1, 1]) {
        poly([[35 + s * 9, 17 + y], [35 + s * 18, 25 + y], [35 + s * 14, 25 + y], [35 + s * 16, 30 + y], [35 + s * 10, 28 + y], [35 + s * 8, 32 + y], [35 + s * 4, 27 + y]], "OPW", { bev: 1.4 });
        for (let k = 0; k < 9; k++) line(35 + s * (7 + k * 0.6), 20 + y + k * 1.1, 35 + s * (11.6 + k * 0.4), 24 + y + k * 0.9, k % 2 ? "N" : "W", 0.4, true);
      }
      ell(35, 29 + y, 7, 4, "OPW");
      for (let k = -5; k <= 5; k++) line(35 + k, 28 + y, 35 + k * 1.4, 32 + y, "N", 0.4, true);
    });
    part(() => {
      const skin = { g: 0.08 };
      ell(30.5, 19 + y, 6, 6.5, "bcde", skin); ell(39.5, 19 + y, 6, 6.5, "bcde", skin); ell(35, 24 + y, 8, 6, "bcde", skin);
    });
    path([[25, 11 + y], [30, 11.4 + y], [34, 13 + y]], "Q", 0.55); path([[36, 13 + y], [40, 11.4 + y], [45, 11 + y]], "Q", 0.55);
    path([[26, 10 + y], [34, 12 + y]], "1", 0.45); path([[36, 12 + y], [44, 10 + y]], "1", 0.45);
    part(() => { ell(35, 25 + y, 5.2, 3.7, "mno"); }, true);
    dot(33.4, 24.2 + y, "p", 0.8, 0.45); dot(36.6, 24.2 + y, "p", 0.8, 0.45);
    path([[32, 25.8 + y], [33.6, 26.6 + y], [35, 25.8 + y], [36.4, 26.6 + y], [38, 25.8 + y]], "q", 0.45);
    line(35, 24.6 + y, 35, 25.8 + y, "q", 0.4);
  }
  function scene(f, p) {
    const chew = f % 8 < 4 ? 0 : 1, bob = f % 16 < 8 ? 0 : 1;
    const sway = Math.round(Math.sin(p) * 8) / 8 * 4;
    use("branch", branch);
    use("tail" + sway, () => tail(sway));
    use("body", body);
    const y = bob + 2;
    use("head", head, 0, bob);
    for (const x of [30, 40]) {
      if (f % 48 > 43) path([[x - 2.2, 18 + y], [x, 18.8 + y], [x + 2.2, 18 + y]], "K", 0.55);
      else { ell(x, 18 + y, 2.7, 2.3, "ij", { b: 0.15 }); eye(x, 18.1 + y, false, 1.3, 1.6); }
    }
    if (chew) { poly([[33, 27 + y], [37, 27 + y], [36.4, 29 + y], [33.6, 29 + y]], "12"); dot(35, 28.4 + y, "8", 1.2, 0.45); }
    use("leaf" + chew, () => {
      part(() => {
        poly([[29, 30 + chew], [21, 28 + chew], [16, 29.6 + chew], [12, 32], [14, 36], [18, 39], [23, 38.6], [27, 37]], "uvwxy", { bev: 1.6 });
        path(bez([13, 32.4], [18, 32], [24, 33.6], [30, 33 + chew], 12), "y", 0.45, true);
        for (const x of [17, 21, 25]) { line(x, 33, x - 2.4, 29.8, "y", 0.4, true); line(x, 33, x - 2.4, 36.4, "y", 0.4, true); }
      });
      part(() => {
        tube([[27, 34], [22, 44], [28, 36]], 4.1, 2.7, "NOPW", { tex: pelt });
        ell(29, 34 + chew, 3.1, 2.9, "QRST");
        for (let k = 0; k < 3; k++) line(28 + k, 32.4 + chew, 31.4 + k * 0.4, 33 + chew + k, "Q", 0.4, true);
      });
    });
    if (chew) { glint(27, 29, "x", 0.8); glint(42, 31 + f % 8, "x"); glint(41.4, 30.4 + f % 8, "y", 0.45); }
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
return douc_langur_hi;
},
function(){
const golden_pheasant_hi = (() => {
  // キンケイ　12fps・48コマ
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

  function tail(w) {
    part(() => {
      const pts = bez([36, 37], [48, 30], [56, 44 + w], [63, 56 + w], 20);
      tube(pts, 5.5, 1, "pqrst", { g: 0.1, tex: (v, x, y, t, s) => v + (Math.abs(s) < 0.1 ? 0.24 : 0) + ((t * 30 + Math.abs(s) * 4) % 1 < 0.22 ? -0.2 : 0) });
      for (let k = 0; k < 46; k++) {
        const x = 40 + (k * 11) % 22, y = 34 + (x - 40) * 0.9 + (k % 5) * 2 - 3;
        ell(x, y, 0.9, 0.8, k % 3 ? "mn" : "pq", { over: true });
      }
    });
    part(() => {
      tube(bez([36, 42], [44, 42], [48, 52], [54 + w, 61], 16), 3, 1, "234", { tex: (v, x, y, t, s) => v + (Math.abs(s) < 0.2 ? 0.28 : (t * 24 + s) % 1 < 0.2 ? -0.18 : 0) });
      tube(bez([38, 36], [52, 26 - w], [58, 34], [63, 42 - w], 16), 2.5, 1, "fghi", { tex: (v, x, y, t, s) => v + (Math.abs(s) < 0.2 ? 0.26 : 0) });
    });
  }
  function legsAndBody() {
    part(() => {
      for (const x of [23, 31]) {
        tube([[x, 47], [x - 1, 57]], 1.5, 1.3, "fgh", { tex: (v, px, py, t) => v + ((t * 8) % 1 < 0.3 ? -0.18 : 0) });
        tube([[x - 1, 58], [x - 5, 59.4]], 1.1, 0.8, "fgh"); tube([[x - 1, 58], [x + 2.4, 59.4]], 1.1, 0.8, "fgh");
        line(x - 5, 59.4, x - 6, 60.4, "p", 0.45); line(x + 2.4, 59.4, x + 3.2, 60.4, "p", 0.45);
      }
    });
    // 赤い腹と重なる羽
    part(() => {
      ell(30, 40, 14, 10, "12345"); ell(27, 46, 8, 4, "234");
      for (let row = 0; row < 7; row++) for (let k = 0; k < 10; k++) {
        const x = 17 + k * 3 + (row % 2) * 1.5, y = 35 + row * 2.2;
        path([[x - 1.1, y], [x, y + 1], [x + 1.1, y]], "2", 0.4, true);
        dot(x, y - 0.1, k % 3 ? "4" : "5", 0.4, 0.8);
      }
    });
    part(() => {
      ell(37, 34, 10, 6, "ghij");
      for (let k = 0; k < 18; k++) { const x = 29 + (k % 6) * 3 + (k / 6 | 0), y = 30.5 + (k / 6 | 0) * 2.4; path([[x - 1, y], [x, y + 0.9], [x + 1.2, y]], "g", 0.4, true); }
    });
    part(() => {
      poly([[28, 35], [34, 33.6], [40, 34], [50, 41], [44, 44.6], [38, 46], [30, 43]], "ABCD", { bev: 2 });
      for (const [x, y] of [[33, 38], [38, 39], [36, 42], [42, 41], [32, 41], [44, 42]]) {
        path([[x, y], [x + 1.6, y + 1], [x + 3.4, y + 1.2]], "A", 0.45, true);
        path([[x, y - 0.8], [x + 1.6, y + 0.2], [x + 3, y + 0.4]], "D", 0.4, true);
      }
      path([[34, 45], [42, 44], [49, 42]], "r", 0.8);
      path([[34, 44], [42, 43], [48, 41.4]], "t", 0.4, true);
    });
    part(() => {
      ell(31, 33, 6, 4, "uvwx");
      for (let x = 27; x < 36; x += 2) { path([[x - 0.6, 32], [x, 33.4], [x + 0.8, 32]], "u", 0.4, true); dot(x, 31.4, "y", 0.45); }
    });
  }
  function ruff(hx, hy, w) {
    part(() => {
      poly([[hx - 2, hy - 2], [hx + 9, hy - 2], [hx + 14 + w, hy + 9], [hx + 9 + w, hy + 18 + w * 0.5], [hx + 2, hy + 14], [hx - 4 - w * 0.6, hy + 11]], "bcde", { bev: 1.4 });
      for (let k = 0; k < 4; k++) {
        const r = 5 + k * 3.6 + w * k / 4, pts = [], hi = [];
        for (let i = 0; i <= 10; i++) {
          const a = -0.2 + i * 0.216;
          pts.push([hx + 1 + Math.cos(a) * r, hy + Math.sin(a) * r]);
          hi.push([hx + 1 + Math.cos(a) * (r - 1.3), hy + Math.sin(a) * (r - 1.3)]);
        }
        path(pts, "Q", 0.9, true);
        path(hi, "j", 0.4, true);
      }
      for (let k = 0; k < 9; k++) { const a = -0.1 + k * 0.26; line(hx + 1 + Math.cos(a) * 6, hy + Math.sin(a) * 6, hx + 1 + Math.cos(a) * 19, hy + Math.sin(a) * 19, "c", 0.4, true); }
    });
  }
  function head(hx, hy, w) {
    part(() => {
      ell(hx, hy + 1, 7, 6.5, "ghij");
      ell(hx - 1, hy + 4, 4.5, 3.5, "bcde");
    });
    part(() => {
      const a = bez([hx - 4, hy - 3], [hx - 2, hy - 12], [hx + 10, hy - 11], [hx + 17, hy - 2 + w], 18);
      const b = bez([hx - 1, hy - 3], [hx + 5, hy - 8], [hx + 11, hy - 4], [hx + 14, hy + 4 + w], 14);
      tube(a, 3.1, 1, "ghij"); tube(b, 2.1, 0.8, "ghij");
      path(a.slice(1, -2).map(q => [q[0], q[1] - 0.8]), "o", 0.4, true);
      path(a.slice(2, -1).map(q => [q[0], q[1] + 0.8]), "g", 0.4, true);
      path(b.slice(2, -2), "o", 0.4, true);
    });
    part(() => { poly([[hx - 6, hy], [hx - 13, hy + 4], [hx - 6, hy + 5]], "fghi", { bev: 1 }); });
    line(hx - 11.4, hy + 3.4, hx - 6.4, hy + 3, "r", 0.45);
    ell(hx - 2, hy + 0.8, 2.7, 2.7, "ijj", { b: 0.15 });
  }
  function scene(f, p) {
    const fan = Math.round(Math.max(0, Math.sin(p)) * 6) / 6;
    const turn = Math.round(Math.sin(p * 2) * 2), nod = f % 24 < 6 ? 1 : 0;
    const wave = Math.round(Math.sin(p * 2) * 4) / 4 * 1.6;
    use("tail" + wave, () => tail(wave));
    use("body", legsAndBody);
    const hx = 22 + turn, hy = 18 + nod, w = fan * 4;
    part(() => ruff(hx, hy, w), false);
    use("head" + wave, () => head(22, 18, wave), turn, nod);
    eye(hx - 2.4, hy + 0.9, f % 48 > 44, 0.9, 1.2);
    if (f % 24 >= 12 && f % 24 < 18) spark(hx + 8, hy - 9, 2);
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
return golden_pheasant_hi;
},
function(){
const fairy_pitta_hi = (() => {
  // ヤイロチョウ　12fps・48コマ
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

  function ground() {
    part(() => {
      for (const [x, s] of [[9, 0], [56, 1]]) {
        poly([[x - 3, 61], [x - 2, 55 - s], [x, 59], [x + 1, 53], [x + 3, 59], [x + 5, 56], [x + 5, 61]], "vwxy", { bev: 0.9 });
        line(x + 1, 54.5, x + 1.4, 60, "y", 0.4, true); line(x - 1.8, 56.5, x - 0.6, 60, "v", 0.4, true);
      }
      ell(18, 61, 2.6, 1.6, "LMN"); ell(46, 61, 2.1, 1.5, "klm");
    });
  }
  function tail(flick) {
    part(() => {
      poly([[46, 36], [61, 28 - flick], [63, 33 - flick], [50, 43]], "ABCD", { bev: 1.4 });
      line(48, 39, 61, 31 - flick, "D", 0.4, true); line(49, 41, 62, 32.6 - flick, "A", 0.4, true);
      poly([[57, 30.6 - flick], [61, 28 - flick], [63, 33 - flick], [59.6, 35 - flick * 0.7]], "QRS", { bev: 0.8 });
    });
  }
  function body(wing) {
    const down = (v, x, y) => v + (vn(x * 0.9, y * 0.9) - 0.5) * 0.18;
    part(() => {
      ell(34, 36, 19, 15, "lmno", { tex: down });
      strokes(130, 30, 40, 14, 10, 1.6, Math.PI * 0.4, ["m", "n", "o", "l"], 5);
    });
    part(() => {
      ell(36, 45, 8, 6, "2345", { tex: down });
      strokes(30, 36, 45, 7, 5, 1.5, Math.PI * 0.45, ["5", "3", "4"], 8);
    });
    part(() => {
      poly([[28, 21], [36, 21.6], [42, 24], [51, 33], [53, 40], [43, 37], [34, 30]], "uvwxy", { bev: 2.4 });
      for (let k = 0; k < 22; k++) {
        const x = 31 + h2(k, 3) * 20, y = 23 + (x - 30) * 0.6 + h2(k, 4) * 5;
        line(x, y, x + 2, y + 1.4, k % 2 ? "y" : "v", 0.4, true);
      }
    });
    part(() => {
      poly([[32, 32], [38, 30.6], [44, 31], [55, 38 - wing], [50, 43], [39, 43], [32, 38]], "uvwx", { bev: 1.6 });
      poly([[36, 35], [46, 35], [50, 39 - wing * 0.5], [39, 39]], "BCDE", { bev: 1 });
      for (let k = 0; k < 4; k++) path([[37 + k * 3, 35.6], [38.4 + k * 3, 38.6]], "B", 0.4, true);
      path([[40, 41], [48, 40], [54, 39 - wing]], "A", 0.8, true);
      path([[45, 42.4], [50, 40], [53, 39 - wing]], "Q", 0.8, true);
      path([[38, 42], [44, 42.6], [50, 41.6]], "y", 0.4, true);
      dot(45.4, 39.4, "W", 2.2, 0.8);
    });
  }
  function head() {
    part(() => { ell(23, 27, 12, 11, "lmno"); strokes(40, 23, 33, 9, 5, 1.4, Math.PI * 0.55, ["n", "m", "o"], 12); });
    part(() => {
      poly([[13, 20], [20, 15], [30, 17], [35, 24], [25, 21]], "qrst", { bev: 1.6 });
      for (let k = 0; k < 16; k++) { const x = 16 + h2(k, 15) * 17, y = 17 + h2(k, 16) * 6; line(x, y, x + 1.6, y + 0.5, k % 2 ? "t" : "q", 0.4, true); }
    }, false);
    line(16, 17, 30, 18, "s", 0.45, true);
    path([[22, 16], [28, 17.6], [33, 21]], "Q", 0.8, true);
    tube([[12, 26], [22, 25], [34, 29]], 3.4, 2.4, "QRS", { over: true });
    path([[14, 23.4], [23, 22.6], [33, 26]], "o", 0.45, true);
  }
  function scene(f, p) {
    const t = f % 24;
    const jump = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
    const h = jump * 7;
    const squash = t === 12 || t === 13 || t === 23 ? 1 : 0;
    const flick = f % 12 < 6 ? Math.round(Math.sin(f % 6 / 6 * Math.PI) * 4) : 0;
    const by = 36 - h + squash;
    use("ground", ground);
    part(() => {
      for (const x of [27, 37]) {
        const fy = 59 - h + (jump > 0.3 ? -2 : 0);
        tube([[x, by + 12], [x - 1, fy]], 1.4, 1.15, "678");
        for (const d of [-4, 2.4]) { tube([[x - 1, fy], [x - 1 + d, fy + 1.2]], 1, 0.75, "678"); dot(x - 1 + d, fy + 1.6, "q", 0.45); }
      }
    });
    use("tail" + flick, () => tail(flick), 0, by - 36);
    const wing = jump > 0.2 ? Math.round(jump * 5) : 0;
    xf(layer("body" + wing, () => body(wing)), { cx: 34, cy: 51, dy: by - 36, sx: squash ? 1.05 : 1, sy: squash ? 0.93 : 1 });
    use("head", head, 0, by - 36);
    const ey = by - 10;
    if (t > 20) path([[16.4, ey], [18.4, ey + 0.8], [20.4, ey]], "P", 0.55);
    else { ell(18, ey, 2.6, 2.6, "K1", { g: 0 }); dot(17.2, ey - 0.9, "W", 1.6, 1.2); dot(19.2, ey + 1.2, "M", 0.45); }
    part(() => { poly([[12.4, by - 10], [4, by - 7], [12.4, by - 4]], "RSTU", { bev: 1.2 }); line(6, by - 7.8, 11.6, by - 9.2, "M", 0.4, true); });
    line(5, by - 7, 11.4, by - 7, "Q", 0.45);
    ell(18.6, by - 4, 1.8, 1, "89", { over: true });
    if (t >= 12 && t < 17) {
      const d = t - 11;
      for (const [x, y] of [[22 - d, 60 - d / 2], [42 + d, 60 - d / 2]]) { glint(x, y, "N", 1.2, 0.8); glint(x + 0.4, y - 0.8, "O", 0.45); }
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
return fairy_pitta_hi;
},
function(){
const king_cobra_hood_hi = (() => {
  // キングコブラ　12fps・48コマ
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
  // 列・行ごとにずらして重ねる(うねり・なびき)
  function warp(L, fx, fy, edge = true) {
    scratch(() => {
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) set(x + Math.round((fx ? fx(y / Z) : 0) * Z), y + Math.round((fy ? fy(x / Z) : 0) * Z), c);
      }
    }, M => comp(M, 0, 0, edge));
  }

  // ここから下は輪郭線の後に載せる粒(湯気・きらめき)
  function pdot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, c); }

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

  // うろこ模様
  const scaly = (v, x, y) => {
    const row = Math.floor(y / 1.5), cx = ((x + (row & 1) * 1.1) / 2.2) % 1, cy = (y / 1.5) % 1;
    const rim = cy + Math.abs(cx - 0.5) * 0.9;
    return v + (rim > 0.95 ? -0.2 : cy < 0.4 ? 0.09 : 0);
  };
  function coils() {
    part(() => { tube(bez([52, 52], [66, 48], [62, 62], [44, 61], 16), 4.1, 1.5, "pqrst", { tex: scaly }); });
    for (const [cy, rx, ry] of [[54, 20, 4], [48, 14, 3]]) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU; pts.push([34 + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
        tube(pts, 5.1, 5.1, "qrstm", { tex: scaly });
        for (let k = 1; k < 28; k += 2) {
          line(pts[k][0], pts[k][1] - 4, pts[k][0] + 1, pts[k][1] + 1, "q", 0.8, true);
          line(pts[k][0] + 1, pts[k][1] - 4, pts[k][0] + 2, pts[k][1] + 1, "m", 0.4, true);
        }
      });
    }
  }
  function upper() {
    const hx = 34, hy = 17;
    part(() => { tube(bez([34, 50], [34, 42], [34, 34], [34, 25], 14), 7, 5, "rstdm", { tex: scaly }); });
    part(() => {
      poly([[30, 13], [24, 15], [22, 18], [18, 23], [16, 27], [16.6, 32], [19, 37], [23, 41], [27, 45], [41, 45], [45, 41], [49, 37], [51.4, 32], [52, 27], [50, 23], [46, 18], [44, 15], [38, 13]], "rstdm", { bev: 3.4, tex: scaly });
      for (let y = hy + 4; y < hy + 24; y += 4) for (const s of [-1, 1]) {
        line(hx + s * 16, y + 3, hx + s * 9, y, "q", 0.8, true);
        line(hx + s * 16, y + 4, hx + s * 9, y + 1, "m", 0.4, true);
      }
      for (const s of [-1, 1]) {
        ell(hx + s * 10, hy + 9, 2.6, 3.6, "q"); ell(hx + s * 10, hy + 9, 1.7, 2.6, "mn"); ell(hx + s * 10, hy + 9.4, 0.9, 1.5, "q");
        dot(hx + s * 10 - 0.4, hy + 8.4, "o", 0.45);
        path([[hx + s * 6, hy - 1], [hx + s * 12, hy + 3], [hx + s * 16.6, hy + 11]], "m", 0.45, true);
      }
    });
    part(() => {
      tube([[hx, hy + 7], [hx, hy + 18], [34, 44], [34, 50]], 5.5, 6, "klmno");
      for (let y = hy + 9; y < 52; y += 3) {
        path([[hx - 7, y - 0.6], [hx, y + 0.5], [hx + 7, y - 0.6]], "k", 0.45, true);
        path([[hx - 6, y + 0.3], [hx, y + 1.4], [hx + 6, y + 0.3]], "o", 0.4, true);
      }
    });
    part(() => {
      ell(hx, hy, 9.6, 8, "rstdm", { tex: scaly });
      ell(hx, hy + 4, 6.2, 4, "stdm");
      line(hx - 3, hy - 7, hx, hy - 3.6, "q", 0.55, true); line(hx + 3, hy - 7, hx, hy - 3.6, "q", 0.55, true);
      line(hx, hy - 3.6, hx, hy + 1, "m", 0.4, true);
    });
    for (const s of [-1, 1]) {
      const ex = hx + s * 5;
      ell(ex, hy - 1, 2.7, 2.3, "hijj", { b: 0.1 });
      ell(ex, hy - 0.9, 0.7, 1.9, "K", { b: -0.3, g: 0 });
      dot(ex - 0.9, hy - 1.8, "W", 0.8);
      path([[ex - s * 3, hy - 5], [ex, hy - 3.8], [ex + s * 3.2, hy - 2.8]], "p", 0.55);
      dot(hx + s * 2, hy + 3, "p", 0.45, 0.8);
    }
    path([[hx - 6, hy + 5], [hx - 3, hy + 6], [hx, hy + 5.4], [hx + 3, hy + 6], [hx + 6, hy + 5]], "p", 0.45);
  }
  function scene(f, p) {
    const sx = Math.sin(p) * 4, dy = Math.cos(p * 2);
    const bend = y => sx * cl((50 - y) / 28);
    use("coils", coils);
    warp(layer("upper", upper), bend, null);
    const hx = 34 + sx, hy = 17;
    const flick = f % 12 < 6 ? [2, 5, 7, 7, 5, 2][f % 6] : 0;
    if (flick) part(() => {
      const y = hy + 7;
      line(hx, y, hx, y + flick, "3", 0.8);
      line(hx, y + flick, hx - 2.2, y + flick + 2.4, "3", 0.45); line(hx, y + flick, hx + 2.4, y + flick + 2.4, "4", 0.45);
    }, false);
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
return king_cobra_hood_hi;
},
function(){
const sea_hare_hi = (() => {
  // アメフラシ　12fps・48コマ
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
  // 列・行ごとにずらして重ねる(うねり・なびき)
  function warp(L, fx, fy, edge = true) {
    scratch(() => {
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) set(x + Math.round((fx ? fx(y / Z) : 0) * Z), y + Math.round((fy ? fy(x / Z) : 0) * Z), c);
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

  const slime = (v, x, y) => v + (vn(x * 0.55, y * 0.55) - 0.5) * 0.3 + (h2(x * 2.4 | 0, y * 2.4 | 0) > 0.95 ? 0.18 : 0);
  function body() {
    part(() => {
      tube([[16, 46], [23, 43], [35, 40], [46, 44], [56, 52]], 9, 3.5, "z()*", { tex: slime });
      ell(34, 43, 17, 12, "z()*", { tex: slime });
    });
    part(() => {
      const pts = [];
      for (let x = 14; x <= 56; x += 3) pts.push([x, 53 + (x % 6 === 2 ? 0.7 : -0.5)]);
      tube(pts, 3.2, 2.2, "(sdm", { tex: (v, x, y, t, s) => v + ((t * 30) % 1 < 0.25 ? -0.14 : 0) });
    });
    part(() => {
      const pts = [[24, 36]];
      for (let x = 26; x <= 50; x += 3) pts.push([x, 25 + (x > 40 ? (x - 40) * 1.1 : 0) + ((x % 6) === 2 ? -3 : 1)]);
      pts.push([53, 43], [44, 39], [32, 36]);
      poly(pts, "()*9", { bev: 1.6, tex: slime });
      for (let x = 29; x < 48; x += 5) {
        path(bez([x, 28], [x - 1, 32], [x + 3, 34], [x + 2, 39], 10), "z", 0.45, true);
        path(bez([x + 1.2, 28], [x + 0.2, 32], [x + 4.2, 34], [x + 3.2, 39], 10), "*", 0.4, true);
      }
      path(pts.slice(0, 11).map(q => [q[0], q[1] + 0.9]), "9", 0.45, true);
    });
    part(() => { tube([[23, 39], [31, 37], [40, 39], [51, 47]], 2.2, 1.6, "()*9", { tex: slime }); });
    // 斑点
    for (const [x, y] of [[29, 45], [35, 49], [42, 45], [48, 49], [32, 42], [39, 43], [25, 49], [45, 50], [31, 51]]) {
      ell(x, y, 1.4, 1.1, "*9", { over: true, b: -0.1 }); dot(x + 0.5, y + 0.6, "z", 0.45);
    }
  }
  function head() {
    part(() => { tube(bez([22, 38], [23, 30], [23, 26], [27, 21], 12), 2.9, 1.7, "z()*", { tex: slime }); ell(26.8, 21.4, 1.2, 1.4, "*9"); });
    part(() => { ell(19, 44, 9.5, 9, "z()*9", { tex: slime }); });
    part(() => {
      tube(bez([17, 38], [14, 30], [13, 26], [11, 21], 12), 3.1, 1.7, "z()*9", { tex: slime });
      path(bez([16.6, 36], [14.4, 30], [13.4, 26], [11.6, 22], 10), "9", 0.4, true);
      ell(11.2, 21.4, 1.2, 1.4, "*9");
    });
    part(() => { ell(11, 50, 4, 2.8, "()*9", { tex: slime }); });
    ell(17.4, 46.6, 1.8, 1.1, "678", { over: true });
    path([[10.4, 47], [12, 48.2], [14.4, 48]], "z", 0.45);
  }
  function weed() {
    part(() => {
      tube([[58, 60], [61, 52], [57, 45], [60, 39]], 2.1, 1.1, "uvwx", { tex: (v, x, y, t, s) => v + (Math.abs(s) < 0.2 ? 0.22 : 0) });
      for (const [x, y, d] of [[60, 54, -1], [59, 48, 1], [58, 43, -1]]) ell(x + d * 2, y, 2, 1.2, "vwxy");
    });
  }
  function scene(f, p) {
    const stretch = Math.sin(p * 2) * 2;
    const bump = x => Math.sin(p * 2 - x * 0.22) * 2;
    const slide = (f % 24);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 8 + (k * 14 + 48 - slide * 2) % 48;
        ell(x, 59 + k % 2, 3.6 - k % 2, 2.1, k % 2 ? "LMN" : "klm", { g: 0.35 });
      }
    });
    const w = Math.sin(p) * 2;
    warp(layer("weed", weed), y => w * cl((58 - y) / 16), null);

    scratch(() => {
      warp(layer("body", body), null, x => bump(x), false);
    }, L => comp(L, 0, 0, true));
    const h = bump(14), hdx = -stretch * 0.7;
    use("head", head, hdx, h * 0.6);
    eye(16.4 + hdx, 42.4 + h * 0.6, f % 48 > 44, 1.3, 1.8);
    const t = f % 24;
    for (const [x, y] of [[36, 22], [51, 25]]) {
      const yy = y - (t + (x > 40 ? 12 : 0)) % 24 / 3;
      for (let k = 0; k < 10; k++) glint(x + Math.cos(k / 10 * TAU) * 1.3, yy + Math.sin(k / 10 * TAU) * 1.3, k > 3 && k < 8 ? "D" : "C", 0.45);
      glint(x - 0.5, yy - 0.5, "W", 0.45);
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
return sea_hare_hi;
},
function(){
const sea_squirt_hi = (() => {
  // ホヤ　12fps・48コマ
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

  const leather = (v, x, y) => v + (vn(x * 0.8, y * 0.8) - 0.5) * 0.28 + (h2(x * 2.4 | 0, y * 2.4 | 0) > 0.93 ? -0.16 : 0);
  function rock() {
    part(() => {
      const stone = (v, x, y) => v + (vn(x * 0.4, y * 0.5) - 0.5) * 0.45 + (h2(x * 3 | 0, y * 3 | 0) > 0.94 ? -0.2 : 0);
      poly([[6, 61], [9, 54], [13, 53], [18, 51], [30, 53], [37, 51.6], [45, 50], [57, 53], [63, 61]], "LMNN", { bev: 3, tex: stone });
      path([[14, 55], [17, 58], [20, 59.6]], "L", 0.45, true); path([[48, 53], [46, 56], [44, 58]], "L", 0.45, true); path([[30, 55], [33, 58], [32, 60]], "L", 0.45, true);
      for (const [x, rx] of [[12, 3.2], [55, 4.2]]) { ell(x, 55, rx, 1.7, "vwx", { g: 0.6 }); for (let k = 0; k < 6; k++) line(x - rx + k * rx / 3, 55, x - rx + k * rx / 3 + 0.3, 53.4, "x", 0.4); }
    });
  }
  function siphon(x0, y0, x1, y1, o) {
    part(() => {
      tube([[x0, y0], [x1, y1]], 7, 4.5, "2acd", { tex: leather });
      for (let k = 1; k < 5; k++) { const x = x0 + (x1 - x0) * k / 5, y = y0 + (y1 - y0) * k / 5; path([[x - 5 + k * 0.5, y], [x, y + 1.3], [x + 5 - k * 0.5, y]], "2", 0.45, true); }
      ell(x1, y1, 5 + o * 1.5, 3 + o, "4de5");
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; line(x1 + Math.cos(a) * (2 + o * 2.5), y1 + Math.sin(a) * (1 + o * 1.8), x1 + Math.cos(a) * (4.4 + o * 1.4), y1 + Math.sin(a) * (2.6 + o), "4", 0.4, true); }
      ell(x1, y1, 1.5 + o * 2.5, 0.6 + o * 1.8, "1", { b: -0.15 });
    });
  }
  function bulb() {
    part(() => { ell(34, 40, 19, 17, "2acd", { tex: leather }); });
    const knobs = [[18, 33, 4], [17, 44, 4.5], [22, 52, 4], [33, 55, 4.5], [45, 52, 4], [51, 43, 4.5], [50, 32, 4], [34, 25, 4], [27, 36, 4.5], [40, 37, 4.5], [31, 45, 5], [44, 45, 3.5], [23, 43, 3]];
    for (const [x, y, r] of knobs) {
      part(() => {
        const s = x < 36 && y < 45 ? "acde5" : "2acde";
        ell(x, y, r, r * 0.85, s, { tex: leather });
        ell(x - 0.6, y - r * 0.4, r * 0.45, r * 0.36, "de5", { b: 0.05 });
        dot(x - 1.2, y - r * 0.55, "f", 0.8, 0.45);
      });
    }
    for (let k = 0; k < 40; k++) { const x = 19 + h2(k, 71) * 30, y = 27 + h2(k, 72) * 28; ell(x, y, 0.9, 0.8, k % 2 ? "cd" : "2a", { over: true }); }
    line(28, 27, 33, 31, "a", 0.45, true); line(37, 49, 40, 53, "a", 0.45, true);
  }
  function scene(f, p) {
    const o1 = Math.round((Math.sin(p * 2) + 1) / 2 * 4) / 4, o2 = Math.round((Math.sin(p * 2 + 2) + 1) / 2 * 4) / 4;
    const br = Math.sin(p * 2) * 0.8;
    use("rock", rock);
    use("a" + o1, () => siphon(27, 29, 21, 12, o1));
    use("b" + o2, () => siphon(41, 30, 48, 17, o2));
    xf(layer("bulb", bulb), { cx: 34, cy: 57, sx: 1 + br / 26, sy: 1 - br / 60 });
    for (const [x, y, off] of [[21, 9, 0], [21, 9, 12], [48, 14, 6], [48, 14, 18]]) {
      const t = (f + off) % 24;
      const yy = y - t * 0.25, xx = x + Math.sin(t * 0.5) * 2 - (x < 34 ? t * 0.3 : -t * 0.3);
      const r = t < 6 ? 1 : 2;
      for (let k = 0; k < 12; k++) glint(xx + Math.cos(k * TAU / 12) * r, yy + Math.sin(k * TAU / 12) * r, k > 4 && k < 10 ? "D" : "C", 0.45);
      if (r > 1) glint(xx - 0.8, yy - 0.8, "W", 0.45);
    }
    glint(25, 34, "f"); glint(26, 34, "j", 0.45);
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
return sea_squirt_hi;
},
function(){
const tiger_beetle_hi = (() => {
  // ハンミョウ　12fps・48コマ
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

  const metal = (v, x, y) => v + (h2(x * 3 | 0, y * 3 | 0) > 0.9 ? 0.16 : 0) + (vn(x * 0.9, y * 0.9) - 0.5) * 0.12;
  // mir なら左向き。部品の座標を反転して描くので光は常に左上から
  const flip = mir => ({
    X: x => mir ? 69 - x : x - 2,
    seg(pts, r0, r1, spec) {
      const q = pts.map(a => [this.X(a[0]), a[1]]);
      tube(q, r0, r1, spec, { tex: metal });
      path(q.map(a => [a[0] - r0 * 0.3, a[1] - r0 * 0.3]), spec[spec.length - 1], 0.4, true);
    }
  });
  function farLegs(mir, g0, g1) {
    const m = flip(mir);
    part(() => {
      m.seg([[28, 41], [20 + g1, 32], [14 + g1, 54]], 1.6, 1, "uvw");
      m.seg([[36, 41], [37 + g0, 34], [34 + g0, 55]], 1.6, 1, "uvw");
      m.seg([[42, 41], [52 + g1, 33], [55 + g1, 54]], 1.6, 1, "uvw");
    });
  }
  function shell(mir) {
    const { X, seg } = flip(mir), m = flip(mir);
    part(() => {
      poly([[8, 39], [10, 33], [13, 29], [18, 25.6], [23, 24], [28, 24.6], [33, 27], [37, 31.6], [38, 36], [35, 45], [28, 46.6], [22, 47], [12, 45]].map(a => [X(a[0]), a[1]]), "ABCDE", { bev: 5, tex: metal });
      m.seg([[13, 35], [22, 29], [33, 31]], 3, 2, "234");
      m.seg([[11, 41], [23, 37], [36, 38]], 1.1, 1.1, "vxy");
      for (const [x, y, rx] of [[16, 41, 2.2], [25, 43.4, 1.7], [31, 35, 1.5], [19, 33, 1.2]]) ell(X(x), y, rx, rx * 0.6, "cjoo", { g: 0.3 });
      for (let k = 0; k < 60; k++) dot(X(10 + h2(k, 81) * 27), 27 + h2(k, 82) * 18, k % 2 ? "A" : "D", 0.4);
      path(bez([9, 39], [16, 34], [28, 33], [37, 36], 14).map(a => [X(a[0]), a[1]]), "A", 0.45, true);
    });
    part(() => { ell(X(39), 37, 6, 6.5, "uvwxy", { tex: metal }); ell(X(39), 34, 4, 2.5, "3de", { tex: metal }); dot(X(37.6), 33, "j", 0.8, 0.45); });
  }
  const hx = 48, hy = 33;
  function headTop(mir, look, a) {
    const { X } = flip(mir), m = flip(mir);
    const horn = pts => { const q = pts.map(b => [X(b[0]), b[1]]); tube(q, 1, 0.8, "RST"); for (let k = 0; k < q.length - 1; k++) for (let t = 0.3; t < 1; t += 0.35) dot(q[k][0] + (q[k + 1][0] - q[k][0]) * t, q[k][1] + (q[k + 1][1] - q[k][1]) * t, "U", 0.45); };
    part(() => {
      if (look) {
        horn([[hx - 2, hy - 7], [hx - 8, hy - 17], [hx - 18, hy - 15]]);
        horn([[hx + 2, hy - 7], [hx + 1, hy - 19], [hx - 8, hy - 22]]);
      } else {
        horn([[hx, hy - 7], [hx + 4, hy - 17 + a], [hx + 12, hy - 15 + a]]);
        horn([[hx - 3, hy - 7], [hx - 2, hy - 19 - a], [hx + 6, hy - 22 - a]]);
      }
    });
    part(() => { ell(X(hx), hy, 9, 8.5, "uvwxy", { tex: metal }); ell(X(hx - 2), hy - 5.4, 3.6, 1.8, "3de", { over: true }); });
  }
  function jaws(mir, look, snap) {
    const m = flip(mir), { X } = m;
    part(() => {
      if (look) {
        m.seg([[hx - 4, hy + 6], [hx - 7 - snap, hy + 11], [hx - 2, hy + 13]], 2, 0.8, "lmnoW");
        m.seg([[hx + 4, hy + 6], [hx + 7 + snap, hy + 11], [hx + 2, hy + 13]], 2, 0.8, "lmnoW");
      } else {
        m.seg([[hx + 6, hy + 3], [hx + 12, hy + 4 - snap], [hx + 13, hy + 10]], 2.2, 0.8, "lmnoW");
        m.seg([[hx + 4, hy + 6], [hx + 8, hy + 10 + snap], [hx + 12, hy + 11]], 2, 0.8, "klmn");
      }
    });
    for (const ex of look ? [hx - 6, hx + 6] : [hx + 3]) {
      part(() => {
        ell(X(ex), hy - 2, 4.3, 4.7, "RSTU");
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if ((i + j) & 1) dot(X(ex) + i, hy - 2 + j * 1.1, "U", 0.4);
      });
      dot(X(ex) - 1, hy - 3.6, "W", 1.6); dot(X(ex) + 1.4, hy + 0.2, "D", 0.8);
    }
    if (!look) ell(X(hx - 6), hy - 4, 2, 2.5, "RST");
  }
  function nearLegs(mir, g0, g1) {
    const m = flip(mir);
    part(() => {
      m.seg([[29, 43], [18 + g0, 40], [15 + g0, 51], [12 + g0, 60]], 2, 1, "vwxy");
      m.seg([[37, 43], [44 + g1, 49], [40 + g1, 60], [44 + g1, 60]], 2, 1, "vwxy");
      m.seg([[43, 42], [56 + g0, 42], [55 + g0, 53], [58 + g0, 60]], 2, 1, "vwxy");
    });
  }
  function scene(f, p) {
    const half = f % 24, mir = f >= 24;
    const run = half < 10 ? half / 10 : 1, moving = half < 10;
    const look = half >= 13 && half < 22;
    const off = -2 + run * 4, dx = mir ? -off : off;
    const bob = moving ? half % 2 : 0;
    const gait = i => moving ? ((half + i * 2) % 4 < 2 ? 2 : -2) : 0;
    const g0 = gait(0), g1 = gait(1), tag = (mir ? "m" : "n") + g0;
    const { X } = flip(mir);
    part(() => { ell(10, 60, 2.6, 1.6, "klm"); ell(34, 61, 1.9, 1.3, "LMN"); ell(57, 60, 2.6, 1.6, "klm"); });
    use("far" + tag, () => farLegs(mir, g0, g1), dx);
    use("shell" + mir, () => shell(mir), dx, bob);
    const a = moving ? Math.round(Math.sin(half * 2) * 2) : 0;
    use("head" + mir + look + a, () => headTop(mir, look, a), dx, bob);
    const snap = !moving && half % 4 < 2 ? 1 : 0;
    use("jaw" + mir + look + snap, () => jaws(mir, look, snap), dx, bob);
    use("near" + tag, () => nearLegs(mir, g0, g1), dx);
    const s = mir ? -1 : 1;
    glint(X(19) + dx, 28 + bob, "W"); glint(X(20) + dx + s * 0.6, 27 + bob, "E", 1.2, 0.45); glint(X(45) + dx, 27 + bob, "j");
    if (f % 12 < 6) spark(X(26) + dx, 27 + bob, 1, "E");
    if (moving && half > 2) for (const y of [34, 42, 50]) { glint(X(7) + dx, y, "N", 1.6, 0.45); glint(X(9) + dx + s * 0.6, y, "M", 0.8, 0.45); }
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
return tiger_beetle_hi;
},
function(){
const allosaurus_hi = (() => {
  // アロサウルス　12fps・48コマ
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
  // 列・行ごとにずらして重ねる(うねり・なびき)
  function warp(L, fx, fy, edge = true) {
    scratch(() => {
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x];
        if (c) set(x + Math.round((fx ? fx(y / Z) : 0) * Z), y + Math.round((fy ? fy(x / Z) : 0) * Z), c);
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

  // 小さなうろこ
  const hide = (v, x, y) => {
    const n = vn(x * 1.15, y * 1.15);
    return v + (n > 0.68 ? 0.14 : n < 0.3 ? -0.16 : 0) + (vn(x * 0.28, y * 0.28) - 0.5) * 0.16;
  };
  function tail() {
    part(() => {
      const pts = bez([38, 32], [48, 30], [54, 38], [59, 27], 18);
      tube(pts, 8, 1.5, "[]{{", { tex: hide });
      for (let k = 0; k < 4; k++) {
        path([[44 + k * 4, 27.6 + k * 0.5], [45 + k * 4, 31 + k * 0.4], [45 + k * 4.2, 34]], "1", 0.8, true);
        path([[45 + k * 4, 27.6 + k * 0.5], [46 + k * 4, 31 + k * 0.4]], "}", 0.4, true);
      }
    });
  }
  function farLeg() {
    part(() => {
      tube([[35, 37], [30, 46], [36, 54], [33, 59]], 4.5, 2, "[]{", { tex: hide });
      tube([[33, 59], [27, 60]], 1.9, 1.2, "[]{");
      for (let k = 0; k < 3; k++) line(27 + k * 1.6, 60.6, 25.8 + k * 1.6, 62, "m", 0.45);
    });
  }
  function torso(roar, breathe) {
    const hx = -roar + 2, hy = -roar * 2;
    part(() => {
      tube([[24, 30 + hy * 0.3], [33, 34], [42, 35]], 9, 9 + breathe * 0.4, "[]{}", { tex: hide });
      tube([[21, 33], [30, 41], [40, 42]], 4, 2.5, "klmn", { over: true, tex: (v, x, y) => v + (((x + y * 0.3) % 2.2) < 0.6 ? -0.2 : 0.04) });
      for (let x = 30; x < 46; x += 5) { path([[x, 25], [x - 0.6, 28], [x - 2, 31]], "1", 0.8, true); path([[x + 1, 25.4], [x + 0.4, 28]], "}", 0.4, true); }
    });
    part(() => {
      tube([[29, 32], [21 + hx, 25 + hy * 0.6], [20 + hx, 19 + hy]], 8, 6, "[]{}", { tex: hide });
      tube([[25, 34], [17 + hx, 27 + hy * 0.6], [16 + hx, 23 + hy]], 2.4, 2, "klmn", { over: true, tex: (v, x, y) => v + (((y - x * 0.4 + 40) % 1.8) < 0.5 ? -0.2 : 0) });
    });
  }
  function head(roar) {
    const hx = -roar + 2, hy = -roar * 2, j = roar * 8;
    part(() => { tube([[21 + hx, 23 + hy], [13 + hx, 25 + hy + j * 0.6], [6 + hx, 24 + hy + j]], 4.5, 2.4, "]{}^", { tex: hide }); });
    if (roar > 0) {
      part(() => { poly([[20 + hx, 20 + hy], [6 + hx, 20 + hy], [7 + hx, 23 + hy + j], [15 + hx, 24 + hy + j * 0.6]], "1", { bev: 3 }); }, false);
      path([[8 + hx, 22.4 + hy + j], [12 + hx, 22 + hy + j * 0.8], [16 + hx, 23 + hy + j * 0.5]], "7", 0.8);
      line(10 + hx, 21 + hy + j, 15 + hx, 22 + hy + j * 0.5, "8", 0.45);
      for (let x = 7; x < 17; x += 2.6) {
        const y = 22 + hy + j - (x - 7) * 0.25 * roar - 0.4;
        poly([[x + hx, y], [x + hx + 1.4, y - 0.2], [x + hx + 0.7, y - 2.2]], "oW", { bev: 0.5 });
      }
    }
    part(() => {
      poly([[26, 17], [22, 10], [16, 10], [10, 12], [5, 13], [3, 17], [5, 21], [11, 21], [18, 22], [25, 24]].map(q => [q[0] + hx, q[1] + hy]), "]{}}^", { bev: 4, tex: hide });
      path([[8 + hx, 13.6 + hy], [11 + hx, 13 + hy], [15 + hx, 11 + hy]], "e", 0.45, true);
      path([[7 + hx, 18.6 + hy], [12 + hx, 18 + hy], [19 + hx, 19 + hy]], "[", 0.4, true);
    });
    part(() => {
      poly([[14 + hx, 11 + hy], [17 + hx, 5 + hy], [21 + hx, 11 + hy]], "{}^^", { bev: 1.4 });
      poly([[22 + hx, 12 + hy], [26 + hx, 8 + hy], [26 + hx, 14 + hy]], "]{}", { bev: 1.2 });
      line(17 + hx, 5.6 + hy, 18.4 + hx, 10.6 + hy, "[", 0.4, true);
    });
    for (let x = 6; x < 18; x += 2.6) {
      poly([[x + hx, 21 + hy], [x + hx + 1.4, 21.2 + hy], [x + hx + 0.6, 23.4 + hy]], "oW", { bev: 0.5 });
    }
    path([[6 + hx, 21 + hy], [12 + hx, 21.2 + hy], [19 + hx, 22 + hy]], "1", 0.45);
    ell(17 + hx, 15 + hy, 2.7, 2.3, "hij", { b: 0.1 });
    ell(16.8 + hx, 15.2 + hy, 0.8, 1.8, "K", { b: -0.3, g: 0 });
    dot(16 + hx, 14.2 + hy, "W", 0.8);
    path([[13 + hx, 11 + hy + roar], [17 + hx, 12 + hy + roar * 0.5], [21 + hx, 13.4 + hy]], "1", 0.8);
    dot(6.4 + hx, 15 + hy, "1", 1.2, 0.8);
  }
  function arm(roar) {
    const a = roar * 3;
    part(() => {
      tube([[27, 38], [22, 45 - a], [16, 43 - a]], 3, 1.6, "]{}}", { tex: hide });
      for (const [x0, y0, x1, y1] of [[16, 43, 13, 42], [16, 44, 13, 46.4], [17, 45, 16, 48.4]]) { line(x0, y0 - a, x1, y1 - a, "o", 0.45); dot(x1, y1 - a, "k", 0.45); }
    });
  }
  function nearLeg() {
    part(() => {
      ell(40, 39, 8, 9, "[]{}", { tex: hide });
      tube([[39, 42], [35, 50], [43, 53], [40, 59]], 5, 2.4, "]{}}", { tex: hide });
      path(bez([34, 36], [38, 31], [47, 34], [47, 43], 12), "]", 0.45, true);
      tube([[40, 59], [32, 60]], 2.4, 1.4, "]{}}", { tex: hide });
      for (const x of [31, 35, 39]) { poly([[x - 1.8, 61.8], [x, 60.2], [x + 0.6, 61.6]], "mno", { bev: 0.5 }); }
    });
  }
  function scene(f, p) {
    const roar = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    const shake = roar === 1 ? f % 2 : 0;
    const q = Math.round(roar * 4) / 4;
    const breathe = Math.round(Math.sin(p * 2));
    const sway = Math.sin(p) * 2 - roar * 4;
    warp(layer("tail", tail), null, x => sway * cl((x - 42) / 17));
    use("far", farLeg);
    use("torso" + q + "," + breathe, () => torso(q, breathe));
    use("head" + q, () => head(q), 0, shake);
    use("arm" + q, () => arm(q));
    use("near", nearLeg);
    if (roar === 1) {
      const d = f % 4;
      for (const [x, y, dx, dy] of [[4, 27, -0.3, 0.3], [5, 33, -0.2, 1], [8, 37, 0.2, 1]]) {
        for (let k = 0; k < 4; k++) glint(x + dx * (d + k), y + dy * (d + k), k ? "M" : "N", 0.8);
      }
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
return allosaurus_hi;
}
]);
