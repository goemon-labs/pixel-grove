window.pixelBatch("4431-hi",[
function(){
const cave_temple_hi = (() => {
  // 石窟寺院　12fps・48コマ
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

  const sand = M("wood", T.rock, 0);
  const temple = bake(() => {
    // 岩壁（地層とひび）
    paste(bake(() => {
      poly([[5, 65], [6, 44], [10, 30], [8, 24], [17, 15], [23, 8], [34, 9], [42, 5], [52, 11], [57, 10], [65, 24], [62, 31], [67, 46], [66, 65]], (nx, ny, nz, u, v, x, y) => {
        const gx = u / 7.5 + vn(u * 0.11, v * 0.11) * 1.4, gy = v / 6.2 + vn(u * 0.09 + 9, v * 0.09) * 1.4;
        const ix = Math.floor(gx + (Math.floor(gy) & 1) * 0.5), iy = Math.floor(gy);
        const fx = gx + (iy & 1) * 0.5 - ix, fy = gy - iy;
        let k = lt(nx, ny, nz) * 0.6 + 0.02 - (u - 36) * 0.004 + (h2(ix, iy) - 0.5) * 0.2 + T.rock(u, v, x, y) * 0.7;
        if (fy < 0.14 || fx < 0.09) k -= 0.14; else if (fy < 0.3) k += 0.08; else if (fy > 0.85) k -= 0.05;
        return pick(R.wood, k, x, y);
      }, 3.4);
      for (const c of [[[13, 22], [18, 28], [15, 34], [16, 39]], [[57, 17], [54, 23], [60, 29], [58, 35]], [[27, 10], [30, 15], [28, 18]]]) hair(c, R.wood[1]);
      hair([[17, 15], [23, 9], [34, 10], [42, 6], [50, 10]], R.wood[11]);
    }));
    // 彫り込まれた正面
    paste(bake(() => {
      const st = M("wood", T.rock, -0.02);
      box(15, 28, 43, 36, M("wood", T.rock, -0.14), 0.4, 1.4);
      poly([[13, 31], [36.5, 16.6], [60, 31]], M("wood", T.rock, 0.06), 1.8);
      poly([[20, 30], [36.5, 20], [53, 30]], M("wood", T.rock, -0.2), 1);
      hair([[13.5, 30.4], [36.5, 17], [59.5, 30.4]], R.wood[11]);
      box(12.6, 29.8, 47.8, 2.6, M("wood", T.rock, 0.14), 0.4, 0.9);
      box(13.4, 32.2, 46.2, 2, st, 0.3, 0.7);
      for (let x = 15.4; x < 58; x += 3.4) box(x, 32.4, 1.7, 1.7, M("wood", T.rock, -0.2), 0.2, 0.4);
      for (const x of [13.6, 58.6]) ell(x + 0.4, 29, 1.3, 1.8, st);
    }));
    paste(bake(() => {
      ell(36.5, 25.5, 4.9, 4.9, M("gold", T.rock, -0.16));
      for (let k = 0; k < 8; k++) dot(36.5 + Math.cos(k * PI / 4) * 3.9, 25.5 + Math.sin(k * PI / 4) * 3.9, R.gold[11], 2);
    }));
    // 階段
    paste(bake(() => {
      box(13.4, 62.4, 46.4, 2.4, M("wood", T.rock, 0.12), 0.4, 0.8);
      box(10.6, 64.4, 52, 2.6, M("wood", T.rock, -0.02), 0.4, 0.8);
      for (let x = 18; x < 60; x += 8) { hair([[x, 62.8], [x, 64.2]], R.wood[2]); hair([[x + 3, 64.8], [x + 3, 66.6]], R.wood[2]); }
    }));
  }, 0);
  const columns = bake(() => {
    for (const x of [17, 23, 46, 52]) {
      paste(bake(() => {
        const col = M("wood", (u, v, x2, y) => T.rock(u, v, x2, y) * 0.5, 0.06);
        cylv(x, 36, 4.4, 26, (nx, ny, nz, u, v, px, py) => pick(R.wood, lt(nx, 0, nz) + 0.06 + (Math.abs(((u - x) % 1.5) - 0.3) < 0.28 ? -0.18 : 0) + T.rock(u, v, px, py) * 0.4, px, py));
        box(x - 1, 33.8, 6.4, 1.6, col, 0.4, 0.6);
        cylv(x - 0.5, 35, 5.4, 1.8, col);
        cylv(x - 0.5, 60, 5.4, 1.6, col);
        box(x - 1, 61.2, 6.4, 1.6, col, 0.4, 0.6);
      }));
    }
  }, 0);
  // 入口の灯（揺れ3段階）
  const fire = [0, 1, 2].map(fl => bake(() => {
    const inside = (u, v) => (v >= 46 && u >= 27.4 && u <= 45.6 && v <= 62.4) || Math.hypot(u - 36.5, v - 46) <= 9.1;
    scan(27, 36, 46, 62.4, (u, v, x, y) => {
      if (!inside(u, v)) return 0;
      const g = Math.hypot((u - 36.5) / (9 + fl * 0.8), (v - 61) / (15 + fl * 1.6));
      return pick(R.red, 0.0 + Math.max(0, 1 - g) * 0.72, x, y) && (g < 0.36 ? pick(R.gold, 0.62 - g * 0.5, x, y) : g < 0.62 ? pick(R.gold, 0.5 - g * 0.55, x, y) : g < 1 ? pick(R.wood, 0.55 - (g - 0.62) * 1.2, x, y) : C("161020"));
    });
    // 奥の列柱の影
    for (const x of [30, 41.6]) box(x, 45, 1.6, 17.4, C("2c1410"), 0.4, 0.2);
    poly([[32.6, 62.4], [34, 57], [33.6, 54], [36, 56], [36.8 - fl * 0.5, 50 - fl], [38.6, 55], [40, 53.4 + fl], [39.6, 58], [40.6, 62.4]], (nx, ny, nz, u, v, x, y) => pick(R.gold, 0.45 + (v - 50) * 0.028, x, y), 1);
    poly([[34.4, 62.4], [35, 59], [36.6 + fl * 0.4, 54 - fl], [38, 59], [38.6, 62.4]], (nx, ny, nz, u, v, x, y) => pick(R.gold, 0.8 + (v - 55) * 0.025, x, y), 0.8);
    box(31.6, 61.4, 10, 1.6, M("wood", T.grain, -0.3), 0.6, 0.6);
    // 丸窓の灯
    ell(36.5, 25.5, 3, 3, (nx, ny, nz, u, v, x, y) => pick(R.gold, 0.62 + fl * 0.14 - Math.hypot(nx, ny) * 0.24, x, y));
    line([[36.5, 22.6], [36.5, 28.4]], 0.45, M("wood", null, -0.14));
    line([[33.6, 25.5], [39.4, 25.5]], 0.45, M("wood", null, -0.14));
  }, 0));
  const piles = bake(() => {
    for (const [x, y] of [[10, 34], [63, 40]]) {
      line([[x - 2.4, y], [x + 2.4, y]], 0.8, M("wood", null, -0.34));
    }
    for (const [x, y] of [[10, 64.6], [63, 64.6]]) paste(bake(() => ell(x, y, 3.6, 2.1, M("cream", T.speck, -0.12))));
  }, 0);

  function scene(f) {
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 2) % 8];
    blit(temple);
    blit(fire[fl]);
    blit(columns);
    blit(piles);
    // こぼれる砂
    for (const [sx, sy, len, off] of [[10, 34, 28, 0], [63, 40, 22, 20]]) {
      for (let k = 0; k < 16; k++) {
        const s = (f + off + k * 1.5) % 48;
        if (s < 24) {
          const y = sy + 0.8 + (s / 24) * (s / 24 * 0.5 + 0.5) * len, x = sx + ((k * 7) % 5 - 2) * 0.45;
          grain(x, y, R.cream[k % 3 + 9], 2, 3);
          grain(x, y - 1.6, R.wood[10], 1, 2);
        }
      }
      if ((f + off) % 48 < 26) spark(sx + 2.4, sy + len, 2, R.cream[11]);
    }
    spark(36.5, 40 - fl, 2 + (fl > 1 ? 1 : 0));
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
return cave_temple_hi;
},
function(){
const rear_cart_rickshaw_hi = (() => {
  // リヤカー　12fps・48コマ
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

  const wheelBack = (x, y, r, near) => bake(() => {
    ring(x, y, r, r, 3.4 / r, M("dark", (u, v) => (Math.sin(Math.atan2(v - y, u - x) * 30) > 0.6 ? -0.12 : 0.02), 0.06));
    ring(x, y, r - 3, r - 3, 1.5 / (r - 3), M("steel", T.brush, near ? 0.04 : -0.22));
  });
  const wheelFar = wheelBack(34, 49, 11.6, false), wheelNear = wheelBack(24, 51, 14, true);
  const hubs = [[34, 49, false], [24, 51, true]].map(([x, y, near]) => bake(() => {
    ell(x, y, 3.4, 3.4, M("steel", T.brush, near ? 0.04 : -0.18));
    ell(x, y, 1.3, 1.3, M("dark", null, 0.1));
    for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5) * 2.3, y + Math.sin(k * TAU / 5) * 2.3, R.steel[3]);
  }));
  function spokes(x, y, r, near, a) {
    const m = M("steel", null, near ? 0.06 : -0.24);
    for (let k = 0; k < 8; k++) {
      const q = a + k * TAU / 8;
      cap(x, y, x + Math.cos(q) * (r - 3.6), y + Math.sin(q) * (r - 3.6), 0.75, 0.55, m);
    }
  }
  const leafTex = (u, v) => Math.sin((u + v * 0.6) * 3.4) * 0.07 + (vn(u * 0.7, v * 0.7) - 0.5) * 0.14;
  const daikons = [[17, 23, 0.12], [22, 31, 0.02]].map(([x, y, a]) => bake(() => {
    const ex = x + Math.cos(a) * 17, ey = y + Math.sin(a) * 17;
    for (const [ox, oy] of [[-7, -5], [-8, 0], [-4, -8]]) {
      paste(bake(() => {
        cap(x, y, x + ox, y + oy, 1.2, 2.9, M("green", leafTex, ox === -8 ? -0.1 : 0.02));
        for (let j = 0.45; j < 1; j += 0.25) ell(x + ox * j + 1, y + oy * j - 1, 1.6, 1.4, M("green", leafTex, 0.1));
        hair([[x, y], [x + ox, y + oy]], R.green[11]);
      }));
    }
    paste(bake(() => {
      cap(x, y, ex, ey, 4.3, 1.8, M("cream", (u, v) => (Math.sin(u * 2.7 + vn(u, v * 0.3) * 4) > 0.9 ? -0.14 : 0) + T.soft(u, v), 0.1));
      cap(ex, ey, ex + 4, ey + 1.4, 1, 0.3, M("cream", null, -0.06));
      ell(x, y, 3, 3.6, M("green", T.soft, 0.18));
      for (const k of [7, 11, 14]) hair([[x + k, y + 1.4], [x + k + 0.4, y + 3 - k * 0.1]], R.cream[3]);
    }));
  }, 0));
  const cabbage = bake(() => {
    ell(42, 27, 9.2, 8.2, M("green", leafTex, 0.1));
    ell(42.6, 26, 6, 5.6, M("green", leafTex, 0.24));
    for (const c of [[[36, 24], [39, 29], [42, 33]], [[48, 23], [45, 28], [42, 30]], [[37, 21], [41, 23], [42, 30], [42, 34]], [[45, 21], [43, 25]], [[35, 29], [39, 31]]]) hair(c, R.green[12]);
    ring(42, 27, 7.6, 7, 0.14, (nx, ny, nz, u, v, x, y) => (u + v > 70 ? R.green[3] : u < 40 ? R.green[11] : 0));
  });
  const tomatoes = bake(() => {
    for (const [x, y, rx] of [[33, 34, 4.2], [28.6, 36.4, 3.7]]) {
      paste(bake(() => {
        ell(x, y, rx, rx * 0.9, M("red", T.soft, 0.02));
        dot(x - rx * 0.4, y - rx * 0.4, WHITE, 3, 2);
        for (let k = 0; k < 5; k++) cap(x, y - rx * 0.75, x + Math.cos(k * TAU / 5) * 2.2, y - rx * 0.75 + Math.sin(k * TAU / 5) * 1.3, 0.8, 0.2, M("green", null, 0));
        cap(x, y - rx * 0.8, x + 1, y - rx - 1.6, 0.5, 0.4, M("green", null, -0.1));
      }));
    }
  }, 0);
  const bed = bake(() => {
    poly([[8, 36], [51, 36], [49, 49], [10, 49]], M("green", T.grain, -0.08), 1.6);
    for (let x = 17; x < 45; x += 10) { box(x, 39, 1.1, 10, C("12463a"), 0.2, 0.2); box(x + 1.1, 39, 0.7, 10, R.green[8], 0.1, 0.1); }
    for (const y of [42.4, 45.8]) hair([[10, y], [49.4, y]], R.green[3]);
    paste(bake(() => box(6.8, 35.4, 46.4, 3.4, M("green", T.grain, 0.12), 0.8, 1)));
    for (const x of [8.8, 47]) paste(bake(() => {
      box(x, 36, 2.6, 12.6, M("steel", T.brush, -0.2), 0.4, 0.7);
      for (const y of [37.4, 42, 46.6]) dot(x + 1.3, y, R.steel[12], 2);
    }));
  });
  const frameBar = bake(() => {
    const m = M("steel", T.brush, -0.02);
    line([[48, 39], [58, 40.2], [64, 40]], 1.1, M("steel", null, -0.26));
    line([[48, 46], [55, 45], [66, 40]], 1.6, m);
    paste(bake(() => {
      ell(65, 40, 3.1, 3.1, M("dark", T.leather, 0.08));
      dot(64, 39, R.steel[8], 2);
    }));
    paste(bake(() => {
      cap(50, 47, 52, 63, 1.3, 1.3, M("steel", T.brush, -0.14));
      box(48.6, 62.4, 8, 2.6, M("dark", null, 0.14), 0.6, 0.8);
      ell(50.2, 47.4, 1.9, 1.9, m);
      dot(50.2, 47.4, R.dark[2], 2);
    }));
  }, 0);

  function scene(f) {
    const ph = f / N * TAU, a = ph / 4 * 3;
    const hop = k => -Math.round(Math.abs(Math.sin(ph * 4 + k * 1.3)) * 2.2 * Z);
    blit(wheelFar);
    part(() => spokes(34, 49, 11.6, false, a));
    blit(hubs[0]);
    blit(daikons[0], 0, hop(0));
    blit(cabbage, 0, hop(2));
    blit(daikons[1], 0, hop(1));
    blit(tomatoes, 0, hop(3));
    blit(bed);
    blit(frameBar);
    blit(wheelNear);
    part(() => spokes(24, 51, 14, true, a));
    blit(hubs[1]);
    spark(24 + Math.cos(a) * 12.4, 51 + Math.sin(a) * 12.4, 2, R.steel[10]);
    // 路面の揺れ
    for (let k = 0; k < 3; k++) {
      const s = (f * 2 + k * 8) % 24;
      if (s < 12) { grain(11 - s * 0.5, 64 - k * 1.4, R.steel[5], 3, 2); grain(9.6 - s * 0.5, 63.2 - k * 1.4, R.steel[9], 2); }
    }
    if ((f + 6) % 24 < 8) spark(46, 21, 3, R.green[12]);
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
return rear_cart_rickshaw_hi;
},
function(){
const ice_cream_van_hi = (() => {
  // アイス移動販売車　12fps・48コマ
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

  const cone = bake(() => {
    poly([[23.6, 24], [38.4, 24], [33.4, 36], [28.6, 36]], (nx, ny, nz, u, v, x, y) => {
      const a = ((u + v) % 3.4 + 3.4) % 3.4, b = ((u - v) % 3.4 + 3.4) % 3.4;
      let k = 0.58 - (u - 31) * 0.03;
      if (a < 0.6 || b < 0.6) k -= 0.2; else if (a < 1.4) k += 0.12;
      return pick(R.gold, k, x, y);
    }, 1);
    box(23, 23, 16, 2.6, M("gold", T.speck, 0.04), 1, 0.9);
  });
  const creamMat = M("cream", (u, v) => T.soft(u, v), 0.1);
  const swirl = (y, rx, ry) => bake(() => {
    ell(31, y, rx, ry, creamMat);
    hair([[31 - rx * 0.86, y - 0.4], [31 - rx * 0.3, y + ry * 0.45], [31 + rx * 0.4, y + ry * 0.25], [31 + rx * 0.85, y - ry * 0.3]], R.cream[4]);
    hair([[31 - rx * 0.6, y - ry * 0.45], [31 - rx * 0.1, y - ry * 0.7]], WHITE);
  });
  const tiers = [swirl(22, 10, 4.6), swirl(17.2, 8.2, 4.1), swirl(12.7, 6.2, 3.6)];
  const tip = bake(() => {
    poly([[27.6, 10.6], [30.4, 7.6], [33.6, 4.2], [33.4, 7.6], [35.4, 10.6], [31.4, 11.6]], creamMat, 2);
  });
  const sprinkles = [bake(() => { dot(24.4, 21.4, R.red[8], 4, 2); dot(34.4, 23.4, R.blue[8], 2, 4); }, 0),
    bake(() => { dot(27.4, 17, R.green[9], 4, 2); dot(36, 16.4, R.pink[8], 3, 3); }, 0),
    bake(() => { dot(30, 12.4, R.red[8], 2, 4); dot(33.6, 13.6, R.blue[9], 3, 2); }, 0)];
  const body = bake(() => {
    poly([[7, 37], [10, 32], [16, 30], [48, 30], [55, 33], [59, 41], [65, 45], [66.4, 52], [66, 58], [6, 58], [5.8, 46]], (nx, ny, nz, u, v, x, y) => {
      const lit = lt(nx, ny, nz), gloss = (u - v * 0.7 > -6 && u - v * 0.7 < -3) ? 0.1 : 0;
      if (v < 46.5) return pick(R.cream, lit * 0.5 + 0.34 + gloss - (v > 44 ? 0.08 : 0), x, y);
      return pick(R.pink, lit * 0.62 + 0.14 + gloss - (v - 47) * 0.022, x, y);
    }, 3.2);
    // 波形の飾り
    for (let x = 9; x < 65; x += 5.6) ell(x, 46.6, 2.9, 2.5, (nx, ny, nz, u, v, px, py) => (v < 46.4 ? 0 : pick(R.cream, 0.7 - ny * 0.2 - nx * 0.1, px, py)));
    hair([[10, 33.4], [16, 31.4], [47, 31.4], [54, 34]], R.pink[11]);
    hair([[44.6, 34], [44.6, 57]], R.pink[2]);
    box(46.4, 47, 3.4, 1.2, M("steel", null, 0.1), 0.5, 0.5);
    // 運転席
    paste(bake(() => {
      poly([[47, 34], [52.4, 34], [57.6, 43.4], [47, 43.4]], (nx, ny, nz, u, v, x, y) => {
        const s = u + v * 0.9;
        return pick(R.blue, 0.78 - (v - 34) * 0.032 + (s > 86 && s < 89 || s > 90 && s < 91 ? 0.22 : 0), x, y);
      }, 0.8);
    }));
    // 販売口と品物
    paste(bake(() => {
      box(14.6, 35.4, 26, 10.8, M("steel", null, 0.12), 1.2, 1);
      box(16, 36.8, 23.2, 8.6, (nx, ny, nz, u, v, x, y) => pick(R.dark, 0.2 + (v - 37) * 0.05 + T.soft(u, v), x, y), 0.6, 0.2);
      for (const [px, r, col] of [[21, 2.8, "cream"], [28.6, 2.8, "pink"], [35.6, 2.6, "teal"]]) {
        poly([[px - 1.8, 43], [px + 1.8, 43], [px, 46]], M("gold", T.speck, -0.06), 0.6);
        ell(px, 42.2, r, r * 0.86, M(col, T.speck, 0.08));
        dot(px - 1, 41, WHITE, 2);
      }
      box(14, 45.6, 27.4, 2.2, M("wood", T.grain, 0.16), 0.6, 0.6);
    }));
    // 日よけ
    paste(bake(() => {
      for (let k = 0; k < 7; k++) {
        const x = 12.8 + k * 4, col = k % 2 ? "cream" : "red", b = k % 2 ? 0.12 : 0.02;
        box(x, 32.8, 4, 4.6, M(col, T.weave, b), 0.2, 0.7);
        ell(x + 2, 37.2, 2, 2.1, (nx, ny, nz, u, v, px, py) => (v < 37.1 ? 0 : pick(R[col], lt(nx, ny, nz) * 0.6 + 0.16 + b, px, py)));
      }
      box(12.4, 32, 28.8, 1.6, M("steel", null, 0.06), 0.6, 0.6);
    }));
    // ライトとバンパー
    paste(bake(() => { ell(62.4, 49.4, 2.8, 2.8, M("gold", null, 0.18)); dot(61.6, 48.6, WHITE, 2); }));
    box(6.6, 48.6, 2.6, 4.2, M("red", null, 0.02), 0.8, 0.8);
    paste(bake(() => {
      box(4.8, 55.4, 6, 3.2, M("steel", T.brush, 0), 1.2, 1.1);
      box(60.6, 55.4, 7, 3.2, M("steel", T.brush, 0), 1.2, 1.1);
    }));
  });
  const wheels = bake(() => {
    for (const x of [18, 52]) {
      paste(bake(() => {
        ell(x, 58, 7.7, 7.7, M("dark", (u, v) => (Math.sin(Math.atan2(v - 58, u - x) * 22) > 0.5 && Math.hypot(u - x, v - 58) > 6.2 ? -0.14 : 0), 0.02));
        ell(x, 58, 4.2, 4.2, M("steel", T.brush, 0.02));
      }));
    }
  }, 0);

  function scene(f) {
    const ph = f / N * TAU;
    const bob = -Math.round(Math.abs(Math.sin(ph * 3)) * 1.5 * Z), sw = Math.sin(ph * 2) * 2.4 * Z;
    blit(cone, 0, bob);
    [0.25, 0.55, 0.8].forEach((k, i) => { blit(tiers[i], sw * k, bob); blit(sprinkles[i], sw * k, bob); });
    blit(tip, sw * 0.95, bob);
    blit(body, 0, bob);
    blit(wheels);
    const a = ph * 3;
    for (const x of [18, 52]) {
      part(() => {
        for (let k = 0; k < 3; k++) ell(x + Math.cos(a + k * TAU / 3) * 2.4, 58 + Math.sin(a + k * TAU / 3) * 2.4, 0.8, 0.8, M("dark", null, 0.04));
        ell(x, 58, 1.2, 1.2, M("steel", null, 0.14));
      });
      grain(x + Math.cos(a) * 6, 58 + Math.sin(a) * 6, R.steel[5], 2);
    }
    if (f % 24 < 8) spark(58, 17, f % 24 < 4 ? 5 : 7);
    if ((f + 12) % 24 < 8) spark(11, 20, 5, R.pink[9]);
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
return ice_cream_van_hi;
},
function(){
const threshing_comb_hi = (() => {
  // 千歯こき　12fps・48コマ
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

  const wood = M("wood", T.grain, 0.02), woodD = M("wood", T.grain, -0.18);
  const backLegs = bake(() => {
    cap(22, 46, 17, 63, 2.5, 2.5, woodD);
    cap(52, 46, 58, 63, 2.5, 2.5, woodD);
  });
  const sheaf = bake(() => {
    const bx = 38, by = 24;
    const straw = M("gold", (u, v) => (vn(u * 0.5 + v * 1.7, u * 0.2) - 0.5) * 0.2, -0.02);
    const ears = [[-25, 0], [-24, 6], [-23, 12], [-19, 17], [-13, 20]];
    ears.forEach(([ox, oy], i) => {
      cap(bx, by, bx + ox * 0.5, by + oy * 0.3 - 1, 0.8, 0.7, M("gold", null, -0.18 + (i % 2) * 0.1));
      cap(bx + ox * 0.5, by + oy * 0.3 - 1, bx + ox, by + oy, 0.7, 0.6, M("gold", null, -0.14 + (i % 2) * 0.1));
    });
    for (const [ox, oy] of ears) {
      paste(bake(() => {
        const len = Math.hypot(ox, oy), tx = ox / len, ty = oy / len;
        for (let j = 0; j < 6; j++) {
          const k = 1 - j * 0.07, side = j % 2 ? 1 : -1;
          const px = bx + ox * k - ty * side * 1.3, py = by + oy * k + tx * side * 1.3;
          paste(bake(() => ell(px, py, 2.3, 1.35, M("gold", T.soft, 0.08), Math.atan2(ty, tx) + side * 0.5)));
          hair([[px, py], [px + tx * 4.2 - ty * side * 1.2, py + ty * 4.2 + tx * side * 1.2]], R.gold[10]);
        }
      }));
    }
    paste(bake(() => {
      for (let k = -2; k <= 2; k++) paste(bake(() => cap(bx - 2, by + k * 1.3, bx + 22, by - 15 + k * 2.6, 1.35, 1.35, straw)));
      cap(bx + 3.6, by - 7.4, bx + 9.2, by + 1.4, 1.9, 1.9, M("wood", (u, v) => Math.sin((u - v) * 5) * 0.12, -0.04));
    }));
  }, 0);
  const teeth = bake(() => {
    for (let k = 0; k < 9; k++) {
      const x = 19 + k * 4;
      paste(bake(() => {
        poly([[x - 1.2, 45], [x - 1.2, 30], [x + 0.4, 24.6], [x + 2, 30], [x + 2, 45]], (nx, ny, nz, u, v, px, py) => {
          const q = u - x;
          let c = q < -0.4 ? 0.82 : q < 0.6 ? 0.56 : 0.28;
          c += T.brush(u, v, px, py) - (v - 30) * 0.004 + (Math.abs(v - 33 - k % 3) < 0.6 && q < 0.6 ? 0.16 : 0);
          return pick(R.steel, c, px, py);
        }, 0.4);
      }));
    }
  }, 0);
  const stand = bake(() => {
    paste(bake(() => {
      box(13.6, 42, 46, 7.4, wood, 0.8, 1.4);
      box(13.6, 42, 46, 2, M("wood", T.grain, 0.16), 0.4, 0.7);
      hair([[17, 46.4], [24, 46], [31, 46.6]], R.wood[2]);
      hair([[37, 45.4], [44, 45.8], [52, 45.2]], R.wood[2]);
      for (const x of [17, 55.4]) { ell(x, 45.6, 1.2, 1.2, M("steel", null, -0.1)); dot(x - 0.4, 45.2, R.steel[12]); }
    }));
    paste(bake(() => cap(24, 49, 15, 65, 2.7, 2.7, wood)));
    paste(bake(() => cap(49, 49, 59, 65, 2.7, 2.7, wood)));
    paste(bake(() => box(18.4, 55.4, 37, 3.6, M("wood", T.grain, 0.08), 0.8, 1.1)));
    for (const x of [20.6, 53.4]) { dot(x, 57.2, R.wood[1], 3); dot(x - 0.3, 56.8, R.wood[10]); }
  }, 0);
  const pile = bake(() => {
    poly([[23.6, 66.4], [27, 63.6], [31, 61.6], [36, 59.8], [41, 62.4], [45, 63.6], [49.6, 66.4]], (nx, ny, nz, u, v, x, y) => {
      const gx = Math.floor((u + (Math.floor(v / 1.2) & 1) * 0.9) / 1.8), gy = Math.floor(v / 1.2);
      return pick(R.gold, lt(nx, ny, nz) - 0.16 + (h2(gx, gy) - 0.5) * 0.5, x, y);
    }, 2);
  });

  function scene(f) {
    const ph = f / N * TAU;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const dx = (pull * 9 - 3) * Z, dy = (pull * 5 - 2) * Z;
    blit(backLegs);
    blit(sheaf, dx, dy);
    blit(teeth);
    blit(stand);
    blit(pile);
    for (const [x, y] of [[33, 63], [39, 64], [36, 62], [29, 65], [44, 65]]) grain(x, y, R.gold[12], 2, 1);
    // ぱらぱら落ちる粒
    for (let k = 0; k < 11; k++) {
      const s = (f + k * 3 + (k > 7 ? 1 : 0)) % 24;
      if (s < 18) {
        const x = 20 + (k * 11) % 23 - s * 0.2, y = 48 + s * 0.8 + s * s * 0.012;
        part(() => ell(x, y, 0.95, 1.35, M("gold", null, 0.14), (k + s * 0.4) % 3));
      }
    }
    if (pull > 0.85) spark(27, 26, 5, R.blue[11]);
    if (f % 24 < 6) spark(17 + dx / Z, 30 + dy / Z, 3, R.gold[11]);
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
return threshing_comb_hi;
},
function(){
const egg_slicer_hi = (() => {
  // ゆで卵スライサー　12fps・48コマ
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

  const base = bake(() => {
    const plastic = M("white", T.soft, -0.04);
    ell(36, 56, 30.4, 9.6, M("white", null, -0.24));
    cylv(5.6, 50, 60.8, 6.2, M("white", null, -0.12));
    ell(36, 50, 30.4, 9.6, (nx, ny, nz, u, v, x, y) => pick(R.white, 0.72 - nx * 0.08 - ny * 0.06 + (nx * nx + ny * ny > 0.9 ? (ny < 0 ? -0.1 : 0.2) : 0) + T.soft(u, v), x, y));
    ell(36, 50, 23.4, 6.3, (nx, ny, nz, u, v, x, y) => pick(R.white, 0.42 + ny * 0.24 + (ny > 0.8 ? 0.2 : 0), x, y));
    for (let x = 20; x <= 52; x += 5.3) {
      const h = 5.6 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 23) * ((x - 36) / 23)));
      line([[x, 50 - h + 0.6], [x, 50 + h - 0.6]], 0.55, C("646c8c"));
      hair([[x + 0.8, 50 - h + 1], [x + 0.8, 50 + h - 1]], R.white[12]);
    }
    hair([[9, 53.4], [18, 58], [30, 60.4], [44, 60.2]], R.white[11]);
    paste(bake(() => {
      cylv(5, 41, 6.4, 10.4, M("steel", T.brush, 0.02));
      ell(8.2, 41, 3.2, 1.5, M("steel", null, 0.16));
      ell(8.2, 46, 1.4, 1.4, M("steel", null, -0.22));
      dot(8.2, 46, R.steel[1], 2);
    }));
  });
  const eggWhite = M("cream", (u, v) => (vn(u * 0.5, v * 0.5) - 0.5) * 0.05, 0.14);
  const whole = bake(() => {
    ell(36, 42, 17.2, 12.2, eggWhite);
    ell(31, 36.6, 4.4, 2.2, (nx, ny, nz, u, v, x, y) => pick(R.cream, 1.05 - (nx * nx + ny * ny) * 0.14, x, y), -0.3);
  });
  function frame(lift) {
    const rise = lift * 25;
    const a0 = [9, 45], a1 = [62, 45 - rise], b0 = [13, 36], b1 = [66, 36 - rise];
    const lerp = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    part(() => {
      for (let k = 1; k <= 7; k++) {
        const u = 0.14 + k * 0.105, p = lerp(a0, a1, u), q = lerp(b0, b1, u);
        cap(p[0], p[1], q[0], q[1], 0.42, 0.42, R.steel[k % 2 ? 6 : 4]);
        hair([p, q], R.steel[k % 2 ? 10 : 8]);
      }
    });
    part(() => {
      cap(b0[0], b0[1], b1[0], b1[1], 1.3, 1.3, M("steel", null, -0.1));
      cap(b1[0], b1[1], a1[0], a1[1], 1.6, 1.6, M("steel", null, 0.04));
      cap(a0[0], a0[1], a1[0], a1[1], 1.75, 1.75, M("steel", null, 0.06));
      cap(a0[0], a0[1], b0[0], b0[1], 1.45, 1.45, M("steel", null, -0.06));
      hair([[a0[0], a0[1] - 1], [a1[0], a1[1] - 1]], R.steel[12]);
      ell(a1[0], a1[1], 2.7, 2.7, M("steel", null, 0.06));
      ell(a1[0], a1[1], 1, 1, R.steel[3]);
    });
    return [a0, a1];
  }

  function scene(f) {
    let lift, open;
    const ease = k => k * k * (3 - 2 * k);
    if (f < 10) { lift = 1 - ease(f / 10); open = 0; }
    else if (f < 16) { lift = 0; open = 0; }
    else if (f < 28) { lift = open = ease((f - 16) / 12); }
    else if (f < 36) { lift = open = 1; }
    else { lift = 1; open = 1 - ease((f - 36) / 11); }
    blit(base);
    if (open < 0.08) {
      blit(whole);
      if (f >= 10 && f < 18) {
        for (let x = 24; x <= 48; x += 6) {
          const h = 12 * Math.sqrt(1 - ((x - 36) / 17) * ((x - 36) / 17));
          hair([[x, 42 - h + 1], [x - 0.9, 42], [x - 1, 42 + h - 1]], R.cream[5]);
          hair([[x + 0.6, 42 - h + 1], [x - 0.3, 42], [x - 0.4, 42 + h - 1]], WHITE);
        }
      }
    } else {
      for (let k = 4; k >= 0; k--) {
        const x = 36 + (k - 2) * (5 + open * 6.2);
        const tall = k === 0 || k === 4 ? 8 : k === 2 ? 12 : 11;
        const y = 43 + open * 2 + (12 - tall) * 0.4, lean = open * (k - 2) * 1.2;
        part(() => {
          ell(x + lean, y, 3.6 + open * 2.4, tall, M("cream", null, 0));
          ell(x + lean + 0.5, y, 3 + open * 1.9, tall - 1.6, (nx, ny, nz, u, v, px, py) => pick(R.cream, 0.82 - ny * 0.1 - nx * 0.06, px, py));
          if (k > 0 && k < 4) {
            ell(x + lean + 0.5, y + 0.5, 1.6 + open * 1.5, 6.2, (nx, ny, nz, u, v, px, py) => pick(R.gold, 0.56 - nx * 0.16 - ny * 0.14 + (nx * nx + ny * ny > 0.74 ? 0.14 : 0) + T.speck(u, v, px, py), px, py));
            ell(x + lean + 0.8, y + 1, 0.8 + open * 0.8, 3.2, (nx, ny, nz, u, v, px, py) => pick(R.gold, 0.34 - ny * 0.08 + T.speck(u, v, px, py), px, py));
            dot(x + lean, y - 3, R.gold[12], 2, 2);
          }
        });
      }
    }
    const [a0, a1] = frame(lift);
    const s = (f * 2) % 24, k = 0.3 + s / 48;
    if (f < 8 || (f > 27 && f < 36)) spark(a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k - 1, 5, R.blue[11]);
    if (f >= 10 && f < 16) { spark(20, 25, 4); spark(52, 24, f < 13 ? 6 : 4); }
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
return egg_slicer_hi;
},
function(){
const cobbler_shoe_last_hi = (() => {
  // 靴の木型と金槌　12fps・48コマ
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

  const iron = M("dark", T.rock, 0.16), ironL = M("dark", T.rock, 0.3);
  const anvil = bake(() => {
    cylv(26, 46, 9, 14, M("dark", T.rock, 0.14));
    ell(30, 46, 9.2, 3.6, ironL);
    paste(bake(() => {
      poly([[12, 66], [16, 60], [27, 57], [34, 57], [46, 60], [50, 66], [43, 66], [38, 62], [24, 62], [19, 66]], iron, 2.2);
      hair([[17, 60.2], [27, 58], [34, 58], [45, 60.4]], R.dark[11]);
      for (const x of [15.6, 46.4]) { ell(x, 63.6, 1, 1, ironL); dot(x - 0.3, 63.2, R.steel[9]); }
    }));
    paste(bake(() => {
      box(26.4, 54.6, 8.4, 2.6, ironL, 0.8, 0.9);
      line([[28, 49], [28, 54]], 0.5, C("8a7e9c"));
    }));
  }, 0);
  const shoe = bake(() => {
    // 木型の首
    paste(bake(() => {
      poly([[35, 42], [48, 41], [47, 54], [37, 54]], (nx, ny, nz, u, v, x, y) => {
        const n = (u - 35) / 13 * 2 - 1;
        return pick(R.wood, lt(n * 0.8, 0, 0.7) + 0.06 + T.vgrain(u, v), x, y);
      }, 1);
      ell(41.6, 50.6, 1.5, 1.5, M("dark", null, -0.06));
    }));
    // 甲革（逆さ向き）
    paste(bake(() => {
      const upper = M("wood", T.leather, -0.02);
      poly([[7, 32], [55, 32], [55, 40], [51, 46], [39, 47.4], [31, 42], [20, 45], [11, 44], [7, 39]], upper, 3.4);
      ell(14, 39, 6.4, 4.8, M("wood", T.leather, 0.1));
      for (const c of [[[20, 35], [22, 39], [23, 43.4]], [[43, 35], [42.4, 40], [42, 46.4]], [[46, 36], [49, 40], [50, 44]]]) {
        hair(c, R.wood[1]);
        hair(c.map(q => [q[0] + 0.6, q[1]]), R.wood[9]);
      }
      for (let x = 25; x <= 39; x += 4) {
        line([[x, 37], [x + 3, 42]], 0.45, M("cream", null, 0.08));
        ell(x, 39.6, 1, 1, M("gold", null, 0));
        dot(x, 39.6, R.gold[2], 2);
      }
      for (let x = 9; x < 54; x += 2.2) hair([[x, 33.8], [x + 1.1, 33.8]], R.wood[11]);
    }));
    // 靴底とかかと
    paste(bake(() => {
      const sole = M("wood", T.leather, 0.24);
      poly([[5, 31], [8, 27], [16, 26], [27, 29], [40, 28], [58, 28], [57, 33], [40, 33], [27, 34], [10, 34]], sole, 1.6);
      hair([[7, 32], [12, 33], [27, 33], [40, 31.8], [56.4, 31.8]], R.wood[3]);
      paste(bake(() => {
        box(43, 23.6, 15.2, 5.2, M("wood", T.leather, -0.1), 0.8, 1);
        hair([[43.6, 25.4], [57.6, 25.4]], R.wood[9]);
        hair([[43.6, 27], [57.6, 27]], R.wood[2]);
        for (let x = 45; x < 57; x += 3) { ell(x, 24.6, 0.9, 0.7, M("steel", null, 0.06)); }
      }));
      for (const [x, y] of [[9, 31], [14, 29], [20, 30], [26, 31], [32, 31], [38, 30]]) {
        ell(x, y, 1, 0.9, M("steel", null, 0));
        dot(x - 0.3, y - 0.3, WHITE);
      }
    }));
  }, 0);
  // 金槌（打ち下ろした向きで作り、回して使う）
  const hammer = bake(() => {
    const px = 61, py = 18;
    paste(bake(() => {
      cap(px + 2, py, 40, 18, 2.5, 1.9, M("wood", T.grain, 0.08));
      line([[px + 1, py - 1.1], [41, 17]], 0.35, R.wood[12]);
      for (let x = 54; x < 62; x += 2) hair([[x, 16], [x + 1.2, 20.2]], R.wood[3]);
    }));
    paste(bake(() => {
      poly([[36, 9], [44, 9], [44, 16], [43, 22], [37, 22], [36, 16]], (nx, ny, nz, u, v, x, y) => {
        const n = (u - 40) / 4.4;
        return pick(R.steel, lt(n * 0.8, ny * 0.5, 0.7) - 0.1 + T.brush(u, v, x, y), x, y);
      }, 1.2);
      box(36.4, 21.2, 7.2, 2, M("steel", null, -0.14), 0.4, 0.7);
      box(36.4, 8.4, 7.2, 1.8, M("steel", null, 0.12), 0.4, 0.7);
      ell(40, 16.4, 1.1, 1.1, R.dark[5]);
    }));
  }, 0);

  function scene(f) {
    const c = f % 16;
    const ang = c < 8 ? -0.95 * Math.sin(c / 8 * PI * 0.5) : c < 11 ? -0.95 : -0.95 * (1 - (c - 10) / 6);
    const hit = c === 0 || c === 1;
    const jolt = hit ? Math.round(Z) : 0;
    blit(anvil, 0, jolt);
    blit(shoe, 0, jolt);
    spin(hammer, ang, 61, 18);
    if (hit) {
      spark(33, 22, c === 0 ? 7 : 5);
      spark(48, 21, 4);
      for (const [x, y] of [[30, 17], [31, 18], [49, 16], [48, 17], [28, 21], [52, 20]]) grain(x + (c ? (x < 40 ? -1 : 1) : 0), y - c, R.gold[8], 3, 2);
    }
    const k = Math.floor(f / 16);
    if (c > 3 && c < 11) spark([14, 32, 50][k], [29, 31, 26][k], c > 5 && c < 9 ? 6 : 4, R.blue[11]);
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
return cobbler_shoe_last_hi;
},
function(){
const glowing_moss_hi = (() => {
  // ヒカリゴケ　12fps・48コマ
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

  // 岩肌（面の割れ目つき）
  const rockPx = (r, bias, scale) => (nx, ny, nz, u, v, x, y) => {
    const gx = u / scale + vn(u * 0.14, v * 0.14) * 1.5, gy = v / scale + vn(u * 0.12 + 7, v * 0.12) * 1.5;
    const ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    let k = lt(nx, ny, nz) * 0.7 + bias + (h2(ix, iy) - 0.5) * 0.22 + T.rock(u, v, x, y) * 0.7;
    if (fy < 0.13 || fx < 0.11) k -= 0.13; else if (fy < 0.28 || fx < 0.24) k += 0.08;
    return pick(r, k, x, y);
  };
  const deep = ramp("0a0812 161020 0c2430 0e4a56 137a7e 22b0a4");
  const cave = bake(() => {
    paste(bake(() => poly([[5, 64], [6, 40], [10, 24], [18, 13], [29, 7], [43, 6], [55, 13], [63, 25], [66, 43], [66, 64]], rockPx(R.dark, 0.18, 7), 3.4)));
    paste(bake(() => {
      poly([[13, 60], [14, 40], [19, 27], [28, 19], [40, 17], [50, 23], [57, 34], [59, 48], [58, 60]], (nx, ny, nz, u, v, x, y) => {
        const q = Math.hypot((u - 36) / 20, (v - 56) / 22);
        return pick(deep, 0.86 - q * 0.74 + (vn(u * 0.3, v * 0.3) - 0.5) * 0.3, x, y);
      }, 0.1);
    }));
    paste(bake(() => {
      poly([[24, 18], [28, 18], [29, 29], [27, 27], [25.6, 23]], rockPx(R.dark, 0.06, 4), 1.2);
      poly([[42, 17.4], [49, 21], [47, 24], [45, 33], [44, 24]], rockPx(R.dark, 0.06, 4), 1.2);
      poly([[33, 17], [37, 17], [35.4, 23]], rockPx(R.dark, 0.04, 3), 1);
    }));
    paste(bake(() => {
      poly([[5, 65], [7, 55], [18, 51], [28, 55], [40, 49], [52, 54], [62, 51], [66, 57], [66, 66], [5, 66]], rockPx(R.wood, -0.12, 4.4), 2.4);
    }));
  }, 0);
  const clumps = [[14, 53, 8, 4.5], [29, 57, 10, 5], [43, 51, 10, 5.5], [57, 55, 8, 4.5], [20, 62, 9, 3.5], [49, 62, 11, 3.5], [11, 30, 3.5, 6], [60, 38, 3, 6]];
  const beads = [];
  const moss = [0, 1].map(bright => bake(() => {
    clumps.forEach(([x, y, rx, ry], k) => {
      paste(bake(() => {
        const n = Math.round(rx * ry * 1.25);
        ell(x, y, rx, ry, M("green", T.speck, -0.2 + bright * 0.08));
        for (let j = 0; j < n; j++) {
          const a = j * 2.399 + k, d = Math.sqrt((j + 0.5) / n);
          const gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
          const b = -0.06 + bright * 0.14 + (h2(j, k) - 0.5) * 0.24 - (gy - y) / ry * 0.14;
          ell(gx, gy, 1.15, 1.05, M("green", null, b));
          if (!bright && j % 4 === 1) beads.push(gx, gy, (j + k * 3) % 11);
        }
      }));
    });
  }, 0));
  const stones = bake(() => {
    paste(bake(() => ell(36, 63.4, 3.2, 2.1, M("dark", T.rock, 0.22))));
    paste(bake(() => ell(9, 61.4, 2.7, 2.1, M("dark", T.rock, 0.16))));
    paste(bake(() => ell(63, 63, 2, 1.5, M("dark", T.rock, 0.26))));
  }, 0);
  const lv = (ph, k) => Math.sin(ph * (1 + k % 2) + k * 2.399);

  function scene(f) {
    const ph = f / N * TAU;
    blit(cave);
    // 揺れる岩の影
    const sh2 = Math.sin(ph) * 1.4;
    part(() => {
      poly([[13.6, 40], [19, 27.6], [23, 24], [21 + sh2, 32], [18 + sh2 * 1.6, 43]], R.dark[1], 0.1);
      poly([[57, 36], [58.6, 50], [55 - sh2, 46], [52 - sh2 * 1.6, 30]], R.dark[1], 0.1);
    });
    blit(moss[0]);
    // 明るい苔の塊
    clumps.forEach(([x, y, rx, ry], k) => {
      if (lv(ph, k) <= 0.3) return;
      for (let yy = Math.floor(PY(y - ry)); yy <= Math.ceil(PY(y + ry)); yy++) {
        for (let xx = Math.floor(PX(x - rx)); xx <= Math.ceil(PX(x + rx)); xx++) {
          const p = (xx - PX(x)) / (rx * Z), q = (yy - PY(y)) / (ry * Z);
          const c = moss[1].d[yy * S + xx];
          if (p * p + q * q < 1 && c) fb.d[yy * S + xx] = c;
        }
      }
    });
    blit(stones);
    // 粒の明滅
    for (let i = 0; i < beads.length; i += 3) {
      const v = lv(ph, beads[i + 2]);
      if (v > 0.55) { grain(beads[i] - 0.3, beads[i + 1] - 0.8, R.teal[13], 2); grain(beads[i] - 0.3, beads[i + 1] + 0.2, R.teal[10], 2, 1); }
      else if (v > 0.1) grain(beads[i], beads[i + 1] - 0.6, R.green[12], 2, 1);
    }
    // 漂う光の粒
    for (let k = 0; k < 11; k++) {
      const s = (f + k * 13) % 48;
      const x = 18 + (k * 17) % 37 + Math.sin(ph + k) * 2;
      const y = 48 - (k * 7) % 22 - s * 0.18;
      if (s < 28) {
        if (s > 7 && s < 19) spark(x, y, s > 10 && s < 16 ? 5 : 3, R.teal[9]);
        else grain(x, y, R.teal[9], 2);
      }
    }
    for (let k = 0; k < 3; k++) if (lv(ph, k * 5) > 0.7) spark([29, 43, 57][k], [54, 47, 52][k], 5, R.teal[11]);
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
return glowing_moss_hi;
},
function(){
const titan_arum_hi = (() => {
  // ショクダイオオコンニャク　12fps・48コマ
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

  const ground = bake(() => {
    paste(bake(() => {
      ell(36, 63, 21.4, 3.8, M("wood", T.rock, -0.12));
      for (let k = 0; k < 30; k++) dot(18 + (k * 13.7) % 36, 61.4 + (k * 5.3) % 3.4, R.wood[k % 3 ? 3 : 9], 2, 1);
    }));
    paste(bake(() => {
      cylv(31, 49, 11, 15, (nx, ny, nz, u, v, x, y) => pick(R.green, lt(nx, 0, nz) - 0.04 + (Math.sin(u * 4) > 0.8 ? -0.1 : 0) + (vn(u * 0.9, v * 0.9) > 0.68 ? 0.22 : 0), x, y));
    }));
  }, 0);
  // 苞の奥側（開き具合ごと）
  const spathe = k => {
    const open = k * 0.45;
    const back = bake(() => {
      const tips = [[36, 55], [19, 46], [8 - open, 30 + open], [14 - open, 31], [15 - open, 25], [22, 29], [25, 24 - open * 0.5], [30, 29], [36, 25 - open * 0.5], [42, 29], [47, 24 - open * 0.5], [50, 29], [57 + open, 25], [58 + open, 31], [64 + open, 30 + open], [53, 46]];
      poly(tips, (nx, ny, nz, u, v, x, y) => {
        const a = Math.atan2(v - 60, u - 36), wav = Math.sin(a * 24 + Math.sin(v * 0.35) * 0.9);
        const d = Math.hypot(u - 36, (v - 54) * 1.3) / 34;
        return pick(R.red, 0.14 + wav * 0.2 + d * 0.36 - (u - 36) * 0.003 + T.speck(u, v, x, y), x, y);
      }, 1);
      line([[9 - open, 30 + open], [15 - open, 26], [22, 30], [25, 25], [30, 30], [36, 26], [42, 30], [47, 25], [50, 30], [57 + open, 26], [63 + open, 30 + open]], 0.75, M("red", null, 0.12));
      for (const [ex, ey] of [[15, 27], [25, 26], [36, 27], [47, 26], [57, 27]]) {
        hair([[36, 52], [(36 + ex) / 2 + (ex < 36 ? -1 : 1), (52 + ey) / 2], [ex, ey + 1]], R.red[8]);
      }
    });
    const front = bake(() => {
      const pts = [[8 - open, 30 + open], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [64 + open, 30 + open], [61, 41], [52, 53], [43, 57], [29, 57], [20, 53], [11, 41]];
      poly(pts, (nx, ny, nz, u, v, x, y) => {
        const a = Math.atan2(v - 68, u - 36);
        const rib = Math.sin(a * 30);
        let c = 0.66 - (u - 36) * 0.009 - (v - 46) * 0.008 + lt(nx, ny, nz) * 0.2 - 0.12;
        c += rib > 0.82 ? -0.24 : rib > 0.55 ? 0.1 : 0;
        return pick(R.green, c + T.speck(u, v, x, y), x, y);
      }, 3);
      line([[9 - open, 31 + open], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [63 + open, 31 + open]], 1.2, M("red", T.speck, 0.02));
      hair([[10 - open, 30.6 + open], [15, 38], [23, 41], [30, 38.2], [36, 42], [43, 38.2]], R.red[10]);
    });
    return [back, front];
  };
  const leaves = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(spathe);
  const spadix = bake(() => {
    cap(36, 44, 37, 9, 5.9, 2.2, (nx, ny, nz, u, v, x, y) => {
      const c = u - 36 - (44 - v) / 35;
      const rid = Math.sin((v + Math.abs(c) * 0.7) * 1.7 + vn(u * 0.6, v * 0.4) * 2.4);
      return pick(R.green, lt(nx, ny, nz) + 0.12 + (rid > 0.6 ? -0.15 : rid < -0.6 ? 0.08 : 0), x, y);
    });
    hair([[33.4, 36], [34.6, 24], [36, 13]], R.green[13]);
    paste(bake(() => ell(36, 43, 7.2, 3.2, M("green", T.speck, 0.1))));
  });

  function scene(f) {
    const ph = f / N * TAU;
    const open = (1 - Math.cos(ph)) * 1.8;
    const [back, front] = leaves[Math.round(open / 0.45)];
    blit(ground);
    blit(back);
    blit(spadix);
    blit(front);
    // 立ちのぼる熱気
    for (let k = 0; k < 4; k++) {
      const s = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 36.5 + side * (8 + (k > 1 ? 6 : 0)), y = 24 - s * 16;
      if (s < 0.85) {
        for (let j = 0; j < 14; j++) {
          const gx = x + Math.sin((j * 0.5 + f * 0.5) * 0.9) * 1.6;
          grain(gx, y + j * 0.5, R.pink[j < 5 ? 11 : j < 10 ? 9 : 7], s < 0.5 ? 3 : 2, 2);
        }
      }
    }
    if (f % 24 < 8) spark(33, 14, f % 24 < 4 ? 4 : 5);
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
return titan_arum_hi;
},
function(){
const dental_drill_hi = (() => {
  // 歯科用ドリル　12fps・48コマ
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

  const cordPts = [[56, 45], [61, 52], [59, 60], [50, 64], [39, 61], [31, 55], [22, 55], [13, 60], [7, 58]];
  const cord = bake(() => {
    // なめらかな曲線にする
    const pts = [];
    for (let i = 0; i < cordPts.length - 1; i++) {
      const p0 = cordPts[Math.max(0, i - 1)], p1 = cordPts[i], p2 = cordPts[i + 1], p3 = cordPts[Math.min(cordPts.length - 1, i + 2)];
      for (let k = 0; k < 6; k++) {
        const t = k / 6, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    pts.push(cordPts[cordPts.length - 1]);
    line(pts, 2.4, M("blue", T.soft, -0.04));
    hair(pts.map(q => [q[0] - 0.5, q[1] - 1.2]), R.blue[11]);
  });
  const chrome = (bias) => M("steel", T.brush, bias);
  const tool = bake(() => {
    paste(bake(() => cap(58, 47, 52, 42, 4.5, 5, M("steel", (u, v) => (Math.sin((u + v * 0.9) * 3.4) > 0.5 ? -0.16 : 0.04), -0.2))));
    paste(bake(() => {
      cap(52, 42, 32, 24, 6, 5, (nx, ny, nz, u, v, x, y) => pick(R.steel, lt(nx, ny, nz) + T.brush(u, v, x, y) + (ny < -0.45 && ny > -0.75 ? 0.2 : 0), x, y));
      // 滑り止めの溝
      for (let k = 0; k < 6; k++) {
        const ax = 46.6 - k * 2.2, ay = 31.4 - k * 2 + 3.4;
        line([[ax + 0.6, ay - 1], [ax - 3.4, ay + 3.4]], 0.45, C("646c8c"));
        hair([[ax + 1.4, ay - 0.8], [ax - 2.6, ay + 3.6]], R.steel[12]);
      }
    }));
    paste(bake(() => {
      cap(32, 24, 20, 19, 4.6, 3.9, chrome(0.02));
      line([[30, 21], [21, 17.4]], 0.5, R.steel[13]);
      line([[31.6, 21.6], [28.8, 27]], 0.7, R.steel[3]);
    }));
    paste(bake(() => {
      ell(17, 20, 7.2, 7.2, chrome(0));
      ring(17, 20, 5, 5, 0.18, R.steel[4]);
      ell(17, 18.6, 3.2, 2.4, chrome(0.14));
      dot(15.6, 17.4, WHITE, 3, 2);
    }));
    paste(bake(() => {
      cylv(14, 26.6, 7.2, 4.4, chrome(0));
      hair([[14.4, 28.4], [20.8, 28.4]], R.steel[3]);
      cylv(16, 30.6, 3.2, 6.6, chrome(-0.06));
    }));
  }, 0);

  function scene(f) {
    const ph = f / N * TAU;
    const jit = f % 2, hum = Math.round(Math.sin(ph * 4) * 0.8 * Z);
    blit(cord);
    const run = [[13, 59], [22, 54], [31, 54], [39, 60], [50, 63]];
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48, i = Math.floor(s * 4), u = s * 4 - i;
      const a = run[i], b = run[i + 1];
      grain(a[0] + (b[0] - a[0]) * u - 0.5, a[1] + (b[1] - a[1]) * u - 0.8, R.blue[12], 3, 2);
    }
    blit(tool, 0, hum);
    const h = hum / Z;
    // 回転する刃（らせん溝）
    part(() => {
      ell(17, 41 + h, 4.1, 5.2, (nx, ny, nz, u, v, x, y) => {
        const s = (((u - 17) * 1.3 + v - h + f * 1.1) % 3 + 3) % 3;
        return pick(R.steel, lt(nx, ny, nz) + (s < 1 ? -0.32 : s < 1.7 ? 0.26 : 0), x, y);
      });
    });
    hair([[10.6, 39 + jit * 3], [11, 37.6 + jit * 3], [12, 36.4 + jit * 3]], R.steel[7]);
    hair([[23.6, 38 - jit * 3], [23, 36.4 - jit * 3], [22, 35.4 - jit * 3]], R.steel[7]);
    // 水の霧としぶき
    for (let k = 0; k < 24; k++) {
      const s = ((f + k * 5) % 16) / 16;
      const a = 0.2 + ((k * 7) % 24) / 23 * 2.75;
      const r = 6 + s * 9;
      const x = 17 + Math.cos(a) * r, y = 42 + Math.sin(a) * r * 0.8 + s * s * 5;
      grain(x, y, R.blue[s < 0.5 ? 11 : 9], s < 0.6 ? 2 : 1);
      if (k % 3 === 0 && s < 0.7) part(() => ell(x + 0.8, y + 0.8, 0.9, 1.2, M("blue", null, 0.2)));
    }
    if (f % 12 < 6) spark(17, 48, f % 6 < 3 ? 6 : 4, R.blue[9]);
    if (f % 24 < 8) spark(42, 25 + h, 6, R.blue[11]);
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
return dental_drill_hi;
},
function(){
const trial_lens_frame_hi = (() => {
  // 検眼用メガネ枠　12fps・48コマ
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

  const black = M("dark", T.soft, 0.1), blackL = M("dark", T.soft, 0.2);
  const frameBase = bake(() => {
    // つる
    paste(bake(() => {
      for (const s of [-1, 1]) {
        const p = [[36 + s * 29, 33], [36 + s * 30.4, 26], [36 + s * 30, 21], [36 + s * 28, 16], [36 + s * 24, 12.2], [36 + s * 19, 11]];
        line(p, 1.65, black);
        hair(p.map(q => [q[0] - 0.7, q[1] - 0.5]), R.dark[11]);
      }
    }));
    // 橋と鼻当て
    paste(bake(() => {
      line([[22, 23], [28, 20], [36, 19], [44, 20], [50, 23]], 1.8, M("steel", T.brush, -0.1));
      hair([[22, 22], [28, 19], [36, 18], [44, 19], [50, 22]], R.steel[13]);
      line([[32, 39], [33.6, 35.6], [36, 34], [38.4, 35.6], [40, 39]], 1.4, black);
      for (const x of [33, 39]) {
        line([[x + (x < 36 ? -0.4 : 0.4), 39], [x, 42]], 0.5, R.steel[7]);
        paste(bake(() => ell(x, 43.4, 2.1, 3.1, M("white", null, -0.08))));
      }
      cylv(33.8, 16, 5.2, 6.4, M("steel", T.brush, -0.04));
      paste(bake(() => {
        ell(36.4, 14.2, 4.3, 2.8, M("dark", (u) => (Math.sin(u * 5) > 0.3 ? -0.12 : 0.04), 0.24));
      }));
    }));
    for (const cx of [21, 51]) {
      const cy = 39;
      paste(bake(() => {
        ell(cx, cy, 15.2, 15.2, black);
        ring(cx, cy, 15, 15, 0.16, blackL);
        ring(cx, cy, 12.6, 12.6, 0.14, M("steel", T.brush, -0.02));
        ell(cx, cy, 11, 11, M("steel", T.brush, -0.12));
        // 角度の目盛り
        for (let k = 0; k <= 36; k++) {
          const a = k * PI / 36, long = k % 3 === 0;
          hair([[cx + Math.cos(a) * (long ? 9.3 : 10), cy + Math.sin(a) * (long ? 9.3 : 10)], [cx + Math.cos(a) * 10.8, cy + Math.sin(a) * 10.8]], R.dark[2]);
        }
        ell(cx, cy, 9, 9, C("2c2438"));
      }));
      const ox = cx < 36 ? cx - 14.4 : cx + 14.4;
      paste(bake(() => ell(ox, cy, 3.1, 4.2, M("steel", T.brush, -0.04))));
      paste(bake(() => {
        ell(cx, cy + 15.2, 3.7, 3.1, M("steel", T.brush, 0));
        ell(cx, cy + 15.2, 1.4, 1.2, R.dark[3]);
        dot(cx - 0.4, cy + 14.8, R.steel[10]);
      }));
    }
  }, 0);
  const tints = [ramp("1e2a66 2b4aa6 3a7bd5 62b4ee b8e6ff ffffff"), ramp("4e1640 8e2a5c c4487c ec6e9c ffb8cc ffffff"), ramp("0e4a56 137a7e 22b0a4 5fe0c4 c4fff0 ffffff")];

  function scene(f) {
    const ph = f / N * TAU, stage = Math.floor(f / 16), u = (f % 16) / 16;
    const by = Math.round(Math.sin(ph) * 1.5 * Z), b = by / Z;
    blit(frameBase, 0, by);
    for (const side of [0, 1]) {
      const cx = side ? 51 : 21, cy = 39 + b, dir = side ? -1 : 1;
      const col = tints[(stage + side) % 3];
      // レンズと回る反射
      scan(cx - 8.6, cy - 8.6, cx + 8.6, cy + 8.6, (px, py, x, y) => {
        const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
        if (d > 8.4) return 0;
        if (d > 7.6) return col[1];
        let a = (Math.atan2(dy, dx) - ph * dir * 2) % TAU;
        if (a < 0) a += TAU;
        let k = 0.52 - (dx + dy) * 0.026 + (d > 6.6 ? -0.1 : 0);
        if (d > 3.6 && d < 6.2 && a < 1.3) k = 1.05;
        else if (d > 4.6 && a > 3.1 && a < 3.9) k += 0.3;
        if (Math.abs(dx + dy + 6.4) < 0.8 && d < 6.6) k += 0.26;
        return pick(col, k, x, y);
      });
      // レンズの取っ手
      const a = ph * dir - PI / 2;
      part(() => {
        const hx = cx + Math.cos(a) * 9.6, hy = cy + Math.sin(a) * 9.6;
        ell(hx, hy, 2.1, 2.1, M("gold", null, 0.04));
        dot(hx - 0.6, hy - 0.6, R.gold[12], 2);
      });
      // ねじの溝
      const ox = side ? cx + 14.4 : cx - 14.4;
      const s = ((f * 0.75) % 2.4) - 1.2;
      for (let k = -1; k <= 1; k++) {
        const yy = cy + k * 2.4 + s;
        hair([[ox - 2.4, yy], [ox + 2.4, yy]], R.dark[3]);
        hair([[ox - 2.2, yy + 0.6], [ox + 2.2, yy + 0.6]], R.steel[12]);
      }
    }
    if (u < 0.4) {
      spark(17, 35 + b, u < 0.2 ? 7 : 5, R.blue[11]);
      spark(47, 35 + b, u < 0.2 ? 5 : 7, R.blue[11]);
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
return trial_lens_frame_hi;
}
]);
