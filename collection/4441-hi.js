window.pixelBatch("4441-hi",[
function(){
const autoclave_hi = (() => {
  // 高圧蒸気滅菌器　12fps・48コマ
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

  const steel = (bias) => M("steel", (u, v, x, y) => T.brush(u, v, x, y) * 0.7, bias);
  const vessel = bake(() => {
    for (const x of [14, 48]) paste(bake(() => box(x, 60.6, 6, 5.4, M("dark", null, 0.14), 1, 1)));
    // 胴
    paste(bake(() => {
      const tank = (nx, ny, nz, u, v, x, y) => {
        const q = (u - 10) / 48;
        const band = q > 0.14 && q < 0.22 ? 0.2 : q > 0.24 && q < 0.27 ? 0.12 : 0;
        return pick(R.steel, lt(nx, 0, nz) - 0.02 + band + T.brush(u, v, x, y), x, y);
      };
      cylv(10, 31, 48, 28.4, tank);
      ell(34, 59, 24, 4.8, (nx, ny, nz, u, v, x, y) => (v < 59 ? 0 : tank(nx, 0, Math.sqrt(1 - nx * nx * 0.96), u, v, x, y)));
      cylv(10, 54.6, 48, 2.4, steel(-0.2));
      for (let x = 14; x < 56; x += 6) { ell(x, 59, 1, 1, steel(0.04)); dot(x - 0.3, 58.6, WHITE); }
      for (let x = 14; x < 56; x += 6) dot(x, 34.6, R.steel[4], 2);
    }));
    // 蓋
    paste(bake(() => ell(34, 31.4, 27.2, 7.2, steel(-0.08))));
    paste(bake(() => {
      ell(34, 27.4, 25.2, 7.2, steel(0.06));
      ring(34, 27.4, 22, 5.8, 0.1, R.steel[6]);
      ell(34, 25.6, 17, 4.2, steel(0.14));
      hair([[20, 25], [27, 22.6], [38, 22.2]], R.steel[13]);
    }));
    // 締め具
    for (const x of [11, 56.6]) paste(bake(() => {
      cylv(x - 2.4, 29, 4.8, 9.4, M("dark", null, 0.2));
      ell(x, 29, 3.2, 2.6, M("dark", null, 0.32));
      for (let y = 31.4; y < 38; y += 2) hair([[x - 2.2, y], [x + 2.2, y]], R.dark[2]);
    }));
    // ハンドル
    paste(bake(() => cylv(31, 16, 6, 9.4, steel(0))));
    paste(bake(() => {
      line([[22, 15], [46, 15]], 1.05, M("dark", null, 0.18));
      line([[34, 9.6], [34, 20.4]], 1.05, M("dark", null, 0.18));
      ring(34, 15, 14.4, 6.4, 0.3, M("dark", T.leather, 0.14));
      hair([[22.6, 12.4], [27, 10], [33, 9.4]], R.dark[12]);
      paste(bake(() => ell(34, 15, 3.7, 3.1, steel(0.04))));
      dot(33, 14, WHITE, 3, 2);
    }));
    // 圧力計
    paste(bake(() => {
      ell(33, 45, 11.2, 11.2, M("gold", T.brush, -0.04));
      for (let k = 0; k < 8; k++) dot(33 + Math.cos(k * PI / 4) * 9.8, 45 + Math.sin(k * PI / 4) * 9.8, R.gold[2], 2);
    }));
    paste(bake(() => {
      ell(33, 45, 8.6, 8.6, (nx, ny, nz, u, v, x, y) => pick(R.cream, 0.92 - (nx + ny > 0.7 ? 0 : 0.04) - (nx * nx + ny * ny > 0.8 && ny < 0 ? 0.22 : 0), x, y));
      for (let k = 0; k <= 32; k++) {
        const a = PI * (0.75 + k * 0.046875), big = k % 4 === 0;
        hair([[33 + Math.cos(a) * (big ? 5.6 : 6.6), 45 + Math.sin(a) * (big ? 5.6 : 6.6)], [33 + Math.cos(a) * 7.6, 45 + Math.sin(a) * 7.6]], k > 22 ? R.red[7] : R.steel[2]);
      }
      box(30.6, 49.8, 5, 1.6, R.steel[7], 0.3, 0.3);
    }));
    // 弁の台
    paste(bake(() => cylv(49.4, 24, 6, 3, M("dark", null, 0.24))));
  }, 0);
  const valve = bake(() => {
    cylv(50, 18, 5, 8, M("gold", T.brush, -0.02));
    hair([[50.4, 22], [54.6, 22]], R.gold[2]);
    ell(52.5, 17.2, 4.2, 2.6, M("gold", null, 0.08));
    dot(51, 16.2, R.gold[13], 3, 2);
  });
  const lamps = ["red", "green"].map(c => bake(() => {
    ell(50, 47, 3.1, 3.1, M("steel", null, -0.18));
    ell(50, 47, 2.2, 2.2, M(c, null, 0.16));
    dot(49.2, 46.2, WHITE, 2);
  }));
  const steam = M("white", (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.18, 0.14);

  function scene(f) {
    const press = f < 30 ? f / 30 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const venting = f >= 24 && f < 46;
    const shake = f >= 30 && f < 40 ? f % 2 * Math.round(Z) : 0;
    blit(vessel);
    blit(valve, 0, shake);
    const na = PI * (0.78 + press * 1.3);
    part(() => {
      cap(33, 45, 33 + Math.cos(na) * 6.6, 45 + Math.sin(na) * 6.6, 0.95, 0.35, M("red", null, 0.02));
      cap(33, 45, 33 - Math.cos(na) * 2.2, 45 - Math.sin(na) * 2.2, 0.9, 0.7, R.red[4]);
      ell(33, 45, 1.6, 1.6, M("gold", null, -0.08));
    });
    blit(lamps[venting ? 0 : 1]);
    // 噴き出す蒸気
    if (venting) {
      for (let k = 0; k < 3; k++) {
        const s = ((f - 24 + k * 4) % 12) / 12;
        const x = 54 + s * 8 + (k % 2), y = 14 - s * 8, r = 2.2 + s * 2.6;
        part(() => {
          ell(x - r * 0.6, y + r * 0.4, r * 0.6, r * 0.55, steam);
          ell(x, y, r, r * 0.85, steam);
          ell(x + r * 0.4, y - r * 0.4, r * 0.55, r * 0.5, steam);
        });
      }
    } else {
      const s = (f % 12) / 12;
      part(() => ell(55 + s * 2, 13 - s * 4, 1.5 + s, 1.5 + s * 0.6, steam));
    }
    if (f % 24 < 8) spark(16, 38, f % 24 < 4 ? 4 : 5, R.blue[11]);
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
return autoclave_hi;
},
function(){
const cooling_gel_sheet_hi = (() => {
  // 冷却ジェルシート　12fps・48コマ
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

  // 肩・髪・耳
  const back = bake(() => {
    paste(bake(() => {
      poly([[11, 67], [14, 60], [23, 55], [49, 55], [58, 60], [61, 67]], M("blue", T.weave, 0.04), 2.6);
      for (let x = 16; x < 58; x += 7) { ell(x, 63.6, 1.1, 1.1, R.cream[11]); ell(x + 3.5, 60, 0.8, 0.8, R.blue[11]); }
      paste(bake(() => poly([[27, 57], [36, 64.4], [45, 57], [40, 55.6], [32, 55.6]], M("white", T.weave, 0.08), 1.4)));
    }));
    paste(bake(() => ell(36, 31, 28, 26, M("hair", (u, v, x, y) => Math.sin(Math.atan2(v - 8, u - 36) * 46 + vn(u * 0.4, v * 0.4) * 5) * 0.09, -0.04))));
    for (const x of [13, 59]) paste(bake(() => {
      ell(x, 39, 4.6, 6.2, M("skin", T.soft, -0.02));
      ell(x, 39.6, 2, 3.4, M("skin", null, -0.24));
    }));
  }, 0);
  // 顔色（熱い・途中・すっきり）
  const faces = [0, 1, 2].map(k => bake(() => {
    ell(36, 36, 22.2, 23.2, (nx, ny, nz, u, v, x, y) => {
      const c = pick(R.skin, lt(nx * 0.8, ny * 0.8, nz) + [-0.1, 0.02, 0.14][k] + T.soft(u, v), x, y);
      return c;
    });
    paste(bake(() => {
      const hairM = M("hair", (u, v) => Math.sin((u - 36) * 1.9 / (1 + v * 0.04) + vn(u * 0.3, v * 0.2) * 4) * 0.1 + Math.max(0, 1 - Math.abs(v - 13) / 3) * 0.14, 0.02);
      poly([[13, 34], [13, 20], [21, 10], [36, 6], [51, 10], [59, 20], [59, 34], [54, 23], [50, 18], [44, 20], [39, 16], [32, 20], [24, 17], [19, 24]], hairM, 2.6);
      hair([[21, 14], [25, 11], [31, 9.4]], R.hair[12]);
      hair([[40, 9.4], [44, 10], [48, 12.6]], R.hair[12]);
    }));
    ell(35.8, 45.2, 1.4, 1.2, M("skin", null, -0.12));
    dot(35.2, 44.6, R.skin[12], 2);
  }));
  const sheet = bake(() => {
    poly([[21, 21], [24, 19], [48, 19], [51, 21], [51, 29], [48, 31], [24, 31], [21, 29]], (nx, ny, nz, u, v, x, y) => {
      let k = 0.76 - (v - 19) * 0.022 + lt(nx, ny, nz) * 0.2 - 0.12;
      const b = Math.hypot(((u + (Math.floor(v / 2.6) & 1) * 1.6) % 3.2) - 1.6, (v % 2.6) - 1.3);
      if (b < 0.6) k += 0.14;
      return pick(R.blue, k, x, y);
    }, 2);
    hair([[23, 21.4], [25, 20.2], [34, 20]], WHITE);
    hair([[24, 29.6], [48, 29.6]], R.blue[7]);
  });
  const feature = [false, true].map(calm => bake(() => {
    const line2 = (pts, r, c) => line(pts, r, c);
    for (const ex of [26, 46]) {
      const dir = ex < 36 ? 1 : -1;
      if (calm) {
        line2([[ex - 4, 40], [ex - 2, 38.2], [ex, 37.8], [ex + 2, 38.2], [ex + 4, 40]], 0.65, C("251728"));
        line2([[ex - 4, 34.4], [ex, 33.6], [ex + 3, 34.2]], 0.55, M("hair", null, -0.14));
      } else {
        line2([[ex - 3 * dir, 36], [ex + 2 * dir, 39], [ex - 3 * dir, 41]], 0.75, C("251728"));
        line2([[ex - 4 * dir, 35.2], [ex + 4 * dir, 33]], 0.65, M("hair", null, -0.14));
      }
    }
    if (calm) {
      line2([[32, 49], [34, 50.8], [36, 51.2], [38, 50.8], [40, 49]], 0.65, C("6e0f1e"));
    } else {
      paste(bake(() => {
        ell(36, 51, 3.6, 3.1, C("6e0f1e"));
        ell(36, 52.4, 2.2, 1.4, M("red", null, 0.2));
        box(34, 48.4, 4, 1, R.cream[11], 0.2, 0.2);
      }));
    }
  }, 0));
  const cheeks = [["red", 0, 0.08], ["red", 0.5, 0.22], ["pink", 1, 0.2]].map(([c, cool, b]) => bake(() => {
    for (const ex of [21, 51]) {
      ell(ex, 45, 6 - cool * 2, 3.8 - cool * 1.4, (nx, ny, nz, u, v, x, y) => (nx * nx + ny * ny > 0.66 && (x + y) & 1 ? 0 : pick(R[c], 0.56 + b - (nx * nx + ny * ny) * 0.04, x, y)));
      if (cool < 1) for (let k = -1; k <= 1; k++) hair([[ex + k * 2.6 + 0.6, 43.6], [ex + k * 2.6 - 0.8, 46.2]], R.red[3]);
    }
  }, 0));
  const flakes = [[9, 14, 5.6, 0], [62, 12, 4.6, 2], [63, 52, 4.6, 4], [8, 55, 3.8, 1]].map(([x, y, r, o]) => [bake(() => {
    for (let k = 0; k < 6; k++) {
      const a = k * PI / 3 + PI / 2, c = Math.cos(a), s = Math.sin(a);
      line([[x, y], [x + c * r, y + s * r]], 0.5, R.blue[8]);
      for (const d of [0.55]) {
        const px = x + c * r * d, py = y + s * r * d;
        for (const t of [-0.8, 0.8]) line([[px, py], [px + Math.cos(a + t) * r * 0.36, py + Math.sin(a + t) * r * 0.36]], 0.4, R.blue[9]);
      }
      hair([[x, y], [x + c * r * 0.8, y + s * r * 0.8]], R.blue[12]);
    }
    ell(x, y, 1.1, 1.1, WHITE);
  }), o]);
  const sweat = bake(() => {
    poly([[53, 33.4], [55, 28], [57, 33.4]], M("blue", null, 0.24), 1);
    ell(55, 34.4, 2.4, 2.7, M("blue", null, 0.16));
    dot(54, 33.6, WHITE, 2, 3);
  });

  function scene(f) {
    const ph = f / N * TAU;
    const cool = f < 30 ? Math.min(1, f / 24) : f < 40 ? 1 : 1 - (f - 40) / 8;
    const calm = cool > 0.6;
    const by = Math.round(Math.sin(ph * 2) * 0.8 * Z), b = by / Z;
    blit(back, 0, by);
    blit(faces[cool < 0.3 ? 0 : cool < 0.7 ? 1 : 2], 0, by);
    blit(cheeks[cool < 0.35 ? 0 : cool < 0.7 ? 1 : 2], 0, by);
    blit(sheet, 0, by);
    // シートを流れる冷たい光
    for (let y = sheet.y0; y <= sheet.y1; y++) {
      for (let x = sheet.x0; x <= sheet.x1; x++) {
        if (!sheet.d[y * S + x]) continue;
        const s = (x + y - f * 3 + 2880) % 72;
        const i = (y + by) * S + x;
        if (s < 5 && x > sheet.x0 + 1 && x < sheet.x1 - 1 && y > sheet.y0 + 1 && y < sheet.y1 - 1) fb.d[i] = s < 3 ? WHITE : R.blue[12];
      }
    }
    blit(feature[calm ? 1 : 0], 0, by);
    if (cool < 0.5) blit(sweat, 0, (f % 16) * 0.3 * Z);
    for (const [L, o] of flakes) blit(L, 0, Math.sin(ph + o) * 2 * Z);
    if (calm) { spark(29, 22 + b, f % 12 < 6 ? 5 : 6, R.blue[9]); spark(45, 27 + b, 4, R.blue[9]); }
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
return cooling_gel_sheet_hi;
},
function(){
const squirrel_tail_hi = (() => {
  // ふさふさリスの尾　12fps・48コマ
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

  const spine = [[30, 57, 5], [42, 58, 8], [51, 52, 11], [54, 41, 12.5], [52, 29, 13], [44, 19, 12], [33, 16, 11], [24, 20, 9.5], [21, 27, 7.5], [25, 32, 5.5], [31, 31, 3.5]];
  // 尾の形（ふくらみと揺れの組み合わせごとに焼く）
  function makeTail(puff, sw, dyy) {
    const pts = spine.map((q, k) => {
      const m = Math.min(1, k / 6);
      return [q[0] + sw * m, q[1] + dyy * m * 0.8, q[2] * (k > 1 ? puff : 1) * 0.94];
    });
    // 中心線を細かく分ける
    const fine = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 3; k++) {
        const t = k / 3, t2 = t * t, t3 = t2 * t;
        fine.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    fine.push(pts[pts.length - 1]);
    const mask = bake(() => {
      for (let i = 1; i < fine.length; i++) {
        const a = fine[i - 1], b = fine[i];
        cap(a[0], a[1], b[0], b[1], a[2], b[2], 1);
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        const tx = dx / len, ty = dy / len;
        if (i > 4 && i < 27) for (const side of [1, -1]) {
          const nx = ty * side, ny = -tx * side, w = b[2];
          poly([[b[0] + nx * (w - 2) - tx * 2, b[1] + ny * (w - 2) - ty * 2], [b[0] + nx * (w + 1.6 + (i % 2) * 1.2) + tx * 3, b[1] + ny * (w + 1.6 + (i % 2) * 1.2) + ty * 3], [b[0] + nx * (w - 2) + tx * 2, b[1] + ny * (w - 2) + ty * 2]], 1, 0.1);
        }
      }
    }, 0);
    // 各画素を中心線からの横ずれ量で縞と毛並みに塗る
    return bake(() => {
      for (let y = mask.y0; y <= mask.y1; y++) {
        const v = 36 + (y + 0.5 - 82) / Z;
        for (let x = mask.x0; x <= mask.x1; x++) {
          if (!mask.d[y * S + x]) continue;
          const u = 36 + (x + 0.5 - 82) / Z;
          let best = 1e9, bi = 1, bt = 0;
          for (let i = 1; i < fine.length; i++) {
            const a = fine[i - 1], b = fine[i], dx = b[0] - a[0], dy = b[1] - a[1];
            const t = cl(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
            const e = Math.hypot(u - a[0] - dx * t, v - a[1] - dy * t) - (a[2] + (b[2] - a[2]) * t) * 0.55;
            if (e < best) { best = e; bi = i; bt = t; }
          }
          const a = fine[bi - 1], b = fine[bi], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
          const off = ((u - a[0] - dx * bt) * dy - (v - a[1] - dy * bt) * dx) / len;
          const w = a[2] + (b[2] - a[2]) * bt, q = off / w, along = bi + bt;
          const strand = vn(q * 13 + 20, along * 0.8 + Math.abs(q) * 3);
          const s = q + (strand - 0.5) * 0.28;
          let k = s < -0.86 ? 0.66 : s < -0.62 ? 0.82 : s < -0.24 ? 0.34 : s < 0.22 ? 0.68 : s < 0.64 ? 0.32 : s < 1.02 ? 0.66 : 0.78;
          k += (strand - 0.5) * 0.34 + (-u * 0.45 - v * 0.55 + 36) * 0.004 - Math.max(0, Math.abs(q) - 1) * 0.1;
          set(x, y, pick(R.hair, k, x, y));
        }
      }
    });
  }
  const tails = new Map();
  const tailPose = f => {
    const q = f % N;
    const ph = q / N * TAU;
    const pi = Math.round(Math.sin(ph * 2) * 1), si = Math.round(Math.sin(ph) * 2);
    const key = pi * 10 + si;
    if (!tails.has(key)) tails.set(key, makeTail(1 + 0.07 * pi, si * 1.1, Math.round(Math.cos(ph))));
    return tails.get(key);
  };
  const body = bake(() => {
    const coat = M("hair", T.fur, 0.04), belly = M("cream", T.fur, 0.02);
    paste(bake(() => ell(24, 51, 10.6, 11.2, coat)));
    paste(bake(() => ell(20, 53, 5.6, 8.2, belly)));
    paste(bake(() => {
      for (const [a, b, c] of [[[18, 36], [17.6, 26.4], [23.4, 33]], [[27.6, 34], [31.4, 26.4], [31.4, 38]]]) {
        poly([a, b, c], coat, 1.2);
        poly([[a[0] * 0.6 + c[0] * 0.4, a[1]], [b[0] * 0.8 + c[0] * 0.2, b[1] + 3], [c[0] - 1, c[1]]], M("pink", null, 0.12), 0.8);
        hair([b, [b[0] + (b[0] < 24 ? -0.8 : 0.8), b[1] - 1.8]], R.hair[8]);
      }
      ell(21, 41, 11.2, 9.2, coat);
      ell(15, 44, 6.2, 4.7, belly);
      hair([[13, 36], [18, 33.6], [25, 34]], R.hair[11]);
    }));
    ell(10, 43, 1.7, 1.4, C("251728"));
    dot(9.4, 42.4, R.steel[9], 2, 1);
    ell(19, 45.2, 2.4, 1.5, M("pink", null, 0.14));
    hair([[10.6, 45], [11.4, 46.4], [13, 47]], R.hair[1]);
    for (let k = 0; k < 2; k++) hair([[12, 45 + k], [5.6, 44 + k * 3]], R.cream[5]);
    // 前足と後ろ足
    paste(bake(() => ell(15, 53, 4.2, 2.7, M("hair", T.fur, 0.18))));
    for (const x of [18, 30]) paste(bake(() => {
      ell(x, 62, x < 20 ? 6.2 : 5.6, 3, coat);
      for (let k = 0; k < 3; k++) hair([[x - 4 + k * 1.8, 62.4], [x - 4.4 + k * 1.8, 64.4]], R.hair[1]);
    }));
  }, 0);
  const eyes = [false, true].map(shut => bake(() => {
    if (shut) line([[16.6, 39.6], [18.4, 40.6], [21, 39.4]], 0.5, C("251728"));
    else {
      ell(19, 39.5, 2.5, 3, C("251728"));
      ell(19, 40.6, 1.6, 1.4, R.hair[3]);
      ell(18.2, 38.4, 1, 1.1, WHITE);
      dot(20, 41, R.cream[11], 2);
    }
  }, 0));

  function scene(f) {
    blit(tailPose(f));
    blit(body);
    blit(eyes[f >= 36 && f < 39 ? 1 : 0]);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([62, 12, 40][k], [14, 16, 7][k], s > 2 && s < 7 ? 5 : 3);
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
return squirrel_tail_hi;
},
function(){
const braided_hair_hi = (() => {
  // 三つ編み　12fps・48コマ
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

  const torso = bake(() => {
    paste(bake(() => {
      poly([[7, 66], [9, 54], [15, 47], [27, 43], [45, 43], [57, 47], [63, 54], [65, 66]], (nx, ny, nz, u, v, x, y) => {
        const fold = Math.sin((u - 36) * 0.55 + Math.sin(v * 0.2) * 1.4) * 0.05;
        return pick(R.blue, lt(nx, ny, nz) - 0.1 - (u - 36) * 0.006 + fold + T.weave(u, v, x, y), x, y);
      }, 5);
      for (const c of [[[16, 49], [18, 56], [20, 66]], [[56, 49], [54, 57], [53, 66]]]) {
        hair(c, R.blue[3]);
        hair(c.map(q => [q[0] + 0.7, q[1]]), R.blue[9]);
      }
    }));
    paste(bake(() => cylv(29, 34, 14, 11, M("skin", T.soft, -0.04))));
    paste(bake(() => {
      poly([[24, 43], [36, 49.6], [48, 43], [45, 39.6], [36, 44], [27, 39.6]], M("white", T.weave, 0.04), 1.4);
      hair([[25, 42.8], [36, 48.4], [47, 42.8]], R.white[5]);
    }));
    for (const x of [17, 55]) paste(bake(() => {
      ell(x, 27, 3.7, 4.7, M("skin", null, 0));
      ell(x, 27.4, 1.6, 2.6, M("skin", null, -0.24));
    }));
  }, 0);
  const headMat = M("hair", (u, v) => {
    const a = Math.atan2(38 - v, u - 36);
    return Math.sin(a * 40 + vn(u * 0.5, v * 0.3) * 4) * 0.07 + (vn(a * 30, v * 0.14) - 0.5) * 0.18;
  }, -0.01);
  const head = bake(() => {
    ell(36, 23, 19.2, 18.2, headMat);
    for (const [sx, sy] of [[21, 17], [27, 11], [45, 11], [51, 17], [19, 26], [53, 26]]) {
      const c = [[sx, sy], [(sx + 36) / 2, (sy + 38) / 2 - 1], [36, 37]];
      hair(c, R.hair[3]);
      hair(c.map(q => [q[0] + (sx < 36 ? 0.7 : -0.7), q[1]]), R.hair[9]);
    }
    hair([[36, 5.6], [35.4, 12], [36.4, 20]], R.hair[2]);
  });
  const segs = [0, 1, 2, 3, 4, 5].map(k => [false, true].map(shine => {
    const s = k % 2 ? 1 : -1, w = 10 - k * 0.7;
    const x = 36, y = 34;
    return bake(() => {
      const ax = x + s * w * 0.68, ay = y - 1.8, bx = x - s * w * 0.22, by = y + 3.2;
      const tx = bx - ax, ty = by - ay, len = Math.hypot(tx, ty);
      ell((ax + bx) / 2 + s * 0.3, (ay + by) / 2, len * 0.5 + w * 0.42, w * 0.5, (nx, ny, nz, u, v, px, py) => {
        const off = ((u - ax) * -ty + (v - ay) * tx) / len;
        const strand = Math.sin(off * 3.3 + vn(u * 0.4, v * 0.4) * 2.4) * 0.09;
        return pick(R.hair, lt(nx, ny, nz) + (k % 2 ? -0.02 : 0.05) + strand - (Math.abs(off) < 0.3 ? 0.12 : 0), px, py);
      }, Math.atan2(ty, tx));
      hair([[ax - s * 1, ay - 1.6], [(ax + bx) / 2 - s * 0.4, (ay + by) / 2 - 2], [bx + s * 1.4, by - 2.4]], shine ? R.hair[13] : R.hair[10]);
      if (shine) hair([[ax - s * 1.4, ay - 0.6], [(ax + bx) / 2 - s * 0.6, (ay + by) / 2 - 1], [bx + s * 2, by - 1.6]], R.hair[12]);
    });
  }));
  const ribbon = bake(() => {
    const red = M("red", T.weave, 0.04);
    for (const s of [-1, 1]) {
      paste(bake(() => {
        poly([[36, 36], [36 + s * 9.4, 31.4], [36 + s * 10.4, 35], [36 + s * 9, 39.6]], red, 2.4);
        hair([[36 + s * 2, 35.6], [36 + s * 7, 34]], R.red[2]);
        hair([[36 + s * 2, 36.6], [36 + s * 7, 37.4]], R.red[2]);
        hair([[36 + s * 4, 33], [36 + s * 8.6, 32.2]], R.red[11]);
      }));
    }
    paste(bake(() => poly([[35, 36.6], [30, 42.6], [31.8, 42], [33.4, 43.8], [37.6, 38]], M("red", null, -0.14), 1)));
    paste(bake(() => { ell(36, 36, 2.9, 2.9, red); dot(35, 34.8, R.red[12], 2); }));
  }, 0);
  const tuftLayer = bake(() => {
    poly([[34, 36], [39, 36], [43, 42], [40.4, 41], [39, 43.4], [36, 41.2], [33.6, 43.4], [32, 41]], M("hair", (u) => Math.sin(u * 4.4) * 0.11, 0.02), 1.4);
  });

  function scene(f) {
    const ph = f / N * TAU, sw = Math.sin(ph) * 4;
    blit(torso);
    blit(head);
    // 移る光の輪
    const shift = Math.sin(ph) * 3;
    for (let x = Math.floor(PX(21)); x <= Math.ceil(PX(51)); x++) {
      const u = 36 + (x + 0.5 - 82) / Z, d = u - 36 - shift;
      const y = Math.round(PY(15 + d * d / 26));
      const zig = (x >> 1) % 3 === 0 ? 2 : (x >> 1) % 3 === 1 ? 0 : 1;
      const col = Math.abs(u - 33 - shift) < 8 ? 12 : 9;
      for (let j = -1; j < 2 + zig; j++) if (fb.d[(y + j) * S + x]) fb.d[(y + j) * S + x] = R.hair[j < 1 ? col : col - 2];
    }
    const node = k => {
      const u = k / 6;
      return [36 + u * 8 + sw * u * u, 34 + k * 4.4];
    };
    for (let k = 0; k < 6; k++) {
      const [x, y] = node(k);
      blit(segs[k][Math.floor(f / 4) % 8 === k ? 1 : 0], (x - 36) * Z, (y - 34) * Z);
    }
    const [ex, ey] = node(6);
    const dx = (ex - 36) * Z, dy = (ey - 36) * Z;
    blit(tuftLayer, dx + sw * 0.3 * Z, dy);
    blit(ribbon, dx, dy);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([24, 52, 12][k], [13, 12, 34][k], s > 2 && s < 7 ? 6 : 4);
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
return braided_hair_hi;
},
function(){
const spinning_dizzy_eyes_hi = (() => {
  // ぐるぐる回る目　12fps・48コマ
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

  const starLayer = r => bake(() => {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = -PI / 2 + k * PI / 5, d = k % 2 ? r * 0.5 : r;
      pts.push([36 + Math.cos(a) * d, 36 + Math.sin(a) * d]);
    }
    poly(pts, M("gold", T.soft, 0.06), 2.2);
    for (let k = 0; k < 10; k += 2) hair([[36, 36], pts[k]], R.gold[11]);
    dot(36 - r * 0.2, 36 - r * 0.2, WHITE, 2);
  });
  const starBig = starLayer(5.6), starSmall = starLayer(4.1);
  const faceLayer = bake(() => {
    paste(bake(() => {
      const skin = M("skin", T.soft, 0.08);
      ell(36, 50, 30, 30, (nx, ny, nz, u, v, x, y) => (v > 63 ? 0 : sh(skin, nx * 0.8, ny * 0.8, nz, u, v, x, y)));
      box(6.6, 60.6, 58.8, 3.8, M("skin", T.soft, -0.08), 1, 1.2);
      ell(36, 58, 1.8, 2.2, M("skin", null, -0.06));
      dot(35.2, 57, R.skin[13], 2);
    }));
    // 髪
    paste(bake(() => {
      const hairM = M("hair", (u, v) => Math.sin((u - 36) * 75 / (v + 6) + vn(u * 0.3, v * 0.2) * 3.6) * 0.1 + Math.max(0, 1 - Math.abs(v - 26) / 3) * 0.13, 0.06);
      ell(36, 50, 30.5, 30.5, (nx, ny, nz, u, v, x, y) => {
        const edge = 32 + Math.abs(((u + 3) % 12) - 6) * 1.1;
        if (v > edge + (Math.abs(u - 36) > 24 ? 12 : 0)) return 0;
        return sh(hairM, nx * 0.9, ny * 0.9, nz, u, v, x, y);
      });
      hair([[18, 27], [22, 24], [28, 22.6]], R.hair[13]);
      hair([[42, 22.6], [48, 24], [52, 27]], R.hair[11]);
    }));
    // 目の白地と眉
    for (const side of [0, 1]) {
      const cx = side ? 49 : 23;
      paste(bake(() => ell(cx, 48, 11.6, 11.6, (nx, ny, nz, u, v, x, y) => pick(R.white, 1.02 - Math.max(0, nx * 0.5 + ny * 0.6) * 0.3 - (ny < -0.74 ? 0.22 : 0), x, y))));
      line([[cx - 8, 33 + (side ? 2 : 0)], [cx, 33.4], [cx + 8, 33 + (side ? 0 : 2)]], 0.9, M("hair", null, -0.14));
    }
    // 青ざめ線とほっぺ
    for (const x of [30, 33, 36, 39, 42]) box(x, 34.4 + (x % 2), 0.9, 5.4, R.purple[7], 0.3, 0.3);
    for (const x of [12, 60]) ell(x, 59.4, 3.4, 1.8, (nx, ny, nz, u, v, px, py) => (nx * nx + ny * ny > 0.6 && (px + py) & 1 ? 0 : pick(R.pink, 0.66, px, py)));
  }, 0);
  const drop = bake(() => {
    poly([[59, 32.4], [62, 24.6], [65, 32.4]], M("blue", null, 0.22), 1.2);
    ell(62, 33.4, 3.6, 4.1, M("blue", null, 0.18));
    dot(60.6, 32.6, WHITE, 3, 4);
    dot(63.4, 35.4, R.blue[12], 2);
  });
  // 渦は画素の極座標を先に控える
  const swirl = [0, 1].map(side => {
    const cx = side ? 49 : 23, list = [];
    scan(cx - 10, 38, cx + 10, 58, (u, v, x, y) => {
      const d = Math.hypot(u - cx, v - 48);
      if (d < 9.6) list.push(x, y, d, Math.atan2(v - 48, u - cx));
      return 0;
    });
    return list;
  });
  const DARK = C("251728"), SOFT = C("665a78");

  function scene(f) {
    const ph = f / N * TAU;
    const wx = Math.round(Math.sin(ph * 2) * 1.2 * Z);
    const stars = [0, 1, 2, 3].map(k => {
      const a = ph + k * TAU / 4;
      return [36 + Math.cos(a) * 24, 13 + Math.sin(a) * 6, Math.sin(a)];
    });
    const draw = ([x, y, z]) => blit(z > 0 ? starBig : starSmall, (x - 36) * Z, (y - 36) * Z);
    stars.filter(s => s[2] <= 0).forEach(draw);
    blit(faceLayer, wx);
    swirl.forEach((list, side) => {
      const dir = side ? -1 : 1, turns = TAU * 2.4;
      for (let i = 0; i < list.length; i += 4) {
        const d = list[i + 2];
        let a = (list[i + 3] * dir - ph * 3) % TAU;
        if (a < 0) a += TAU;
        const th = (d - 0.5) / 8.6 * turns;
        const e = ((th - a) % TAU + TAU) % TAU;
        const gap = Math.min(e, TAU - e) / turns * 8.6;
        const col = d < 1.1 ? DARK : d < 9.4 && gap < 0.72 ? DARK : d < 9.5 && gap < 0.96 ? SOFT : 0;
        if (col) fb.d[list[i + 1] * S + list[i] + wx] = col;
      }
    });
    blit(drop, 0, ((f % 24) / 24) * 8 * Z);
    stars.filter(s => s[2] > 0).forEach(draw);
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
return spinning_dizzy_eyes_hi;
},
function(){
const lemon_battery_hi = (() => {
  // レモン電池　12fps・48コマ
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

  const xs = [15, 36, 57];
  const wires = [
    [[11, 40], [8, 32], [13, 20], [24, 17], [32, 17]],
    [[19, 40], [21, 31], [27, 29], [32, 33], [32, 40]],
    [[40, 40], [42, 31], [48, 29], [53, 33], [53, 40]],
    [[61, 40], [64, 32], [59, 20], [48, 17], [40, 17]]
  ];
  const board = bake(() => {
    box(4.6, 59.6, 62.8, 6.8, M("wood", T.grain, 0.02), 1.4, 1.4);
    box(4.6, 59.6, 62.8, 2, M("wood", T.grain, 0.18), 0.8, 0.7);
    for (const x of [8, 64]) { ell(x, 63.6, 1.1, 1.1, M("steel", null, -0.12)); dot(x - 0.4, 63.2, R.steel[11]); }
  });
  const peel = (u, v, x, y) => { const h = h2(x >> 1, y >> 1); return h > 0.84 ? -0.09 : h < 0.12 ? 0.09 : (vn(u * 0.4, v * 0.4) - 0.5) * 0.08; };
  const lemons = bake(() => {
    for (const x of xs) {
      paste(bake(() => {
        const m = M("gold", peel, 0.1);
        ell(x - 9.2, 52, 2.2, 2.2, m);
        ell(x + 9.2, 52, 2.2, 2.2, M("gold", peel, -0.06));
        ell(x, 52, 9.6, 8.6, m);
        ell(x - 4, 47.6, 2.4, 1.3, (nx, ny, nz, u, v, px, py) => pick(R.gold, 1 - (nx * nx + ny * ny) * 0.14, px, py), -0.4);
        dot(x + 9.6, 52, R.green[5], 2);
      }));
    }
  }, 0);
  const plates = bake(() => {
    for (const x of xs) {
      // 銅板と亜鉛板
      paste(bake(() => {
        box(x - 6, 39, 4, 11.4, (nx, ny, nz, u, v, px, py) => pick(R.wood, lt(nx, ny, nz) + 0.1 - (u - x + 4) * 0.05 + T.brush(u, v, px, py), px, py), 0.4, 0.8);
        hair([[x - 5, 40], [x - 5, 49]], R.wood[12]);
        ell(x - 4, 40.6, 0.8, 0.8, R.gold[10]);
      }));
      paste(bake(() => {
        box(x + 2, 39, 4, 11.4, M("steel", T.brush, -0.02), 0.4, 0.8);
        hair([[x + 3, 40], [x + 3, 49]], R.steel[12]);
        ell(x + 4, 40.6, 0.8, 0.8, R.steel[12]);
      }));
      box(x - 7, 50.2, 6, 1, R.gold[4], 0.3, 0.3);
      box(x + 1, 50.2, 6, 1, R.gold[4], 0.3, 0.3);
    }
  }, 0);
  const cables = bake(() => {
    wires.forEach((w, i) => {
      paste(bake(() => {
        line(w, 0.95, M(i % 2 ? "dark" : "red", null, i % 2 ? 0.16 : 0.02));
        hair(w.map(q => [q[0] - 0.4, q[1] - 0.5]), i % 2 ? R.dark[11] : R.red[11]);
        for (const q of [w[0], w[w.length - 1]]) ell(q[0], q[1], 1.3, 1.6, M("steel", null, -0.04));
      }));
    });
  }, 0);
  const holder = bake(() => {
    box(31, 19, 11.4, 4.2, M("steel", T.brush, -0.04), 0.8, 1);
    for (const x of [33, 38]) cylv(x, 23, 2, 4.4, M("steel", null, -0.1));
  });
  const bulbs = [true, false].map(on => bake(() => {
    const body = (nx, ny, nz, u, v, x, y) => {
      const g = Math.hypot(u - 36.5, v - 13);
      return pick(R.red, lt(nx, ny, nz) * 0.6 + (on ? 0.38 - g * 0.016 : -0.08), x, y);
    };
    ell(36.5, 13, 6.1, 6.1, body);
    box(30.5, 13, 12.1, 6, (nx, ny, nz, u, v, x, y) => {
      const n = (u - 36.5) / 6.2;
      return sh(body, n * 0.9, 0, Math.sqrt(Math.max(0, 1 - n * n * 0.81)), u, v, x, y);
    }, 0.2, 0.2);
    box(29.8, 17.8, 13.6, 2.4, M("red", null, on ? 0.1 : -0.2), 0.8, 0.8);
    // 内部の発光体
    hair([[35, 19], [35, 14], [36.5, 12], [38, 14], [38, 19]], on ? R.gold[12] : R.red[9]);
    ell(34, 10.6, 1.1, 2.1, on ? WHITE : R.red[11], 0.4);
  }));
  const paths = wires.map(w => {
    const lens = [];
    let total = 0;
    for (let k = 1; k < w.length; k++) { lens.push(Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1])); total += lens[k - 1]; }
    return { w, lens, total };
  });

  function scene(f) {
    const glow = Math.floor(f / 6) % 2 === 0;
    blit(board);
    blit(lemons);
    blit(plates);
    blit(cables);
    // 流れる電気の粒
    [3, 2, 1, 0].forEach((wi, i) => {
      const { w, lens, total } = paths[wi];
      for (let j = 0; j < 2; j++) {
        let s = (1 - ((f / 24 + j * 0.5 + i * 0.13) % 1)) * total, k = 0;
        while (k < lens.length - 1 && s > lens[k]) { s -= lens[k]; k++; }
        const u = s / lens[k];
        spark(w[k][0] + (w[k + 1][0] - w[k][0]) * u, w[k][1] + (w[k + 1][1] - w[k][1]) * u, 3);
      }
    });
    blit(holder);
    blit(bulbs[glow ? 0 : 1]);
    if (glow) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7], [0, -1]]) {
        part(() => cap(36.5 + dx * 8.6, 14 + dy * 7.8, 36.5 + dx * 11.4, 14 + dy * 10.3, 0.7, 0.45, M("gold", null, 0.14)));
      }
    }
    const t = f % 12;
    if (t < 6) spark([15, 36, 57][Math.floor(f / 12) % 3] + 5, 55, t > 1 && t < 4 ? 5 : 3, R.gold[11]);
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
return lemon_battery_hi;
},
function(){
const periscope_hi = (() => {
  // 潜望鏡　12fps・48コマ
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

  const paper = (u, v, x, y) => T.weave(u, v, x, y) * 0.8 + T.speck(u, v, x, y) * 0.5;
  const tube = bake(() => {
    cylv(27, 8, 19, 56, (nx, ny, nz, u, v, x, y) => pick(R.green, lt(nx, 0, nz) - 0.02 + paper(u, v, x, y), x, y));
    paste(bake(() => cylh(11.6, 8, 18.4, 18, M("green", paper, -0.02))));
    paste(bake(() => cylh(43, 45, 18.4, 18.4, M("green", paper, -0.02))));
    poly([[27, 8], [46, 8], [46, 12], [27, 26]], M("green", paper, 0.08), 1);
    hair([[28, 25.4], [45.4, 12.4]], R.green[3]);
    // 折り目の帯
    for (const y of [28, 42]) {
      cylv(26.6, y, 19.8, 2.8, M("gold", T.weave, -0.02));
      hair([[27, y + 0.4], [46, y + 0.4]], R.gold[10]);
    }
    // 内部が見える切り口
    paste(bake(() => {
      const inner = M("dark", (u, v) => (Math.abs(u - 36.5) < 1 ? 0.04 : 0) + T.soft(u, v), -0.5);
      box(31, 13, 11, 46, inner, 0.6, 1);
      box(16, 13, 16.4, 9, inner, 0.6, 1);
      box(41, 50, 16, 9, inner, 0.6, 1);
    }));
    // 二枚の鏡
    for (const y of [11, 48]) paste(bake(() => {
      cap(43, y, 30, y + 13, 1.9, 1.9, M("blue", null, 0.18));
      hair([[42.4, y - 0.4], [29.6, y + 12.4]], WHITE);
      for (const p of [[43, y], [30, y + 13]]) ell(p[0], p[1], 1.3, 1.3, M("steel", null, 0));
    }));
  }, 0);
  const path = [[15, 17], [36, 17], [36, 54], [56, 54]];
  const beam = bake(() => {
    line(path, 0.75, R.gold[5]);
    hair(path, R.gold[10]);
  }, 0);
  const frames = [[11, 17], [61, 54]].map(([cx, cy]) => bake(() => {
    ell(cx, cy, 8.4, 11.9, M("gold", T.brush, 0));
    ell(cx, cy, 6.7, 10.2, R.gold[1]);
  }));
  // 覗き窓の景色（雲だけ後で重ねる）
  const views = [[11, 17], [61, 54]].map(([cx, cy]) => bake(() => {
    ell(cx, cy, 6.2, 9.7, (nx, ny, nz, u, v, x, y) => {
      const ridge = cy + 1 + Math.abs(u - cx + 1) * 0.9 + (vn(u * 1.3, 3) - 0.5) * 1.2;
      const hill = cy + 5 - (u - cx) * 0.3 + Math.sin(u * 0.9) * 0.6;
      if (v > hill) return pick(R.green, 0.66 - (v - hill) * 0.09 + T.speck(u, v, x, y), x, y);
      if (v >= ridge - 2.4) return v < ridge - 0.6 + Math.sin(u * 2.6) * 0.5 ? R.white[12] : pick(R.blue, 0.4 - (u - cx) * 0.03, x, y);
      return pick(R.blue, 0.54 + (v - cy + 9) * 0.028, x, y);
    });
    ell(cx + 2.2, cy - 5, 1.8, 1.8, M("gold", null, 0.24));
    for (let k = 0; k < 3; k++) {
      const x = cx - 3.6 + k * 3.2, y = cy + 6.4 + (k % 2);
      poly([[x - 1.2, y], [x, y - 3.2], [x + 1.2, y]], M("green", null, -0.14), 0.6);
    }
  }, 0));

  function scene(f) {
    const ph = f / N * TAU, cloud = Math.sin(ph) * 3;
    blit(tube);
    blit(beam);
    const lens = [21, 37, 20];
    for (let j = 0; j < 4; j++) {
      let s = ((f / 48 + j / 4) % 1) * 78, k = 0;
      while (k < 2 && s > lens[k]) { s -= lens[k]; k++; }
      const u = Math.min(1, s / lens[k]);
      spark(path[k][0] + (path[k + 1][0] - path[k][0]) * u, path[k][1] + (path[k + 1][1] - path[k][1]) * u, 6);
    }
    // 鏡を走る光
    for (const y of [11, 48]) {
      const s = ((f + (y > 20 ? 12 : 0)) % 24) / 24;
      spark(43 - 13 * s, y + 13 * s, 3, R.blue[11]);
    }
    [[11, 17], [61, 54]].forEach(([cx, cy], i) => {
      blit(frames[i]);
      blit(views[i]);
      const c = cx - 2 + cloud * 0.6;
      scan(c - 3.6, cy - 6, c + 3.6, cy - 1.4, (u, v, x, y) => {
        const inPane = ((u - cx) / 6) ** 2 + ((v - cy) / 9.5) ** 2 < 1;
        const a = ((u - c) / 2.8) ** 2 + ((v - cy + 2.8) / 1.3) ** 2 < 1, b = ((u - c + 0.4) / 1.6) ** 2 + ((v - cy + 3.8) / 1.5) ** 2 < 1;
        return inPane && (a || b) ? (v > cy - 2.4 ? R.white[9] : WHITE) : 0;
      });
      hair([[cx - 4.6, cy - 3], [cx - 3.4, cy - 6], [cx - 1.6, cy - 8]], WHITE);
    });
    if (f % 24 < 8) spark(39, 14, f % 24 < 4 ? 5 : 6, R.blue[11]);
    if ((f + 12) % 24 < 8) spark(34, 56, 5, R.blue[11]);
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
return periscope_hi;
},
function(){
const chromosome_hi = (() => {
  // 染色体　12fps・48コマ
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

  const cx = 27, cy = 37;
  // X字の染色体（傾きごとに使い回すため一度だけ焼く）
  const body = bake(() => {
    for (const [ex, ey] of [[-15, -22], [14, -22], [-15, 22], [14, 22]]) {
      paste(bake(() => {
        const a = [cx + ex * 0.14, cy + ey * 0.08], m = [cx + ex * 0.6, cy + ey * 0.55], b = [cx + ex, cy + ey];
        const len = Math.hypot(ex, ey), tx = ex / len, ty = ey / len;
        const chromatin = (nx, ny, nz, u, v, x, y) => {
          const along = (u - cx) * tx + (v - cy) * ty;
          const coil = Math.sin(along * 1.9 + Math.sin((u - v) * 0.9) * 0.9) * 0.08 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.2;
          const band = Math.abs(along - len * 0.52) < 1 || Math.abs(along - len * 0.82) < 1.2 || Math.abs(along - len * 0.69) < 0.45;
          return pick(R.purple, lt(nx, ny, nz) - 0.02 + coil - (band ? 0.26 : 0), x, y);
        };
        cap(a[0], a[1], m[0], m[1], 3.7, 6.2, chromatin);
        cap(m[0], m[1], b[0], b[1], 6.2, 5.6, chromatin);
        ell(cx + ex * 0.93 - 1.8, cy + ey * 0.93 - 1.8, 2.1, 1.5, (nx, ny, nz, u, v, x, y) => (nx * nx + ny * ny > 0.5 && (x + y) & 1 ? 0 : R.purple[12]), -0.6);
      }));
    }
    paste(bake(() => {
      ell(cx, cy, 4.7, 3.7, M("purple", T.speck, -0.02));
      hair([[cx - 3, cy - 0.6], [cx, cy + 0.4], [cx + 3, cy - 0.6]], R.purple[3]);
    }));
  }, 0);
  const helix = (k, ph) => {
    const u = k / 40;
    const x = 57 - Math.max(0, u - 0.7) * 56;
    const y = 7 + Math.min(u, 0.85) * 63 - Math.max(0, u - 0.85) * 40;
    const amp = 7 * (1 - Math.max(0, u - 0.65) * 2.6);
    const a = u * TAU * 2.4 - ph * 2;
    return [[x + Math.sin(a) * amp, y], [x - Math.sin(a) * amp, y], Math.cos(a)];
  };
  const mats = [[M("pink", null, -0.16), M("teal", null, -0.16)], [M("pink", null, 0.08), M("teal", null, 0.06)]];
  function strands(pts, front) {
    for (let k = 1; k <= 40; k++) {
      const p = pts[k - 1], q = pts[k];
      for (const i of [0, 1]) {
        if (((i === 0) === (q[2] > 0)) !== front) continue;
        cap(p[i][0], p[i][1], q[i][0], q[i][1], front ? 1.6 : 1.2, front ? 1.6 : 1.2, mats[front ? 1 : 0][i]);
      }
    }
  }

  function scene(f) {
    const ph = f / N * TAU, rock = Math.sin(ph) * 0.22;
    const pts = [];
    for (let k = 0; k <= 40; k++) pts.push(helix(k, ph));
    part(() => strands(pts, false));
    for (let k = 2; k < 36; k += 3) {
      const h = pts[k];
      if (Math.abs(h[0][0] - h[1][0]) <= 4) continue;
      const mx = (h[0][0] + h[1][0]) / 2;
      cap(h[0][0], h[0][1], mx, h[0][1], 0.65, 0.65, R.gold[k % 2 ? 9 : 7]);
      cap(mx, h[1][1], h[1][0], h[1][1], 0.65, 0.65, k % 2 ? R.red[9] : R.blue[9]);
      dot(mx, h[0][1], R.white[12], 1, 3);
    }
    part(() => strands(pts, true));
    spin(body, rock, cx, cy);
    // 巻き付く糸
    const c = Math.cos(rock), s = Math.sin(rock);
    const tip = [cx + 10 * c - 12 * s, cy + 10 * s + 12 * c];
    const w = Math.sin(ph * 2) * 2;
    part(() => {
      line([pts[40][0], [tip[0] + 6, tip[1] + 6 + w], [tip[0] - 2, tip[1] + 3], [tip[0] - 4, tip[1] - 2 - w * 0.5]], 0.85, M("teal", null, 0.14));
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 10) spark([9, 43, 9][k], [34, 8, 56][k], t > 2 && t < 7 ? 5 : 3, R.purple[11]);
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
return chromosome_hi;
},
function(){
const mineral_specimen_case_hi = (() => {
  // 鉱物標本箱　12fps・48コマ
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

  const caseLayer = bake(() => {
    // ガラス蓋の木枠
    paste(bake(() => {
      poly([[9, 23], [13, 6], [59, 6], [63, 23]], M("wood", T.grain, 0.02), 2);
      hair([[13.6, 7], [58.4, 7]], R.wood[12]);
    }));
    paste(bake(() => poly([[13, 21], [16, 9], [56, 9], [59, 21]], (nx, ny, nz, u, v, x, y) => pick(R.blue, 0.86 - (v - 9) * 0.03, x, y), 0.2)));
    // 木箱
    paste(bake(() => {
      box(6, 25, 60, 36.4, M("wood", T.grain, 0.02), 1.6, 1.8);
      box(6, 60.6, 60, 5.6, M("wood", T.grain, -0.12), 1.4, 1.4);
      hair([[7.6, 25.6], [64.4, 25.6]], R.wood[12]);
      for (const x of [8, 64]) for (const y of [27, 63.4]) { ell(x, y, 0.9, 0.9, M("gold", null, 0)); }
    }));
    for (const x of [22, 48]) paste(bake(() => {
      box(x, 21.6, 4.4, 4, M("gold", T.brush, 0.04), 0.6, 0.8);
      dot(x + 1.2, 23.6, R.gold[2], 2); dot(x + 3.2, 23.6, R.gold[2], 2);
    }));
    paste(bake(() => {
      box(32, 60.6, 8, 4.6, M("gold", T.brush, 0), 0.8, 0.9);
      ell(36, 63, 1.1, 1.3, R.gold[2]);
    }));
    // 仕切り内の布
    for (let k = 0; k < 9; k++) {
      const x = 9 + (k % 3) * 19, y = 28 + Math.floor(k / 3) * 11;
      paste(bake(() => {
        box(x, y, 16, 9.4, C("4a2418"), 0.6, 0.2);
        box(x + 1, y + 1.6, 14, 7, M("cream", T.weave, -0.02), 0.4, 0.3);
        box(x + 1, y + 1.6, 14, 1.4, R.cream[4], 0.2, 0.2);
        box(x + 4.6, y + 7.4, 6.8, 1.3, R.cream[11], 0.2, 0.2);
        hair([[x + 5.6, y + 8], [x + 10.4, y + 8]], R.cream[2]);
      }));
    }
  }, 0);
  const specs = [
    ["pink", 0], ["blue", 1], ["green", 2], ["gold", 3], ["purple", 1], ["teal", 0], ["dark", 2], ["steel", 3], ["wood", 2]
  ];
  const stones = specs.map(([col, form]) => bake(() => {
    const x = 36, y = 36, r = R[col], lift = col === "dark" ? 0.14 : 0;
    const flat = (k) => (nx, ny, nz, u, v, px, py) => pick(r, k + lift + T.speck(u, v, px, py) * 0.6 + (nx * -0.45 + ny * -0.55) * 0.2, px, py);
    if (form === 0) {
      ell(x, y, 5.6, 4.1, (nx, ny, nz, u, v, px, py) => pick(r, lt(nx, ny, nz) + lift + Math.sin((u * 0.6 + v) * 2.4 + vn(u * 0.7, v * 0.7) * 4) * 0.09, px, py));
      dot(x - 2.6, y - 2, WHITE, 3, 2);
    } else if (form === 1) {
      for (const [bx, tipx, tipy, w] of [[-3.8, -5.2, -2.4, 1.9], [3.8, 5.2, -3.2, 1.9], [0, 0, -5.4, 2.5]]) {
        paste(bake(() => {
          poly([[x + bx - w, y + 3.4], [x + tipx - w * 0.6, y + tipy + 2], [x + tipx, y + tipy], [x + tipx + w * 0.6, y + tipy + 2], [x + bx + w, y + 3.4]], flat(0.6), 0.5);
          poly([[x + tipx, y + tipy], [x + tipx + w * 0.6, y + tipy + 2], [x + bx + w, y + 3.4], [x + bx + w * 0.2, y + 3.4]], flat(0.34), 0.4);
          hair([[x + tipx - 0.4, y + tipy + 1], [x + bx - w * 0.3, y + 3]], r[12]);
        }));
      }
    } else if (form === 2) {
      poly([[x - 5.4, y - 1], [x - 2, y - 4.4], [x + 3, y - 3.4], [x + 6, y + 1], [x + 2.4, y + 4], [x - 4, y + 3.2]], flat(0.5), 0.8);
      poly([[x - 5.4, y - 1], [x - 2, y - 4.4], [x + 3, y - 3.4], [x + 0.4, y - 0.4]], flat(0.72), 0.4);
      poly([[x + 0.4, y - 0.4], [x + 6, y + 1], [x + 2.4, y + 4]], flat(0.28), 0.4);
      poly([[x + 3, y - 3.4], [x + 6, y + 1], [x + 0.4, y - 0.4]], flat(0.56), 0.4);
      hair([[x - 4.4, y - 1.4], [x - 2, y - 3.6], [x + 0.6, y - 3.2]], r[13]);
    } else {
      poly([[x - 4.2, y - 4.2], [x + 3, y - 4.2], [x + 5.4, y - 2], [x + 5.4, y + 3.4], [x - 4.2, y + 3.4]], flat(0.52), 0.6);
      poly([[x - 4.2, y - 4.2], [x + 3, y - 4.2], [x + 5.4, y - 2], [x - 2, y - 1.6]], flat(0.76), 0.4);
      poly([[x + 2.6, y - 1.8], [x + 5.4, y - 2], [x + 5.4, y + 3.4], [x + 2.6, y + 3.4]], flat(0.32), 0.4);
      hair([[x - 3.4, y - 1.4], [x + 2.4, y - 1.6]], r[13]);
      dot(x - 2.6, y - 3, WHITE, 2);
    }
  }));

  function scene(f) {
    const act = Math.floor(f * 9 / 48), u = (f * 9 % 48) / 48;
    blit(caseLayer);
    // ガラスを流れる反射
    scan(13, 9, 59, 21, (px, py, x, y) => {
      const half = 20 + (py - 9) * 0.25;
      if (Math.abs(px - 36) > half - 0.6 || py < 9.6 || py > 20.6) return 0;
      const s = (px + py - f + 96) % 48;
      return s < 4 ? WHITE : s < 6 || (s > 10 && s < 12) ? R.blue[12] : 0;
    });
    for (let k = 0; k < 9; k++) {
      const x = 17 + (k % 3) * 19, row = Math.floor(k / 3);
      const rise = k === act ? Math.sin(u * PI) * 4 : 0;
      const y = 33 + row * 11 - rise;
      if (rise > 1) box(x - 3.4, 35.2 + row * 11, 6.8, 1.4, R.cream[3], 0.6, 0.3);
      blit(stones[k], (x - 36) * Z, (y - 36) * Z);
      if (k === act) {
        spark(x - 3, y - 3, u > 0.2 && u < 0.8 ? 7 : 4, R[specs[k][0]][11]);
        if (u > 0.3 && u < 0.7) spark(x + 6, y + 1, 3);
      }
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
return mineral_specimen_case_hi;
},
function(){
const dirndl_dress_hi = (() => {
  // ディアンドル　12fps・48コマ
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

  const linen = (u, v, x, y) => T.weave(u, v, x, y) * 0.7;
  const top = bake(() => {
    // 襟元の内側
    paste(bake(() => {
      ell(36, 13, 8, 4.2, M("cream", linen, -0.16));
      ell(36, 13, 5.6, 2.6, R.dark[3]);
    }));
    // 膨らみ袖
    for (const side of [-1, 1]) {
      const x = 36 + side * 17;
      paste(bake(() => {
        const puff = M("white", (u, v, px, py) => Math.sin(Math.atan2(v - 27.4, u - x) * 13) * 0.07 * cl((v - 14) / 14, 0.2, 1) + linen(u, v, px, py), 0.08);
        ell(x, 20, 9.6, 8.6, puff);
        for (const [a, b] of [[[x - 2, 14], [x - 3.4, 23]], [[x + 3, 15], [x + 4.6, 23.6]], [[x - 6, 18], [x - 6.4, 25]]]) hair([a, [(a[0] + b[0]) / 2 - 0.6, (a[1] + b[1]) / 2], b], R.white[6]);
      }));
      paste(bake(() => {
        box(x - 4.4 + side, 27, 9.4, 3.2, M("red", T.weave, 0.06), 1, 0.9);
        for (let k = -3; k <= 3; k += 2) dot(x + side + k, 28.6, R.gold[10], 2);
      }));
      paste(bake(() => {
        ell(x + side, 31.2, 5.2, 2.4, M("white", linen, 0.04));
        for (let k = -3; k <= 3; k += 1.5) hair([[x + side + k, 31], [x + side + k * 1.15, 33.2]], R.white[5]);
      }));
    }
    // 白い上衣
    paste(bake(() => {
      poly([[23, 14], [30, 12], [36, 20], [42, 12], [49, 14], [48, 26], [24, 26]], M("white", linen, 0.08), 1.8);
      line([[30, 13], [33, 17], [36, 20], [39, 17], [42, 13]], 0.85, M("white", null, -0.06));
      for (let k = 0; k <= 6; k++) { dot(30.4 + k * 0.9, 13.6 + k * 1.05, R.white[5]); dot(41.6 - k * 0.9, 13.6 + k * 1.05, R.white[5]); }
    }));
  }, 0);
  const bodice = bake(() => {
    const green = M("green", T.weave, -0.02);
    paste(bake(() => {
      poly([[23, 14], [27, 13], [30, 21], [36, 24], [42, 21], [45, 13], [49, 14], [46, 28], [45, 36], [27, 36], [26, 28]], (nx, ny, nz, u, v, x, y) => pick(R.green, lt(nx, ny, nz) - 0.02 - (u - 36) * 0.012 + T.weave(u, v, x, y), x, y), 2.2);
      hair([[27.4, 14], [30.4, 21.6], [36, 25], [41.6, 21.6], [44.6, 14]], R.gold[9]);
      // 刺繍
      for (const s of [-1, 1]) for (let y = 23; y < 34; y += 3) {
        const x = 36 + s * 7.4;
        dot(x, y, R.gold[9], 2); dot(x + s * 0.9, y + 1, R.pink[9], 2); dot(x - s * 0.9, y + 1, R.green[12], 2);
      }
    }));
    box(32.8, 24.6, 6.6, 11.4, R.green[2], 0.3, 0.3);
    for (let k = 0; k < 3; k++) {
      const y = 25 + k * 3.2;
      line([[32.8, y], [39.4, y + 3]], 0.42, M("cream", null, 0.06));
      line([[39.4, y], [32.8, y + 3]], 0.42, M("cream", null, 0.16));
      for (const x of [32.4, 39.8]) { ell(x, y, 0.85, 0.85, M("gold", null, 0.06)); }
    }
  }, 0);
  // 腰紐と首飾り
  const belt = bake(() => {
    paste(bake(() => box(26, 34.8, 21, 3.4, M("cream", T.weave, 0), 1, 1)));
    paste(bake(() => {
      for (const x of [39, 46]) ell(x, 36.2, 2.8, 2.1, M("cream", T.weave, 0.08), x < 42 ? 0.3 : -0.3);
      ell(42.4, 36.4, 1.9, 2, M("cream", null, 0.06));
      hair([[38, 36], [40.4, 36.4]], R.cream[4]);
      hair([[44.4, 36.4], [47, 36]], R.cream[4]);
    }));
    paste(bake(() => {
      ell(36, 20.4, 1.7, 1.9, M("gold", null, 0.04));
      dot(35.4, 19.8, WHITE, 2);
      hair([[36, 16.8], [36, 18.6]], R.gold[3]);
    }));
  }, 0);
  const red = R.red;

  function scene(f) {
    const ph = f / N * TAU, sw = Math.sin(ph) * 3.5, fl = Math.cos(ph * 2);
    blit(top);
    blit(bodice);
    const hemY = u => 61 + Math.sin(u * PI) * 3 + Math.sin(u * TAU * 3 + ph * 2) * 1.6;
    // 赤いスカート
    part(() => {
      const left = y => y < 44 ? 27 - (y - 35) * 8 / 9 : 19 - (y - 44) * (10 - sw) / 17;
      const right = y => y < 44 ? 45 + (y - 35) * 8 / 9 : 53 + (y - 44) * (10 + sw) / 17;
      scan(5, 35, 68, 66, (u, v, x, y) => {
        if (v < 35 || u < left(v) || u > right(v)) return 0;
        const q0 = (u - 9 - sw) / 54, hy = hemY(cl(q0, 0, 1));
        if (v > hy) return 0;
        const spread = 9 + (v - 35) * 0.8;
        const q = (u - 36 - sw * (v - 35) / 28) / spread;
        const w = Math.sin(q * 13 + Math.sin(ph) * 0.8);
        let k = 0.55 + w * 0.2 * cl((v - 35) / 10, 0.3, 1) - q * 0.14 + T.weave(u, v, x, y) - (v < 39 ? (39 - v) * 0.04 : 0);
        const d = hy - v;
        if (d < 0.8) k -= 0.14;
        if (d > 3.4 && d < 4.6) return pick(R.gold, 0.66 + w * 0.2, x, y);
        if (d > 1.6 && d < 2.6 && ((u - sw) % 3 + 3) % 3 < 1.2) return pick(R.gold, 0.72 + w * 0.14, x, y);
        return pick(red, k, x, y);
      });
    });
    // 白い前掛け
    part(() => {
      const s = sw * 0.8;
      poly([[28, 37], [44, 37], [50 + s, 54 + fl], [46 + s, 57], [41 + s, 55], [36 + s, 58], [31 + s, 55], [26 + s, 57], [22 + s, 54 - fl]], (nx, ny, nz, u, v, x, y) => {
        const t = cl((v - 37) / 20, 0, 1);
        const fold = Math.sin((u - 36 - s * t) * (1.6 - t * 0.9) + 0.6) * 0.09 * t;
        return pick(R.cream, lt(nx, ny, nz) - (u - 36) * 0.006 + 0.1 + fold + T.weave(u, v, x, y), x, y);
      }, 1.4);
      for (let x = 27; x <= 46; x += 3.8) {
        const px = x + sw * 0.7, py = 52;
        dot(px, py - 0.9, R.pink[7], 2); dot(px, py + 0.9, R.pink[7], 2);
        dot(px - 0.9, py, R.pink[9], 2); dot(px + 0.9, py, R.pink[9], 2);
        dot(px, py, R.gold[9], 2); dot(px + 1.9, py + 0.6, R.green[8], 2);
      }
    });
    blit(belt);
    part(() => {
      line([[42, 37.6], [42.6 + sw * 0.2, 42], [43 + sw * 0.4, 47]], 0.95, M("cream", null, 0.04));
      line([[43.4, 37.6], [45.4 + sw * 0.3, 41], [47 + sw * 0.5, 45]], 0.95, M("cream", null, -0.04));
    });
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 10) spark([10, 62, 16][k], [42, 40, 9][k], s > 2 && s < 7 ? 5 : 3);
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
return dirndl_dress_hi;
}
]);
