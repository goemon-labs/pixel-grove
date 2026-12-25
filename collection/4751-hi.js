window.pixelBatch("4751-hi",[
function(){
const mechanical_coin_bank_hi = (() => {
  // からくり貯金箱　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const lacquer = mat("08050d 16121f 2a2438 443a56 6a5e80 a89cc0", woodV(0.07));
  const top = mat("16121f 2a2438 443a56 6a5e80 8d82a8", woodV(0.06));
  const brass = mat("4a2a08 8a5412 c8861c f5bc32 ffe36a fff6b8", brushed(0.12));
  const fur = mat("7a2e0e 9c3c12 d2601c f58a24 ffb347 ffd98a fff0d0", grain(0.7, 0.14));
  const pink = mat("9c2f5c d0559e f7a0c4 ffd3e0");
  const chest = layer(() => {
    poly([[13, 30], [55, 30], [60.5, 38.5], [8, 38.5]], top, { v: 0.6 });
    line(14, 31, 54, 31, hex("9aa0bc"));
    line(12, 34, 57, 34, hex("2a2438"));
  });
  const front = layer(() => {
    box(8, 38, 53, 23, 1.5, lacquer, { v: 0.48, g: 0.45 });
    line(12, 44, 12, 56, hex("8d82a8"));
    for (const y of [38, 57.6]) { box(8, y, 53, 2.8, 0.6, brass, { v: 0.66, b: 0.9 }); }
    for (const x of [10, 55.5]) for (const y of [43, 52.5]) {
      box(x, y, 3.6, 3, 0.7, brass, { v: 0.62 });
      dot(x + 1.8, y + 1.5, hex("4a2a08"), 2);
      dot(x + 1.3, y + 1, hex("fff6b8"));
    }
    for (const x of [17, 51]) {
      ell(x, 49.5, 3.2, 3.2, brass, -0.15); ell(x, 49.5, 2, 2, lacquer);
      dot(x, 49.5, hex("f5bc32"), 2);
    }
  });
  const emblem = layer(() => {
    poly([[27, 49], [27.5, 40.5], [33, 45]], brass, { v: 0.6 });
    poly([[42.5, 49], [42, 40.5], [36.5, 45]], brass, { v: 0.5 });
    poly([[28.5, 46], [28.8, 42.5], [31, 45]], pink, { v: 0.6, b: 0 });
    poly([[41, 46], [40.7, 42.5], [38.5, 45]], pink, { v: 0.5, b: 0 });
    ell(34.8, 50, 8.2, 7.2, brass);
    ell(34.8, 53, 4, 3, brass, 0.18);
    poly([[33.6, 51], [36.2, 51], [34.9, 52.6]], hex("d02432"), { b: 0 });
    line(34.9, 52.6, 33, 54, hex("5e3220")); line(34.9, 52.6, 36.8, 54, hex("5e3220"));
    for (const d of [-1, 1]) for (const k of [0, 1.8]) line(34.9 + d * 4, 52 + k * 0.7, 34.9 + d * 10, 51 + k * 1.3, hex("fff6b8"));
  });
  const coin = layer(() => {
    ell(20, 29, 6.2, 4.7, brass);
    ell(20, 29, 4.4, 3.2, brass, -0.22);
    ell(20, 29, 3.3, 2.3, brass, 0.05);
    poly([[20, 27], [20.8, 28.6], [22.4, 29], [20.8, 29.6], [20, 31], [19.2, 29.6], [17.6, 29], [19.2, 28.6]], hex("fff6b8"), { b: 0 });
  });
  const paw = layer(() => {
    ell(44, 31, 7.4, 5.8, fur, 0.08);
    for (const k of [-4, 0, 4]) ell(44 + k, 34.6, 2.3, 2.1, fur, 0.14);
    for (const k of [-2, 2]) line(44 + k, 33.5, 44 + k, 36, hex("9c3c12"));
    ell(45, 30, 2.4, 1.8, pink);
    for (const [x, y] of [[41, 29], [43, 27], [46.4, 27.2]]) ell(x, y, 1.1, 0.9, pink);
  });

  function scene(t) {
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.12, 0.28) - ease(u, 0.68, 0.78);
    const reach = ease(u, 0.28, 0.42) - ease(u, 0.48, 0.66);
    const taken = u >= 0.47;
    blit(chest); blit(front); blit(emblem);
    const blink = u > 0.8 && u < 0.85;
    for (const x of [32, 37.8]) {
      live(() => {
        if (blink) line(x - 1, 48.5, x + 1, 48.5, hex("3d2018"), 2);
        else { ell(x, 48, 1.3, 1.9, hex("251728")); dot(x - 0.3, 46.9, WHITE, 2); }
      }, 0);
    }
    if (open > 0.05) live(() => {
      box(34, 31.6, 20, 4.6, 1.5, hex("0c0912"));
      line(35, 36, 53, 36, hex("6a5e80"));
    });
    const px = 44 - reach * 24, py = 33 - reach * 2;
    if (!taken) blit(coin);
    if (open > 0.3) {
      live(() => {
        seg(49, 34, px + 3, py - 3, 4.6, 4.1, (v, x, y, lx, ly, s) => col(fur, v - ((s % 6) < 1.8 ? 0.22 : 0), x, y, lx, ly));
      });
      blit(paw, px - 44, py - 33);
    }
    if (!taken && open > 0.3 && u > 0.36) blit(coin, 0, 2);
    if (taken && u < 0.66) blit(coin, px - 24, py - 27);
    const lift = open * 17;
    const hx = 56, hy = 34, ex = 35 + open * 6, ey = 34 - lift;
    live(() => {
      poly([[ex, ey - 5], [hx, hy - 6], [hx + 2, hy + 1], [ex, ey + 3]], lacquer, { v: 0.52, g: 0.4 });
      line(ex, ey - 3.8, hx, hy - 4.8, hex("9aa0bc"));
      line(ex, ey + 1.2, hx + 1, hy - 0.8, hex("f5bc32"), 2);
      ell((ex + hx) / 2, (ey + hy) / 2 - 2, 2.4, 1.6, brass);
    });
    if (u >= 0.82) {
      const d = ease(u, 0.82, 0.94);
      const hop = u > 0.94 ? sin(ease(u, 0.94, 1) * PI) * 3 : 0;
      blit(coin, 0, -17 + d * 17 - hop);
    }
    if (u > 0.93 || u < 0.08) spark(15, 22, u > 0.96 ? 7 : 4);
    if (u > 0.44 && u < 0.56) spark(px - 8, py - 7, 5);
    if (t < 0.15) spark(56, 44, 4);
    spark(22, 40, max(0, sin(t * TAU + 2)) * 4);
  }

  return play(scene);
})();
return mechanical_coin_bank_hi;
},
function(){
const bookmobile_hi = (() => {
  // 移動図書館バス　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const paint = mat("16265c 2c56b0 3f8be0 74c0f4 a4dcff e2f6ff", grain(0.12, 0.05), 0.04);
  const cream = mat("6f7393 9aa0bc c6cce0 eef1fa ffffff");
  const navy = mat("101a42 1d2f6e 2c56b0 3f8be0");
  const glass = mat("1d2f6e 2c56b0 74c0f4 bfe8ff ffffff");
  const wood = mat("24120c 3d2018 5e3220 87492a b26c3a d99a5c", woodV(0.09));
  const rubber = mat("07060c 16121f 2a2438 443a56 6a5e80", grain(0.6, 0.12));
  const chrome = mat("2a2438 6f7393 c6cce0 ffffff 9aa0bc eef1fa", brushed(0.12));
  const bus = layer(() => {
    poly([[8, 22], [10, 20], [50, 20], [55.5, 23.5], [58.8, 34], [62, 37.5], [62, 50], [60, 52.5], [8, 52.5], [6, 50], [6, 23.5]], paint, { v: 0.6, g: 0.42, b: 2 });
    line(10, 21.5, 49, 21.5, hex("e2f6ff"), 2);
    box(6, 44.6, 56, 3, 0.5, cream, { v: 0.75 });
    box(6, 48.6, 57.5, 4, 1, navy, { v: 0.55 });
    line(47, 24, 47, 44, hex("1d2f6e"));
    line(48, 24, 48, 44, hex("a4dcff"));
    box(49.5, 37.5, 4, 1.3, 0.5, chrome);
    for (let x = 9; x < 62; x += 5.6) dot(x, 46.1, hex("6f7393"), 2);
  });
  const cab = layer(() => {
    poly([[49, 25], [54, 25], [58.2, 35.2], [49, 35.2]], glass, { v: 0.52, g: 0.55 });
    line(50, 32.5, 53.5, 26, WHITE, 2); line(52.5, 34, 55.5, 28.5, hex("bfe8ff"));
    ell(60.3, 43.3, 1.9, 1.9, mat("c8861c f5bc32 ffe36a fff6b8 ffffff"), 0.12);
    box(6.2, 39.8, 2, 4.6, 0.5, mat("6e0f1e a3162a ec3d3c ff7a5c"));
    line(60, 47, 62.5, 47, hex("c6cce0"), 2);
  });
  const shelf = layer(() => {
    box(12, 25, 33, 20, 0.8, wood, { v: 0.55 });
    box(13.2, 26.2, 30.6, 17.6, 0.3, mat("160b08 24120c 3d2018 5e3220", woodV(0.08)), { v: 0.4, k: -0.3 });
    const cols = [
      "6e0f1e a3162a d02432 ff7a5c", "8a5412 f5bc32 ffe36a fff6b8", "123f33 1f6b45 329a52 a8e66e",
      "1d2f6e 2c56b0 3f8be0 bfe8ff", "8a3010 d2601c f58a24 ffd98a", "3c1450 6a2074 9c2f8c f7a0c4",
      "0f4a50 18787a 27a898 b8f2d4", "6a1a3e 9c2f5c d0559e ffd3e0"
    ].map(c => mat(c, grain(0.5, 0.1)));
    for (let row = 0; row < 2; row++) {
      let x = 13.6, k = row * 5;
      while (x < 42.5) {
        const w = min(43.6 - x, 1.8 + ((k * 7) % 5) * 0.34), h = 7.4 - ((k * 3) % 4) * 0.55;
        const base = 34.2 + row * 9.6, m = cols[(k * 3 + row) % cols.length];
        cylr(x, base - h, w - 0.25, h, m, { v: 0.08 });
        line(x + 0.2, base - h + 1.3, x + w - 0.5, base - h + 1.3, hex("fff6b8"));
        line(x + 0.2, base - h + 2.1, x + w - 0.5, base - h + 2.1, hex("c8861c"));
        line(x + 0.2, base - 1.2, x + w - 0.5, base - 1.2, hex("fff6b8"));
        x += w + (k % 5 === 3 ? 1.4 : 0); k++;
      }
      box(13.2, 34.2 + row * 9.6, 30.6, 1.5, 0.2, wood, { v: 0.75, b: 0.5 });
    }
  });
  const tire = layer(() => {
    ell(0 + 17, 53, 7.2, 7.2, rubber);
    ell(17, 53, 5.4, 5.4, rubber, -0.2);
    ell(17, 53, 4, 4, chrome, 0.08);
    ell(17, 53, 2.6, 2.6, mat("4a4a66 6f7393 9aa0bc c6cce0"));
  });
  const book = layer(() => {
    box(29, 29, 10.4, 13.4, 1, mat("6e0f1e a3162a d02432 ec3d3c ff7a5c", leather(0.12)), { v: 0.55 });
    line(31, 29.4, 31, 41.8, hex("6e0f1e"), 2);
    box(32.5, 31.5, 5.5, 3, 0.4, mat("8a5412 f5bc32 ffe36a fff6b8"), { v: 0.7 });
    box(32.2, 39.8, 7.2, 2, 0.2, cream, { v: 0.8, b: 0 });
    line(32.5, 40.8, 39, 40.8, hex("c6cce0"));
  });

  function scene(t) {
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.1, 0.32) - ease(u, 0.82, 0.96);
    const by = sin(t * TAU * 2) > 0.6 ? 1 : 0;
    blit(bus, 0, by); blit(cab, 0, by); blit(shelf, 0, by);
    const top = 25 + by;
    live(() => {
      if (open < 0.5) {
        const h = max(3, 20 * (1 - open * 1.8));
        box(12, top, 33, h, 0.8, paint, { v: 0.66, g: 0.35 });
        for (let y = top + h - 4; y > top + 1.5; y -= 4) line(13.5, y, 43.5, y, hex("3f8be0"));
        box(25, top + h - 2.4, 7, 1.4, 0.5, chrome);
      } else {
        const k = (open - 0.5) * 2, y = top - 3 - k * 8;
        poly([[12, top], [45, top], [48, y], [9, y]], paint, { v: 0.72, g: 0.35 });
        line(10.5, y + 1, 46.5, y + 1, WHITE);
        line(12, top - 0.4, 45, top - 0.4, hex("1d2f6e"), 2);
        for (const x of [19, 38]) line(x, y + 1.5, x, top - 1.5, hex("3f8be0"));
      }
    });
    if (open > 0.8) live(() => {
      seg(13.2, top + 0.5, 11.2, 16, 0.6, 0.6, chrome);
      seg(43.8, top + 0.5, 45.8, 16, 0.6, 0.6, chrome);
    });
    const j = clamp((u - 0.38) / 0.42, 0, 1);
    if (j > 0 && j < 1) {
      const x = 30 - sin(j * PI) * 4 - j * 6, y = 36 - sin(j * PI) * 22;
      xf(book, sin(j * TAU) * 0.5, 34.2, 35.7, 1, 1, x - 34.2, y - 35.7);
      if (j > 0.3 && j < 0.7) spark(x + 9, y - 6, 5);
    }
    for (const x of [0, 33]) {
      blit(tire, x, 0);
      live(() => {
        const a = t * TAU * 2;
        for (let k = 0; k < 4; k++) dot(17 + x + cos(a + k * PI / 2) * 1.8, 53 + sin(a + k * PI / 2) * 1.8, hex("2a2438"), 2);
        dot(17 + x, 53, WHITE, 2);
      }, 0);
    }
    spark(60.3, 43.3 + by, max(0, sin(t * TAU * 2)) * 4);
  }

  return play(scene);
})();
return bookmobile_hi;
},
function(){
const great_wall_tower_hi = (() => {
  // 長城の望楼　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const grass = mat("0a2a24 123f33 1f6b45 329a52 62c45a a8e66e", (x, y) => (vn(x * 0.5, y * 0.3) - 0.5) * 0.3 + (h2(x, y >> 1) - 0.5) * 0.2);
  // 目地と欠けのある石積み
  function masonry(colors, bw, bh) {
    const r = ramp(colors);
    return (v, x, y) => {
      const row = floor(y / bh), xx = x + (row & 1) * (bw >> 1) + floor(h2(row, 7) * 3), k = floor(xx / bw);
      let d = (h2(k, row) - 0.5) * 0.22 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.18;
      if (y % bh === 0 || xx % bw === 0) d -= 0.34;
      else if (y % bh === 1 || xx % bw === 1) d += 0.14;
      if (h2(x, y) > 0.965) d -= 0.2;
      return pick(r, v + d, x, y, 0.05);
    };
  }
  const lit = masonry("2a2438 4a4a66 6f7393 9aa0bc c6cce0 eef1fa", 11, 6);
  const dim = masonry("16121f 2a2438 4a4a66 6f7393 9aa0bc c6cce0", 9, 6);
  const ridge = layer(() => {
    poly([[5, 61], [5, 55], [14, 50], [22, 52], [30, 47], [42, 46], [50, 40], [57, 34], [62, 33], [62, 45], [56, 55], [50, 61]], grass, { v: 0.46, g: 0.5, b: 2 });
    for (const [x, y] of [[9, 57], [18, 55], [26, 58], [44, 56], [52, 50], [57, 44], [35, 59], [12, 54], [48, 55]]) {
      ell(x, y, 3.4, 2.3, grass, -0.12);
      ell(x - 0.8, y - 0.7, 1.8, 1.3, grass, 0.12);
    }
    for (let i = 0; i < 40; i++) {
      const x = 7 + h2(i, 3) * 46, y = 55 + h2(i, 9) * 5;
      line(x, y, x + (h2(i, 1) - 0.5), y - 1.4, hex("a8e66e"));
    }
  });
  function wall(pts) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, h0] = pts[i], [x1, y1, h1] = pts[i + 1];
      poly([[x0, y0], [x1 + 0.4, y1], [x1 + 0.4, y1 + h1], [x0, y0 + h0]], (y1 > y0 ? dim : lit), { v: 0.6, g: 0.2, k: 0.1 });
      line(x0, y0, x1, y1, hex("eef1fa"), 2);
      line(x0, y0 + 1.8, x1, y1 + 1.8, hex("2a2438"));
      const n = floor(abs(x1 - x0) / 4.6);
      for (let k = 0; k <= n; k++) {
        const x = x0 + k * 4.6, y = y0 + (y1 - y0) * (k * 4.6) / (x1 - x0);
        box(x, y - 3.2, 2.8, 3.4, 0.3, lit, { v: 0.66, b: 0.8 });
      }
    }
  }
  const walls = layer(() => {
    wall([[41, 39, 9], [48, 40, 9], [60, 28, 7]]);
    wall([[5, 47, 7], [13, 43, 9], [19, 46, 10], [27, 40, 10]]);
  });
  const tower = layer(() => {
    box(22, 25, 16.5, 25, 0.4, lit, { v: 0.62, g: 0.2 });
    box(38, 25, 7, 25, 0.4, dim, { v: 0.5, g: 0.2 });
    line(38, 25, 38, 49.6, hex("2a2438"));
    for (const x of [26, 33]) {
      box(x - 0.6, 29.4, 5.2, 8, 2.4, lit, { v: 0.85, b: 0.8 });
      box(x, 30.2, 4, 7, 2, hex("16121f"));
      line(x + 0.6, 33, x + 0.6, 36, hex("443a56"));
      box(x - 0.8, 37, 5.6, 1.6, 0.3, lit, { v: 0.9, b: 0.5 });
    }
    box(40.8, 30.5, 2.2, 6.5, 1, hex("16121f"));
    box(28.4, 40, 6.2, 10, 2.8, dim, { v: 0.45, b: 0.9 });
    box(29.3, 41, 4.4, 9, 2, mat("24120c 3d2018 5e3220 87492a b26c3a", woodV(0.12)), { v: 0.5 });
    line(31.5, 42, 31.5, 49.8, hex("24120c"));
    dot(32.6, 46, hex("f5bc32"), 2);
  });
  const crown = layer(() => {
    box(20, 21, 27, 4.2, 0.6, lit, { v: 0.66, g: 0.35 });
    line(20.5, 25, 46.5, 25, hex("2a2438"), 2);
    for (let x = 21; x < 45; x += 5) box(x, 24, 1.4, 2.4, 0.2, dim, { v: 0.45, b: 0.4 });
    for (let x = 20; x <= 43; x += 5.75) {
      box(x, 15.8, 3.9, 5.4, 0.3, x > 36 ? dim : lit, { v: 0.66, b: 0.9 });
      line(x, 15.8, x + 3.9, 15.8, hex("eef1fa"));
    }
  });
  const smoke = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa ffffff", grain(0.25, 0.2), 0.08);
  const flame = mat("a3162a ec3d3c f58a24 ffb347 ffe36a fff6b8", grain(0.3, 0.3));

  function scene(t) {
    blit(ridge); blit(walls); blit(tower); blit(crown);
    for (let k = 3; k >= 0; k--) {
      const q = (t * 2 + k / 4) % 1;
      const x = 33 + sin(q * 4 + k) * 2 + q * 11, y = 15 - q * 7;
      live(() => {
        ell(x, y, 2.4 + q * 2.4, 2 + q * 2, smoke, 0.04);
        ell(x - 1.6 - q, y + 0.8, 1.4 + q, 1.2 + q, smoke, -0.04);
      });
    }
    const fl = sin(t * TAU * 6), f2 = cos(t * TAU * 4);
    live(() => {
      poly([[29, 19], [29.6, 12 - fl], [32, 15.5], [34, 9.5 + fl], [36, 15], [38.4, 12.5 - f2], [38.6, 19]], flame, { v: 0.45, g: -0.5, b: 0 });
      poly([[31, 19], [32, 15.5 - f2], [33.5, 17], [34.5, 13.5 - fl], [36.6, 19]], flame, { v: 0.88, g: -0.2, b: 0 });
    });
    live(() => box(28.5, 18.4, 11, 2.6, 0.6, mat("16121f 3d2018 5e3220 87492a b26c3a", woodV(0.1))));
    for (let k = 0; k < 4; k++) {
      const q = (t * 3 + k * 0.27) % 1;
      live(() => dot(31 + k * 2.2 + sin(q * 6 + k), 13 - q * 8, q < 0.5 ? hex("ffe36a") : hex("f58a24"), 2), 0);
    }
    spark(14, 41, max(0, sin(t * TAU + 1)) * 4);
  }

  return play(scene);
})();
return great_wall_tower_hi;
},
function(){
const dahlia_bloom_hi = (() => {
  // ダリア　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const leaf = mat("0a2a24 123f33 1f6b45 329a52 62c45a a8e66e", grain(0.35, 0.18));
  const red = "3a0712 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a0";
  const mid = "5a0c14 a3162a d02432 ec3d3c f58a24 ffb347 ffe0a0";
  const orange = "6e1a0e a3360c d2601c f58a24 ffb347 ffd98a fff2c8";
  const cx = 34, cy = 33;
  const leaves = layer(() => {
    for (const d of [-1, 1]) {
      poly([[cx + d * 8, 50], [cx + d * 18, 45], [cx + d * 29, 56], [cx + d * 17, 62], [cx + d * 9, 58]], leaf, { v: d < 0 ? 0.62 : 0.45, g: 0.3, b: 1.6 });
      line(cx + d * 10, 51, cx + d * 27.5, 56, hex("a8e66e"));
      for (let k = 0; k < 4; k++) {
        const x = cx + d * (13 + k * 3.4), y = 52 + k * 1.1;
        line(x, y, x + d * 1.8, y - 3.4 + k * 0.4, hex("62c45a"));
        line(x, y, x + d * 1.4, y + 3.6 - k * 0.5, hex("62c45a"));
      }
    }
  });
  // [枚数, 長さ, 幅, 色, ずらし]
  const rings = [
    [18, 27, 4.7, red, 0], [15, 22.4, 4.5, mid, 0.5], [13, 17.6, 4, red, 0], [11, 13, 3.5, mid, 0.5], [8, 8.4, 3, orange, 0]
  ].map(([n, len, w, c, off], r) => layer(() => {
    const m = mat(c, grain(0.45, 0.07), 0.04);
    for (let k = 0; k < n; k++) {
      const a = (k + off) / n * TAU + r * 0.1;
      const ux = cos(a), uy = sin(a), nx = -uy, ny = ux;
      const light = -ux * 0.45 - uy * 0.65;
      const P = (l, s) => [cx + ux * l + nx * s, cy + uy * l + ny * s];
      live(() => {
        // 筒状の花弁：中心線で明暗が折れる
        area(cx - len - 1, cy - len - 1, cx + len + 1, cy + len + 1, (lx, ly, x, y) => {
          const l = (lx - cx) * ux + (ly - cy) * uy, s = (lx - cx) * nx + (ly - cy) * ny;
          const q = l / len;
          if (q < 0.2 || q > 1) return 0;
          const half = q < 0.7 ? w * (0.4 + 0.6 * (q - 0.2) / 0.5) : w * sqrt(max(0, 1 - ((q - 0.7) / 0.3) ** 2));
          if (abs(s) > half) return 0;
          const e = s / half;
          const side = (nx * -0.6 + ny * -0.8) * e;
          let v = 0.34 + q * 0.3 + light * 0.2 + side * 0.22;
          if (q > 0.42 && abs(e) < 0.45) v -= 0.2 - abs(e) * 0.25;
          if (abs(e) > 0.74) v += 0.1;
          return col(m, v, x, y, lx, ly);
        });
      }, hex("4a0914"));
    }
  }, hex("3a0712")));
  const core = layer(() => {
    const m = mat("6e0f1e d02432 f58a24 ffb347 ffd98a fff6b8");
    ell(cx, cy, 4.6, 4.6, m, -0.08);
    for (let i = 0; i < 22; i++) {
      const rr = sqrt(i / 22) * 3.9, a = i * 2.4;
      ell(cx + cos(a) * rr, cy + sin(a) * rr, 0.95, 0.95, m, 0.1 - rr * 0.03);
    }
  });

  function scene(t) {
    blit(leaves);
    rings.forEach((L, r) => {
      const len = [27, 22.4, 17.6, 13, 8.4][r];
      const wave = max(0, sin(t * TAU - (4 - r) * 0.2 * PI + PI * 0.7));
      const k = (len + wave * 2) / len;
      xf(L, 0, cx, cy, k, k, 0, 0);
    });
    blit(core);
    // 艶が斜めに走る
    const s = -20 + ((t + 0.35) % 1) * 120;
    const X = cx * Z + OX, Y = cy * Z + OY;
    for (let y = 14; y < 146; y++) for (let x = 14; x < 146; x++) {
      const i = y * S + x, c = fb[i];
      if (!c) continue;
      const v = (x + y) / Z - s;
      if (v >= 0 && v < 4 && (x - X) * (x - X) + (y - Y) * (y - Y) < 3600) fb[i] = mix(c, hex("fff2c8"), v > 1 && v < 3 ? 0.45 : 0.22);
    }
    spark(20, 19, max(0, sin(t * TAU)) * 7);
    spark(49, 45, max(0, -sin(t * TAU)) * 7);
  }

  return play(scene);
})();
return dahlia_bloom_hi;
},
function(){
const fondant_chocolat_hi = (() => {
  // フォンダンショコラ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const porcelain = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa ffffff");
  const cakeM = mat("1a0c08 3d2018 5e3220 74402a 87492a a8623a", (x, y) => (vn(x * 0.35, y * 0.35) - 0.5) * 0.28 + (h2(x, y) > 0.9 ? -0.2 : h2(x, y) < 0.06 ? 0.2 : 0));
  const crust = mat("2a140e 5e3220 87492a b26c3a d99a5c", (x, y) => (vn(x * 0.25, y * 0.4) - 0.5) * 0.35 + (h2(x, y) > 0.93 ? 0.18 : 0));
  const choco = mat("1a0804 3d2018 5e3220 87492a b26c3a f0c58c");
  const berry = mat("4a0712 a3162a d02432 ec3d3c ff7a5c ffd3e0");
  const silver = mat("2a2438 4a4a66 9aa0bc eef1fa c6cce0 ffffff", brushed(0.1));
  const plate = layer(() => {
    ell(33, 52, 28.5, 9.2, porcelain, 0.04);
    ell(33, 51.2, 25, 7.2, porcelain, -0.04);
    ell(33, 51, 21.5, 5.8, mat("9aa0bc c6cce0 eef1fa ffffff"), -0.2);
    for (let a = 0.2; a < PI - 0.1; a += 0.09) dot(33 + cos(a) * 26.6, 52 + sin(a) * 8, hex("f5bc32"));
  });
  const cake = layer(() => {
    poly([[18, 29], [46, 29], [50.4, 49.5], [45, 53], [32, 55], [19, 53], [13.6, 49.5]], (v, x, y, lx, ly) => {
      const n = clamp((lx - 32) / 18.4, -1, 1);
      const rib = sin(lx * 1.25 - (ly - 40) * n * 0.14);
      return col(cakeM, lt(n, -0.1, sqrt(1 - n * n)) * 0.85 + rib * 0.11, x, y, lx, ly);
    });
    ell(32, 29, 15.2, 6.7, crust, 0.04);
    ell(31, 28.4, 10, 4, crust, 0.1);
    path([[21, 28], [25, 31], [27, 29], [30, 32]], hex("3d2018"));
    path([[38, 26], [41, 28], [44, 27]], hex("3d2018"));
    for (let i = 0; i < 90; i++) {
      const a = h2(i, 1) * TAU, r = sqrt(h2(i, 2));
      dot(32 + cos(a) * r * 13.6, 28.6 + sin(a) * r * 5.6, h2(i, 3) > 0.5 ? WHITE : hex("f4dfa8"), h2(i, 4) > 0.82 ? 2 : 1);
    }
  });
  const cut = layer(() => {
    poly([[35, 35], [42, 32], [49.4, 36], [47.2, 47.4], [40, 49.4]], cakeM, { v: 0.36, k: -0.3 });
    poly([[37, 37], [43, 34.8], [47.2, 38], [45.2, 45.4], [40, 46.4]], crust, { v: 0.34, g: 0.3, b: 0 });
    ell(42, 40, 4, 4.4, choco, -0.12);
  });
  const fruit = layer(() => {
    live(() => {
      poly([[28, 23], [19.5, 18.6], [20.6, 25]], mat("123f33 1f6b45 329a52 62c45a a8e66e", grain(0.4, 0.14)), { v: 0.55 });
      line(21, 20.8, 27.5, 23, hex("a8e66e"));
    });
    live(() => ell(30, 22, 5.2, 5.2, berry), hex("3a0712"));
    live(() => ell(35.4, 24.2, 3.7, 3.7, berry, -0.05), hex("3a0712"));
    for (let i = 0; i < 9; i++) dot(27.5 + h2(i, 11) * 6, 19 + h2(i, 12) * 5, hex("ffd3e0"));
    ell(28.2, 20, 1.3, 1, mat("ffd3e0 ffffff"), 0.2);
    dot(34, 22.8, WHITE, 2);
    line(29.6, 17.4, 30.6, 14.8, hex("5e3220"), 2);
  });
  const spoon = layer(() => {
    seg(54, 27, 61, 12, 1.2, 2.3, silver, 0.05);
    ell(61, 12.4, 2.6, 2.8, silver);
    ell(52, 30, 4.6, 5.6, silver);
    ell(51.6, 30.6, 3.1, 4, silver, -0.24);
    line(50, 28.5, 50, 32, WHITE);
  });

  function scene(t) {
    const u = (t + 0.55) % 1;
    const dip = ease(u, 0.02, 0.3) - ease(u, 0.62, 0.9);
    const flow = ease(u, 0.2, 0.55) - ease(u, 0.86, 0.99);
    blit(plate); blit(cake); blit(cut);
    live(() => {
      const w = 3 + flow * 3;
      ell(44 + flow * 3, 52 + flow * 1.5, w + 2 + flow * 4, 2.5 + flow * 1.5, choco, -0.04);
      tube([[42, 39.5, 2.6], [42.6 + flow, 45, 2.4], [43 + flow, 49 + flow * 3, 2.2 + flow * 1.5]], choco);
      ell(43 + flow * 2, 51 + flow * 2, w, 1.8 + flow, choco, 0.02);
      line(40.8, 41, 41.6 + flow, 48 + flow * 2, hex("f0c58c"));
      line(41 + flow, 51.5 + flow, 44 + flow * 2, 50.6 + flow, hex("d99a5c"), 2);
      dot(41 + flow, 51.5 + flow, WHITE, 2);
      dot(46 + flow * 4, 53 + flow * 1.5, hex("f0c58c"), 2);
    });
    const q = (u * 3) % 1;
    if (flow > 0.3) live(() => ell(44.4, 40 + q * 9, 0.9, 1.4, choco, 0.25), 0);
    blit(fruit);
    const sx = -dip * 7, sy = dip * 7;
    blit(spoon, sx, sy);
    if (flow > 0.6) live(() => ell(51.2 + sx, 32 + sy, 2.8, 2.2, choco, 0.08));
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      const x = 39 + k * 6, y = 25 - p * 13;
      if (flow > 0.2) live(() => {
        for (let j = 0; j < 14; j++) dot(x + sin(j * 0.45 + p * 6) * 1.4, y - j * 0.45, p > 0.6 ? hex("c6cce0") : hex("eef1fa"), j > 3 && j < 11 ? 2 : 1);
      }, 0);
    }
    spark(20, 34, max(0, sin(t * TAU * 2)) * 4, WHITE);
    spark(27, 17, max(0, -sin(t * TAU)) * 7);
  }

  return play(scene);
})();
return fondant_chocolat_hi;
},
function(){
const naga_hi = (() => {
  // 蛇神ナーガ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const jade = "08282e 0f4a50 18787a 27a898 62d3b4 b8f2d4";
  const jr = ramp(jade);
  // うろこ模様の翡翠
  function scales(size, base) {
    return (v, x, y) => {
      const row = floor(y / size), xx = x + (row & 1) * (size >> 1);
      const dx = xx % size - (size - 1) / 2, dy = y % size;
      const e = dy + (dx * dx) / (size * 0.5);
      const d = e > size - 0.5 ? -0.24 : dy < 2 && abs(dx) < 1.5 ? 0.16 : (h2(floor(xx / size), row) - 0.5) * 0.1;
      return pick(jr, v + d + (base || 0), x, y, 0.05);
    };
  }
  const skin = scales(5);
  const gold = mat("4a2a08 8a5412 c8861c f5bc32 ffe36a fff6b8", brushed(0.1));
  const ruby = mat("3a0712 a3162a d02432 ec3d3c ff7a5c ffffff");
  const belly = mat("6a4a10 8a5412 c8861c f5bc32 ffe36a fff6b8", grain(0.4, 0.1));
  const tail = layer(() => {
    tube([[47, 55, 4], [55, 54, 3.4], [60, 50, 2.6], [61.5, 46, 2], [59, 42.5, 1]], skin);
  });
  function coil(cx, cy, rx, ry) {
    live(() => {
      ell(cx, cy, rx, ry, skin);
      area(cx - rx, cy, cx + rx, cy + ry, (lx, ly, x, y) => {
        const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
        if (nx * nx + ny * ny > 0.94 || ny < 0.18) return 0;
        const k = (lx + ly * 0.6) % 4;
        return col(belly, 0.82 - ny * 0.45 - nx * 0.25 - (k < 0.8 ? 0.34 : 0), x, y, lx, ly);
      });
    }, hex("08282e"));
  }
  const coils = layer(() => { coil(33, 55, 25, 7.2); coil(34, 47, 19, 6.2); });
  const neck = layer(() => {
    tube([[34, 47, 6.2], [34, 38, 6], [34, 29, 6]], skin);
  });
  const hx = 34, hy = 25;
  const hood = layer(() => {
    const P = [[hx - 7, hy + 17], [hx - 17, hy + 11], [hx - 25, hy + 3], [hx - 25.5, hy - 6], [hx - 18, hy - 14], [hx - 8, hy - 18], [hx + 8, hy - 18], [hx + 18, hy - 14], [hx + 25.5, hy - 6], [hx + 25, hy + 3], [hx + 17, hy + 11], [hx + 7, hy + 17]];
    poly(P, scales(4, -0.08), { v: 0.5, g: 0.35, b: 2.2, k: 0.3 });
    for (const [dx, dy] of [[-22.5, -3], [-17.5, -11], [-9, -15.5], [9, -15.5], [17.5, -11], [22.5, -3]]) {
      line(hx, hy + 11, hx + dx, hy + dy, hex("0f4a50"), 2);
      line(hx, hy + 10, hx + dx, hy + dy - 1, hex("62d3b4"));
    }
    for (let i = 1; i + 1 < P.length - 1; i++) line(P[i][0] * 0.97 + hx * 0.03, P[i][1] * 0.97 + hy * 0.03, P[i + 1][0] * 0.97 + hx * 0.03, P[i + 1][1] * 0.97 + hy * 0.03, hex("c8861c"));
  });
  const little = layer(() => {
    ell(34, 25, 4.7, 5.1, skin, 0.06);
    ell(34, 28, 2.7, 2.4, mat("18787a 27a898 62d3b4 b8f2d4 ffffff"));
    for (const d of [-1, 1]) {
      ell(34 + d * 2.1, 24.4, 1.25, 1.25, gold, 0.2);
      line(34 + d * 2.1, 23.8, 34 + d * 2.1, 25, hex("251728"), 2);
      line(34 + d * 0.8, 22.6, 34 + d * 3.6, 21.8, hex("08282e"));
      dot(34 + d * 1, 27.4, hex("0f4a50"));
    }
    ell(34, 21.6, 1, 1.1, ruby);
  });
  const plates = layer(() => {
    for (let k = 0; k < 6; k++) {
      const y = hy + 8 + k * 3.4;
      live(() => ell(34, y, 5.3 - k * 0.25, 2.1, belly), hex("6a4a10"));
    }
  });
  const head = layer(() => {
    ell(hx, hy, 9.3, 9.3, skin, 0.04);
    ell(hx, hy + 5.2, 6.6, 4.5, mat("0f4a50 27a898 62d3b4 b8f2d4 eef1fa", grain(0.5, 0.08)));
    for (const d of [-1, 1]) {
      line(hx + d * 1.4, hy - 2.4, hx + d * 6.6, hy - 3.8, hex("08282e"), 2);
      dot(hx + d * 1.8, hy + 3.8, hex("0f4a50"), 2);
      ell(hx + d * 7.6, hy + 2.4, 1.5, 1.5, gold);
      ell(hx + d * 7.6, hy + 4.8, 0.9, 1.2, ruby);
    }
    line(hx - 3.2, hy + 6.8, hx + 3.2, hy + 6.8, hex("0f4a50"));
    for (const d of [-2.2, 2.2]) line(hx + d, hy + 7.2, hx + d, hy + 8.6, WHITE, 2);
  });
  const crown = layer(() => {
    poly([[hx - 7.2, hy - 5.6], [hx - 6.4, hy - 12.4], [hx - 3, hy - 9.2], [hx, hy - 15.4], [hx + 3, hy - 9.2], [hx + 6.4, hy - 12.4], [hx + 7.2, hy - 5.6]], gold, { v: 0.62, g: 0.4, b: 0.9 });
    line(hx - 6.8, hy - 6.8, hx + 6.8, hy - 6.8, hex("8a5412"));
    ell(hx, hy - 8.6, 2.1, 2.4, ruby);
    for (const d of [-1, 1]) ell(hx + d * 4.4, hy - 7.8, 1, 1, mat("1d2f6e 3f8be0 bfe8ff ffffff"));
    dot(hx - 0.8, hy - 9.6, WHITE, 2);
  });

  function scene(t) {
    const sway = sin(t * TAU) * 2.2;
    const rowShift = y => rnd(sway * Z * clamp(((47 * Z + OY) - y) / (17 * Z), 0, 1));
    blit(tail); blit(coils);
    blit(neck, 0, 0, { sx: rowShift });
    blit(hood, sway, 0);
    const heads = [[-22, 0], [22, 0], [-17, -10], [17, -10], [-8, -15], [8, -15]];
    heads.forEach(([dx, dy], i) => {
      const bob = sin(t * TAU + i * 1.3) * 0.9;
      blit(little, dx + sway, dy + bob);
      if ((t * 2 + i / 6) % 1 < 0.15) live(() => {
        const x = hx + sway + dx, y = hy + dy + bob;
        line(x, y + 4.8, x, y + 6.4, hex("ec3d3c"), 2);
        line(x, y + 6.4, x - 1, y + 7.6, hex("ec3d3c")); line(x, y + 6.4, x + 1, y + 7.6, hex("ec3d3c"));
      }, 0);
    });
    blit(plates, 0, 0, { sx: rowShift });
    blit(head, sway, 0);
    const blink = t > 0.7 && t < 0.75;
    for (const d of [-1, 1]) {
      const ex = hx + sway + d * 4;
      live(() => {
        if (blink) line(ex - 1.6, hy, ex + 1.6, hy, hex("251728"), 2);
        else {
          ell(ex, hy - 0.2, 2, 1.7, gold, 0.18);
          line(ex, hy - 1.3, ex, hy + 1, hex("251728"), 2);
          dot(ex - 0.9, hy - 0.8, WHITE, 2);
        }
      }, hex("08282e"));
    }
    if (t % 0.5 < 0.2) live(() => {
      const x = hx + sway;
      line(x, hy + 7.6, x, hy + 11, hex("d02432"), 3);
      line(x, hy + 11, x - 1.6, hy + 13, hex("d02432"), 2); line(x, hy + 11, x + 1.6, hy + 13, hex("d02432"), 2);
    }, 0);
    blit(crown, sway, 0);
    spark(hx + sway + 1, hy - 14.5, max(0, sin(t * TAU * 2)) * 7);
    spark(14, 46, max(0, sin(t * TAU + 3)) * 5, hex("b8f2d4"));
    spark(hx + sway - 7.6, hy + 2, max(0, sin(t * TAU * 2 + 2)) * 4);
  }

  return play(scene);
})();
return naga_hi;
},
function(){
const bathrobe_hi = (() => {
  // ふわふわバスローブ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const towelC = "6f7393 9aa0bc c6cce0 dde1f0 eef1fa ffffff";
  const towel = mat(towelC, terry(0.13), 0.08);
  const towelIn = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa", terry(0.12), 0.08);
  const skin = mat("b0664a dc9670 f5bf94 ffe0c0", grain(0.3, 0.05));
  const blue = mat("1d2f6e 2c56b0 3f8be0 74c0f4 bfe8ff", weave(0.07));
  const edgeCol = hex("4a4a66");
  const sleeves = layer(() => {
    for (const d of [-1, 1]) {
      const x = v => 34 + d * v * 0.9;
      live(() => {
        poly([[x(10), 17], [x(18), 21], [x(23), 30], [x(26), 41], [x(27), 46], [x(18), 49], [x(14), 40], [x(12), 32]], towel, { v: d < 0 ? 0.68 : 0.46, g: 0.3, b: 2.6, k: 0.25 });
        line(x(16), 27, x(21), 40, hex("9aa0bc"), 2);
        line(x(13), 30, x(17), 35, hex("c6cce0"), 2);
      }, edgeCol);
      live(() => {
        poly([[x(17), 43], [x(27), 40], [x(28.4), 46], [x(18), 50]], towel, { v: d < 0 ? 0.76 : 0.56, g: 0.2, b: 1.4 });
        line(x(17.6), 45.4, x(27.6), 42.4, hex("9aa0bc"));
      }, edgeCol);
    }
  });
  const body = layer(() => {
    poly([[23, 15], [45, 15], [49, 20], [47, 37], [49, 47], [51, 57], [43, 59], [34, 57], [25, 59], [17, 57], [19, 47], [21, 37], [19, 20]], (v, x, y, lx, ly) => {
      const n = clamp((lx - 34) / 16, -1, 1);
      let s = lt(n * 0.8, -0.1, sqrt(1 - n * n * 0.64)) * 0.6 + 0.3;
      if (ly > 40) s += sin((lx - 34) * 0.75 + (ly - 40) * 0.04 * (lx - 34)) * 0.13 * min(1, (ly - 40) / 8);
      return col(towel, s, x, y, lx, ly);
    });
    path([[30, 44], [28.6, 50], [27, 56]], hex("9aa0bc"), 2);
    path([[40, 44], [42, 50], [44, 55]], hex("9aa0bc"), 2);
    path([[36, 42], [36.4, 57]], hex("9aa0bc"));
    path([[18.4, 55], [25, 57], [34, 55], [43, 57], [50, 55]], hex("9aa0bc"));
    poly([[27, 14], [41, 14], [34, 33]], skin, { v: 0.62, g: 0.45, b: 0.6 });
    path([[30, 18], [33.4, 20]], hex("dc9670")); path([[38, 18], [34.8, 20]], hex("dc9670"));
    live(() => {
      poly([[22, 16], [28, 12], [31, 22], [39, 33], [36, 38], [27, 28]], towel, { v: 0.76, g: 0.2, b: 1.6 });
      path([[27.6, 15], [29.6, 22.6], [36.8, 34]], hex("9aa0bc"));
    }, edgeCol);
    live(() => {
      poly([[46, 16], [40, 12], [37, 22], [27, 35], [31, 39], [42, 28]], towel, { v: 0.62, g: 0.2, b: 1.6 });
      path([[40.6, 15], [38.4, 22.6], [29.6, 35.4]], hex("9aa0bc"));
    }, edgeCol);
    live(() => {
      box(39, 46.5, 8.4, 8, 1.2, towel, { v: 0.72, g: 0.2 });
      box(39, 46.5, 8.4, 2.2, 0.6, towel, { v: 0.9, b: 0.6 });
      path([[40.2, 49.6], [40.2, 53], [46, 53], [46, 49.6]], hex("9aa0bc"));
    }, edgeCol);
  });
  const belt = layer(() => {
    box(21, 36, 27, 6, 0.8, blue, { v: 0.55, g: 0.45 });
    line(21.6, 37.6, 47.4, 37.6, hex("bfe8ff")); line(21.6, 40.4, 47.4, 40.4, hex("2c56b0"));
  });
  const knot = layer(() => {
    live(() => ell(23.6, 37, 4.7, 3.1, blue, 0.02));
    live(() => ell(33, 37, 4.7, 3.1, blue, -0.04));
    path([[20.4, 37], [26, 37.6]], hex("2c56b0")); path([[30.6, 37.6], [36, 37]], hex("2c56b0"));
    live(() => ell(28.3, 38.8, 3.1, 3.7, blue, 0.06));
  });

  function scene(t) {
    const sw = sin(t * TAU) * 1.6;
    const shift = y => rnd(sw * Z * clamp(((y - OY) / Z - 24) / 30, 0, 1));
    blit(sleeves, 0, 0, { sx: shift });
    blit(body, 0, 0, { sx: shift });
    blit(belt);
    const k = sin(t * TAU - 1) * 2.5;
    live(() => {
      tube([[27, 40, 2.2], [26 + k * 0.4, 47, 2.4], [24 + k, 55, 2.6]], blue);
      for (const d of [-1.4, 0, 1.4]) line(24 + k + d, 56.6, 24 + k + d * 1.2, 59.6, hex(d ? "3f8be0" : "74c0f4"), 2);
    });
    live(() => {
      tube([[29, 40, 2.2], [31 + k * 0.7, 51, 2.4]], blue, -0.04);
      for (const d of [-1.3, 0, 1.3]) line(31 + k * 0.7 + d, 52.6, 31 + k * 0.7 + d * 1.3, 55.4, hex(d ? "3f8be0" : "74c0f4"), 2);
    });
    blit(knot);
    const steam = mat("9aa0bc c6cce0 eef1fa ffffff", grain(0.3, 0.14), 0.1);
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = [13, 55, 50][i] + sin(q * 6 + i) * 2, y = [22, 23, 14][i] - q * 9;
      if (q < 0.85) live(() => {
        ell(x, y, 2.8 - q, 2.4 - q * 0.8, steam, 0.12);
        ell(x + 1.5, y - 2.5, 1.7 - q, 1.7 - q, steam, 0.18);
      }, hex("6f7393"));
    }
    spark(45, 24, max(0, sin(t * TAU)) * 5);
  }

  return play(scene);
})();
return bathrobe_hi;
},
function(){
const horned_lizard_hi = (() => {
  // ツノトカゲ　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const hideC = "3d2a14 6a4a28 8a6a3e b89458 dcbc7c f4dfa8 fff0c8";
  const hide = mat(hideC, (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.26 + (h2(x, y) > 0.9 ? 0.18 : h2(x, y) < 0.08 ? -0.18 : 0));
  const horn = mat("5e3220 87492a b26c3a d99a5c f0c58c fff0d4", woodV(0.07));
  const spot = mat("24120c 3d2018 5e3220 87492a b26c3a", grain(0.6, 0.14));
  const sandM = mat("5e3a1c 8a6a3e b89458 d4ac6c ecd294 fff0c8", (x, y) => (vn(x * 0.12, y * 0.3) - 0.5) * 0.2 + (h2(x, y) > 0.86 ? 0.2 : h2(x, y) < 0.14 ? -0.22 : 0));
  const deep = hex("3d2018");
  const tailBack = layer(() => {
    tube([[18, 40, 4.6], [12, 41, 3], [6, 45, 1]], hide);
    for (const x of [8, 11, 14]) poly([[x - 1, 42.5 - (x - 8) * 0.55], [x - 0.6, 39.6 - (x - 8) * 0.55], [x + 1.6, 42 - (x - 8) * 0.55]], horn, { v: 0.6 });
    for (const x of [21, 41]) live(() => {
      tube([[x, 43, 3.2], [x - 5, 49.5, 2]], hide, -0.14);
      for (const d of [-3, -1, 1]) line(x - 5, 49.5, x - 5 + d, 52, hex("b89458"), 2);
    }, deep);
  });
  const trunk = layer(() => {
    for (const [x, y] of [[14, 32], [20, 27], [27, 24.4], [34, 24.2], [40, 27]]) live(() => {
      poly([[x - 3.2, y + 6], [x - 1, y - 3.4], [x + 4.2, y + 4]], horn, { v: 0.58, g: 0.4, b: 0.9 });
      line(x - 0.8, y - 2.2, x + 0.2, y + 3, hex("fff0d4"));
    }, deep);
    live(() => {
      ell(28, 38, 18.2, 12.2, hide);
      for (const [x, y] of [[19, 34], [28, 32], [36, 34], [23, 39.5], [32, 39.5], [16.5, 41]]) {
        ell(x, y, 2.7, 1.9, spot);
        ell(x - 0.4, y - 2.1, 1.3, 1.1, horn, 0.1);
        dot(x - 0.8, y - 2.5, hex("fff0d4"), 2);
      }
      for (let i = 0; i < 46; i++) {
        const x = 12.5 + h2(i, 5) * 31, y = 29 + h2(i, 6) * 16;
        if (((x - 28) / 17) ** 2 + ((y - 38) / 11) ** 2 < 1) { dot(x, y, hex("f4dfa8"), 2); dot(x + 0.5, y + 0.6, hex("6a4a28")); }
      }
      for (let x = 13; x <= 43; x += 3.4) poly([[x - 1.8, 45], [x + 1.8, 45], [x, 49.4]], horn, { v: 0.66, b: 0.6 });
    }, deep);
  });
  const head = layer(() => {
    const spike = (a, b, c) => live(() => {
      poly([a, b, c], horn, { v: 0.62, g: 0.35, b: 1 });
      line(b[0], b[1], (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, hex("fff0d4"));
    }, deep);
    spike([41, 29], [33, 17], [47, 27]);
    spike([47, 27], [44, 13], [53, 28]);
    spike([53, 28], [57.4, 17], [56, 31]);
    live(() => {
      poly([[39, 30], [46, 26], [55, 29], [63, 38], [61, 42], [53, 46], [42, 45], [37, 38]], hide, { v: 0.6, g: 0.4, b: 2.4, k: 0.3 });
      path([[49, 42], [55, 41.4], [61.4, 39.6]], deep, 2);
      path([[50, 43.6], [56, 43], [60, 41.6]], hex("f4dfa8"));
      dot(60.2, 37, deep, 2);
      for (const [x, y] of [[43, 29], [46, 41], [57, 35], [41, 36], [52, 27.6]]) { ell(x, y, 1.2, 1, horn, 0.08); }
    }, deep);
    spike([40, 43], [34, 49.4], [46, 45]);
    spike([43, 45], [41.5, 50], [49, 45.4]);
  });
  const feet = layer(() => {
    for (const x of [23, 45]) live(() => {
      tube([[x, 43.5, 3.6], [x + 2.6, 49, 3], [x + 4, 52, 2.4]], hide, 0.04);
      for (const d of [-1, 2, 5]) { line(x + 4, 52, x + 3 + d, 55, hex("dcbc7c"), 2); dot(x + 3 + d, 55.4, deep); }
    }, deep);
  });

  function scene(t) {
    const u = (t + 0.1) % 1;
    const bury = ease(u, 0.3, 0.55) - ease(u, 0.8, 0.97);
    const wig = bury > 0.02 && u < 0.62 ? sin(t * TAU * 8) * 1.4 : 0;
    const oy = bury * 6, ox = wig;
    blit(tailBack, ox, oy); blit(trunk, ox, oy); blit(head, ox, oy);
    const blink = (u > 0.62 && u < 0.68) || (u > 0.72 && u < 0.76);
    live(() => {
      ell(50 + ox, 34 + oy, 4.2, 4.2, mat(blink ? "8a6a3e b89458 dcbc7c f4dfa8" : "8a5412 c8861c f5bc32 ffe36a fff6b8"));
      if (blink) line(47 + ox, 34.6 + oy, 53 + ox, 34.6 + oy, deep, 2);
      else {
        ell(50.8 + ox, 34 + oy, 1.5, 2.8, hex("16121f"));
        dot(49.8 + ox, 32.6 + oy, WHITE, 3); dot(52 + ox, 35.6 + oy, hex("fff6b8"));
      }
      line(46 + ox, 30.4 + oy, 54 + ox, 29.8 + oy, hex("5e3220"), 2);
    }, deep);
    blit(feet, ox, oy);
    const h = 53 - bury * 8;
    live(() => {
      poly([[5, 60], [7, 56], [14, h + 1], [22, h + 3], [30, h - 1], [40, h + 2], [48, h], [56, 54 - bury * 3], [62, 58], [61, 61], [6, 61]], sandM, { v: 0.6, g: 0.45, b: 1.8, k: 0.26 });
      path([[11, h + 4.5], [18, h + 3.6], [24, h + 5]], hex("fff0c8"));
      path([[36, h + 5], [44, h + 3.6], [50, h + 4.4]], hex("fff0c8"));
    }, hex("5e3a1c"));
    if (wig !== 0) for (let i = 0; i < 9; i++) {
      const q = (t * 8 + i / 9) % 1;
      const x = 9 + i * 6 + sin(i) * 3, y = h - 1 - sin(q * PI) * 6;
      live(() => ell(x, y, 1.1, 1, sandM, 0.14), hex("5e3a1c"));
    }
    spark(57, 22, max(0, sin(t * TAU + 2.4)) * 5);
  }

  return play(scene);
})();
return horned_lizard_hi;
},
function(){
const turkish_delight_hi = (() => {
  // ロクム菓子　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const silver = mat("2a2438 4a4a66 9aa0bc c6cce0 ffffff 9aa0bc eef1fa", brushed(0.1));
  const tray = layer(() => {
    ell(34, 50, 29.2, 11.2, silver, -0.04);
    ell(34, 48.2, 27.2, 9.6, silver, 0.08);
    ell(34, 48.2, 22, 7, mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa", brushed(0.14)), -0.06);
    for (let a = 0; a < 24; a++) {
      const x = 34 + cos(a / 24 * TAU) * 25, y = 48.3 + sin(a / 24 * TAU) * 8.3;
      ell(x, y, 0.9, 0.7, silver, a % 2 ? 0.3 : -0.2);
    }
    for (let i = 0; i < 80; i++) {
      const a = h2(i, 31) * TAU, r = sqrt(h2(i, 32));
      dot(34 + cos(a) * r * 21, 49 + sin(a) * r * 6.5, i % 3 ? WHITE : hex("eef1fa"), h2(i, 33) > 0.85 ? 2 : 1);
    }
  });
  const kinds = {
    pink: ["9c2f5c d0559e f7a0c4 ffd3e0", "6a1a3e"],
    gold: ["c8861c f5bc32 ffe36a fff6b8", "8a5412"],
    green: ["1f6b45 329a52 62c45a a8e66e dcf8b0", "123f33"]
  };
  function cube(x, y, kind, k) {
    const [c, e] = kinds[kind];
    const cs = c.split(" ");
    const face = mat(c, grain(0.22, 0.14), 0.08), dark = mat(e + " " + cs.slice(0, 3).join(" "), grain(0.22, 0.14), 0.08);
    return layer(() => {
      poly([[x, y + 5], [x + 5, y], [x + 16, y], [x + 11, y + 5]], face, { v: 0.86, g: 0.2, b: 0.8 });
      poly([[x + 11, y + 5], [x + 16, y], [x + 16, y + 10], [x + 11, y + 15]], dark, { v: 0.52, g: 0.35, b: 0.8 });
      // 透ける光：中心がほんのり明るい
      area(x, y + 5, x + 11, y + 15, (lx, ly, px, py) => {
        if (lx >= x + 11 || ly >= y + 15 || lx < x || ly < y + 5) return 0;
        const d = hypot((lx - x - 6.2) / 5.5, (ly - y - 11) / 4.6);
        const edge = min(lx - x, ly - y - 5) < 1 ? 0.2 : min(x + 11 - lx, y + 15 - ly) < 1.2 ? -0.16 : 0;
        return col(face, 0.48 + max(0, 1 - d) * 0.42 + edge, px, py, lx, ly);
      });
      line(x + 0.6, y + 5.2, x + 10.6, y + 5.2, WHITE);
      line(x + 11, y + 5.4, x + 11, y + 14.6, hex(cs[cs.length - 1]));
      // 粉砂糖
      for (let i = 0; i < 70; i++) {
        const a = h2(i, k * 7 + 1), b = h2(i, k * 7 + 2);
        const px = i < 34 ? x + 1 + a * 9 + (1 - b) * 5 : x + 0.6 + a * 15;
        const py = i < 34 ? y + 0.5 + b * 4.2 : y + 4 + b * b * 8 - (a > 0.75 ? 3 : 0);
        dot(px, py, i % 4 ? WHITE : hex("eef1fa"), h2(i, k + 40) > 0.82 ? 2 : 1);
      }
    }, hex(e));
  }
  const cubes = [[13, 34, "pink", 0], [41, 34, "gold", 1], [27, 37, "green", 2], [20, 23, "gold", 3], [35, 23, "pink", 4], [28, 12, "green", 5]]
    .map(([x, y, kind, k]) => ({ x, y, k, L: cube(x, y, kind, k) }));

  function scene(t) {
    blit(tray);
    for (const { x, y, k, L } of cubes) {
      const q = (t * 2 - k / 6 + 2) % 1;
      const hop = q < 0.25 ? sin(q * 4 * PI) * 2.5 : 0;
      const bx = L.bb[0] + L.bb[1] * 0.7;
      blit(L, 0, -hop, q < 0.42 ? { band: bx + q / 0.42 * 56 - 6 } : null);
      if (q > 0.05 && q < 0.3) spark(x + 3, y + 8 - hop, q > 0.12 && q < 0.22 ? 7 : 4, hex("fff6b8"));
    }
    spark(10, 49, max(0, sin(t * TAU * 2)) * 5);
    spark(58, 44, max(0, sin(t * TAU * 2 + 3)) * 4);
  }

  return play(scene);
})();
return turkish_delight_hi;
},
function(){
const tobi_worker_hi = (() => {
  // 鳶職人　12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), pool = [new Uint32Array(S * S), new Uint32Array(S * S)];
  let depth = 0;
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const sqrt = Math.sqrt, hypot = Math.hypot, floor = Math.floor, rnd = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const pack = (r, g2, b) => (0xff000000 | (r & 255) | ((g2 & 255) << 8) | ((b & 255) << 16)) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack(r0 + ((b & 255) - r0) * t + 0.5, g0 + (((b >> 8) & 255) - g0) * t + 0.5, b0 + (((b >> 16) & 255) - b0) * t + 0.5);
  }
  const WHITE = hex("ffffff");
  function ramp(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = i / 21 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 素材の質感
  const grain = (s, a) => (x, y) => (vn(x * s, y * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.35;
  const weave = a => (x, y) => (((x + y) & 3) < 2 ? a : -a) * (((x - y) & 3) < 2 ? 1 : 0.35);
  const terry = a => (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * a * 2 + (((x + (y >> 1)) % 3 === 0 && y % 3 === 0) ? -a : 0);
  const woodV = a => (x, y) => sin(x * 0.85 + vn(x * 0.09, y * 0.035) * 9) * a + (h2(x, y >> 3) - 0.5) * a;
  const leather = a => (x, y) => (abs(vn(x * 0.42, y * 0.42) - 0.5) < 0.07 ? -a : (vn(x * 0.42 - 0.3, y * 0.42 - 0.3) - 0.5) * a);
  const brushed = a => (x, y) => (h2((x + y) >> 4, x - y) - 0.5) * a;
  const mat = (colors, tex, d) => ({ r: ramp(colors), t: tex, d: d === undefined ? 0.05 : d });
  function col(m, v, x, y, lx, ly) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, x, y, lx, ly);
    return pick(m.r, m.t ? v + m.t(x, y, lx, ly) : v, x, y, m.d);
  }
  const lt = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.2, 0, 1);

  let Z = S / 68, OX = 0, OY = 0, g = fb;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  function fit(k, dx, dy) { Z = S / 68 * k; OX = (S - 68 * Z) / 2 + dx * Z; OY = (S - 68 * Z) / 2 + dy * Z; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor(x0 * Z + OX)), xb = min(S - 2, Math.ceil(x1 * Z + OX));
    const ya = max(1, floor(y0 * Z + OY)), yb = min(S - 2, Math.ceil(y1 * Z + OY));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (c) put(x, y, c);
    }
  }
  // 球面の陰影をもつ楕円
  function ell(cx, cy, rx, ry, m, bias) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : col(m, lt(nx, ny, sqrt(1 - d)) + (bias || 0), x, y, lx, ly);
    });
  }
  // 面取りつきの多角形（v:基準の明るさ g:面の階調 b:面取り幅 k:面取りの強さ）
  function poly(p, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.1 : o.b, bk = o.k === undefined ? 0.28 : o.k;
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ex = 0, ey = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi, t = clamp(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const qx = xi + t * dx - lx, qy = yi + t * dy - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = qx; ey = qy; }
      }
      if (!inside) return 0;
      let v = base + ((mx - lx) / w * 0.6 + (my - ly) / h * 0.8) * gr;
      const d = sqrt(best);
      if (d < bw && d > 0) v += (-0.6 * ex - 0.8 * ey) / d * bk * (1 - d / bw);
      return col(m, v, x, y, lx, ly);
    });
  }
  // 角丸の箱
  function box(x0, y0, w, h, r, m, o) {
    o = o || {};
    const base = o.v === undefined ? 0.55 : o.v, gr = o.g === undefined ? 0.3 : o.g;
    const bw = o.b === undefined ? 1.2 : o.b, bk = o.k === undefined ? 0.3 : o.k;
    const cx = x0 + w / 2, cy = y0 + h / 2;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = abs(dx) - w / 2 + r, qy = abs(dy) - h / 2 + r;
      const sd = hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let v = base - (dx / w * 0.6 + dy / h * 0.8) * gr;
      if (-sd < bw) {
        let nx = max(qx, 0), ny = max(qy, 0);
        if (!nx && !ny) { if (qx > qy) nx = 1; else ny = 1; }
        const l = hypot(nx, ny) || 1;
        v += (-0.6 * nx * (dx < 0 ? -1 : 1) - 0.8 * ny * (dy < 0 ? -1 : 1)) / l * bk * (1 + sd / bw);
      }
      return col(m, v, x, y, lx, ly);
    });
  }
  // 左に光が当たる縦向きの円柱
  function cylr(x0, y0, w, h, m, o) {
    o = o || {};
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx > x0 + w || ly < y0 || ly > y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return col(m, lt(n, -0.15, sqrt(max(0, 1 - n * n))) + (o.v || 0), x, y, lx, ly);
    });
  }
  // 太さの変わる曲がった管。pts=[[x,y,r],...]  m が関数なら (v,x,y,lx,ly,長さ位置,左右)
  const zb = new Float32Array(S * S);
  function tube(pts, m, bias) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = min(a, q[0] - q[2]); e = max(e, q[0] + q[2]); b = min(b, q[1] - q[2]); f = max(f, q[1] + q[2]); }
    area(a, b, e, f, (lx, ly, x, y) => { zb[y * S + x] = 9; return 0; });
    let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = sqrt(l2), R = max(r0, r1), start = len;
      area(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, s = hypot(px, py) / r;
        if (s > 1 || s >= zb[y * S + x]) return 0;
        zb[y * S + x] = s;
        const v = lt(px / r, py / r, sqrt(1 - s * s)) + (bias || 0);
        if (typeof m === "function") return m(v, x, y, lx, ly, start + t * l, (dx * py - dy * px) / l / r);
        return col(m, v, x, y, lx, ly);
      });
      len += l;
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, m, bias) => tube([[x0, y0, r0], [x1, y1, r1]], m, bias);
  function bez(p0, p1, p2, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 画素幅 w の線と点
  function dot(lx, ly, c, w) {
    w = w || 1;
    const x = rnd(lx * Z + OX - w / 2), y = rnd(ly * Z + OY - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z) || 1;
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function begin() { bx0 = by0 = S; bx1 = by1 = -1; }
  function composite(dst, src, edgeMap, edge) {
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) for (let x = bx0 - 1; x <= bx1 + 1; x++) {
      const i = y * S + x, c = src[i];
      if (c) { if (dst) dst[i] = c; continue; }
      if (edge === 0) continue;
      const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
      if (!n) continue;
      const e = edge === undefined ? ink(n, 0.3) : edge;
      if (edgeMap) edgeMap[i] = e; else if (dst[i]) dst[i] = e;
    }
  }
  // 部品用の下書きに描き、終わったら done で取り出して消す（入れ子にできる）
  function sketch(fn, done) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, scr = pool[depth++];
    begin(); g = scr; fn(); g = prev; depth--;
    done(scr, prev);
    for (let y = by0; y <= by1; y++) scr.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = min(a, bx0 - 1); by0 = min(b, by0 - 1); bx1 = max(c, bx1 < 0 ? -1 : bx1 + 1); by1 = max(d, by1 < 0 ? -1 : by1 + 1);
  }
  // 毎コマ描く部品（輪郭つき）
  function live(fn, edge) { sketch(fn, (scr, prev) => composite(prev, scr, null, edge)); }
  // 一度だけ描いて使い回す部品
  function layer(fn, edge) {
    const d = new Uint32Array(S * S), e = new Uint32Array(S * S), list = [], elist = [];
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    sketch(fn, scr => {
      composite(d, scr, e, edge);
      for (let y = max(0, by0 - 1); y <= min(S - 1, by1 + 1); y++) for (let x = max(0, bx0 - 1); x <= min(S - 1, bx1 + 1); x++) {
        const i = y * S + x;
        if (d[i]) list.push(i); else if (e[i]) elist.push(i); else continue;
        x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
    });
    return { d, e, list: Int32Array.from(list), elist: Int32Array.from(elist), bb: [x0, y0, x1, y1] };
  }
  // 平行移動で重ねる（dx,dy は設計座標。o.sx(行)/o.sy(列)で画素ずらし、o.band で艶の帯）
  function blit(L, dx, dy, o) {
    const tx = rnd((dx || 0) * Z), ty = rnd((dy || 0) * Z);
    const sx = o && o.sx, sy = o && o.sy, band = o && o.band !== undefined ? o.band : null;
    for (let pass = 0; pass < 2; pass++) {
      const list = pass ? L.list : L.elist, src = pass ? L.d : L.e;
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        let x = i % S, y = (i / S) | 0, c = src[i];
        const ox = x, oy = y;
        x += tx + (sx ? sx(oy) : 0); y += ty + (sy ? sy(ox) : 0);
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        const j = y * S + x;
        if (!pass) { if (fb[j]) fb[j] = c; continue; }
        if (band !== null) { const d = abs(ox + oy * 0.7 - band); if (d < 7) c = mix(c, WHITE, d < 3 ? 0.45 : 0.2); }
        fb[j] = c;
      }
    }
  }
  // 回転・拡大して重ねる
  function xf(L, a, cx, cy, kx, ky, dx, dy) {
    const px = cx * Z + OX, py = cy * Z + OY, tx = (dx || 0) * Z, ty = (dy || 0) * Z, ca = cos(a), sa = sin(a), bb = L.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? bb[2] + 1 : bb[0]) - px) * kx, v = ((k & 2 ? bb[3] + 1 : bb[1]) - py) * ky;
      const x = px + tx + u * ca - v * sa, y = py + ty + u * sa + v * ca;
      x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
    }
    for (let y = max(1, floor(y0)); y <= min(S - 2, Math.ceil(y1)); y++) for (let x = max(1, floor(x0)); x <= min(S - 2, Math.ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
      const qx = floor(px + (u * ca + v * sa) / kx), qy = floor(py + (v * ca - u * sa) / ky);
      if (qx < bb[0] || qx > bb[2] || qy < bb[1] || qy > bb[3]) continue;
      const s = qy * S + qx, j = y * S + x;
      if (L.d[s]) fb[j] = L.d[s]; else if (L.e[s] && fb[j]) fb[j] = L.e[s];
    }
  }
  const post = [];
  const GOLD = hex("ffe27a");
  function spark(lx, ly, r, c) { if (r >= 2) post.push([rnd(lx * Z + OX), rnd(ly * Z + OY), rnd(r), c || GOLD]); }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = fb[i];
      if (c) { data[i] = c; continue; }
      let n;
      if ((n = fb[i - S])) data[i] = ink(n, 0.18);
      else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.22);
      else if ((n = fb[i + S])) data[i] = ink(n, 0.28);
    }
    for (const [x, y, r, c] of post) {
      plot(x, y, WHITE);
      plot(x - 1, y - 1, c); plot(x + 1, y - 1, c); plot(x - 1, y + 1, c); plot(x + 1, y + 1, c);
      for (let k = 1; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        plot(x - k, y, q); plot(x + k, y, q); plot(x, y - k, q); plot(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const play = scene => function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    fb.fill(0); post.length = 0; g = fb;
    scene(f / N, f);
    finish();
    return canvas;
  };

  const steel = mat("16121f 2a2438 4a4a66 6f7393 9aa0bc c6cce0", brushed(0.18));
  const navy = mat("101a42 1d2f6e 2c56b0 3f8be0 74c0f4", weave(0.07));
  const vest = mat("16121f 4a4a66 6f7393 9aa0bc c6cce0", weave(0.07));
  const skin = mat("8a4a38 b0664a dc9670 f5bf94 ffe0c0", grain(0.4, 0.05));
  const hair = mat("24120c 3d2018 5e3220 87492a b26c3a", (x, y) => sin(x * 1.6 + y * 0.5) * 0.09);
  const cloth = mat("6f7393 9aa0bc c6cce0 eef1fa ffffff", weave(0.05));
  const leatherB = mat("2a140e 3d2018 5e3220 87492a b26c3a d99a5c", leather(0.16));
  const boot = mat("07060c 16121f 2a2438 443a56 6a5e80", leather(0.12));
  const gold = mat("8a5412 c8861c f5bc32 ffe36a fff6b8");
  const dark = hex("101022");
  const beam = layer(() => {
    box(5, 55, 58, 3.4, 0.4, steel, { v: 0.75, b: 0.8 });
    box(7, 58, 54, 4, 0.2, steel, { v: 0.3, g: 0.3, b: 0.3 });
    box(5, 61, 58, 2.6, 0.4, steel, { v: 0.56, b: 0.7 });
    for (let x = 10; x < 60; x += 8) { ell(x + 1, 60, 1, 1, steel, 0.2); dot(x, 56.2, hex("2a2438"), 2); }
    for (const [x, y] of [[14, 59], [45, 60], [52, 59], [27, 58.6]]) { line(x, y, x + 2.5, y + 1, hex("87492a")); dot(x + 1, y + 0.6, hex("b26c3a"), 2); }
  });
  const head = layer(() => {
    live(() => {
      ell(34, 16, 10.2, 9.7, skin);
      ell(24.4, 17.4, 1.9, 2.4, skin, -0.05); ell(43.8, 17.4, 1.9, 2.4, skin, -0.2);
    }, hex("3d2018"));
    poly([[24, 14], [25, 8], [31, 5], [39, 6], [44, 11], [44, 14]], hair, { v: 0.5, g: 0.45, b: 1.4 });
    box(24, 13, 3, 6, 1, hair); box(42, 13, 3, 5, 1, hair);
    live(() => {
      box(23, 10.6, 23, 4.4, 1.4, cloth, { v: 0.62, g: 0.5 });
      line(24, 12.2, 45, 12.2, hex("c6cce0"));
    }, hex("2a2438"));
    for (const x of [27, 40.6]) ell(x, 21.6, 2, 1.2, mat("dc9670 ff7a5c ec8c70 f5bf94"));
    line(32.4, 23, 36, 23, hex("a3162a"), 2); line(33, 23.9, 35.4, 23.9, hex("ffe0c0"));
    dot(34.4, 20.6, hex("b0664a"), 2);
  });
  const torso = layer(() => {
    live(() => {
      poly([[27, 24], [41, 24], [42, 37.4], [27, 37.4]], vest, { v: 0.52, g: 0.45, b: 2 });
      poly([[30.6, 24], [37.4, 24], [34, 30.4]], cloth, { v: 0.75, b: 0.5 });
      line(34, 30.4, 34, 36.6, hex("2a2438"), 2);
      line(30.4, 24.4, 34, 30.6, hex("c6cce0")); line(37.6, 24.4, 34, 30.6, hex("4a4a66"));
      box(28.4, 30.6, 3.6, 3, 0.5, vest, { v: 0.62, b: 0.6 });
    }, dark);
  });
  const tools = layer(() => {
    live(() => {
      box(26, 35, 17, 4.2, 0.8, leatherB, { v: 0.6, g: 0.4 });
      line(26.6, 36, 42.4, 36, hex("d99a5c"));
      box(31.8, 34.8, 4.6, 4.6, 0.7, gold, { v: 0.62 });
      box(33, 36, 2.2, 2.2, 0.3, leatherB, { v: 0.3 });
    }, dark);
  });

  function scene(t) {
    const step = sin(t * TAU * 2);
    const bob = abs(cos(t * TAU * 2)) * -1.4;
    const tilt = sin(t * TAU) * 4;
    blit(beam);
    const leg = (hipx, footx, lift, bias) => {
      const kx = (hipx + footx) / 2 + (footx - 34) * 0.35, ky = 45 - lift;
      live(() => {
        tube([[hipx, 37 + bob, 4.5], [kx, ky, 6.5], [(kx + footx) / 2, 48 - lift, 4.6], [footx, 50.4 - lift, 2.5]], (v, x, y, lx, ly, s) => col(navy, v + bias + sin(s * 1.5 + lx * 0.2) * 0.07, x, y, lx, ly));
      }, dark);
      live(() => {
        box(footx - 2.8, 48.6 - lift, 5.6, 4.6, 0.8, boot, { v: 0.6 });
        for (let k = 0; k < 3; k++) line(footx - 1.6, 49.4 - lift + k * 1.1, footx + 1.6, 49.4 - lift + k * 1.1, hex("9aa0bc"));
        box(footx - 3.2, 52 - lift, 9.4, 3, 1.3, boot, { v: 0.45 });
        line(footx - 2, 52.8 - lift, footx + 3, 52.8 - lift, hex("6a5e80"));
      }, hex("07060c"));
    };
    leg(31, 25 + step * 3, max(0, step) * 4, -0.1);
    leg(38, 43 - step * 3, max(0, -step) * 4, 0.04);
    blit(torso, 0, bob);
    for (const d of [-1, 1]) {
      const hy = 29 + d * tilt + bob, ex = 34 + d * 16, ey = 29 + bob + d * tilt * 0.5;
      live(() => tube([[34 + d * 6, 27 + bob, 3.8], [ex, ey, 3.3]], vest, 0.02), dark);
      live(() => {
        tube([[ex, ey, 3], [34 + d * 23, hy - 2, 2.5]], skin);
        ell(34 + d * 25, hy - 3, 3.4, 3.4, skin);
        for (const k of [-1, 0.8]) line(34 + d * 25.4, hy - 3 + k, 34 + d * 27.6, hy - 3.4 + k, hex("b0664a"));
        line(ex + d * 0.6, ey - 2.8, ex + d * 0.6, ey + 2.8, hex("eef1fa"), 2);
      }, hex("3d2018"));
    }
    blit(tools, 0, bob);
    const sw = sin(t * TAU * 2 - 1) * 2;
    live(() => {
      poly([[25, 38 + bob], [31, 38 + bob], [30 + sw, 46.6 + bob], [24 + sw, 45.6 + bob]], leatherB, { v: 0.52, g: 0.35, b: 0.9 });
      line(25.4, 40 + bob, 30.4, 40 + bob, hex("d99a5c"));
      seg(27, 38.4 + bob, 26 + sw, 34.6 + bob, 1, 1, steel, 0.2);
      dot(28 + sw * 0.6, 44 + bob, hex("ffe36a"), 2);
    }, dark);
    live(() => {
      seg(41, 39 + bob, 43 + sw, 46 + bob, 1.6, 1.6, steel, 0.18);
      box(41 + sw, 45 + bob, 5, 3.4, 0.5, steel, { v: 0.62 });
    }, dark);
    blit(head, 0, bob);
    const tail = sin(t * TAU * 3) * 2;
    live(() => {
      poly([[45, 12 + bob], [54, 9 + bob + tail], [55, 13 + bob + tail], [46, 15 + bob]], cloth, { v: 0.78, b: 0.7 });
      poly([[45, 14 + bob], [52, 16 + bob + tail], [50, 19 + bob + tail], [45, 16 + bob]], cloth, { v: 0.55, b: 0.7 });
      ell(45.4, 13.8 + bob, 1.9, 2, cloth);
    }, hex("2a2438"));
    const blink = t > 0.6 && t < 0.65;
    live(() => {
      for (const x of [29.6, 38]) {
        if (blink) line(x - 1.2, 18.8 + bob, x + 1.2, 18.8 + bob, hex("251728"), 2);
        else { ell(x, 18.4 + bob, 1.2, 2, hex("251728")); dot(x - 0.3, 17.4 + bob, WHITE, 2); }
        line(x - 2, 15.8 + bob, x + 1.8, 15.6 + bob, hex("3d2018"), 2);
      }
    }, 0);
    spark(10, 55.6, max(0, sin(t * TAU + 0.6)) * 5, WHITE);
  }

  return play(scene);
})();
return tobi_worker_hi;
}
]);
