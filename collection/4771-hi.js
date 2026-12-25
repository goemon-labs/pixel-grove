window.pixelBatch("4771-hi",[
function(){
const ear_pick_hi = (() => {
  // 梵天の耳かき　12fps・48コマ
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

  const bamboo = mat("3d2410 8a5412 b06c18 d8942c f5bc32 ffd98a fff0d0", (x, y) => (h2((x + y) >> 3, x - y) - 0.5) * 0.14);
  const node_ = mat("24120c 5e3220 87492a b26c3a d99a5c");
  const red = mat("4a0712 a3162a d02432 ec3d3c ff7a5c ffc0a0", (x, y) => sin((x + y) * 1.5) * 0.12);
  const gold = mat("5a300a 8a5412 c8861c f5bc32 ffe36a fff6b8");
  const down = mat("6f7393 9aa0bc c6cce0 eef1fa ffffff", (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.26 + (h2(x, y) - 0.5) * 0.08, 0.1);
  const cx = 45.3, cy = 22.3;
  const stick = layer(() => {
    live(() => {
      tube([[12, 56, 2.4], [16, 54, 2.9], [29, 40.5, 2.8], [42, 27, 2.8]], bamboo);
      line(15, 52.6, 40, 26.6, hex("fff0d0"));
    }, hex("3d2410"));
    live(() => { ell(10, 55, 5.1, 5.6, bamboo, 0.02); ell(9.2, 54.2, 2.7, 3.2, bamboo, -0.24); line(7, 52, 8.6, 50.8, hex("fff6b8"), 2); }, hex("3d2410"));
    for (const k of [0.3, 0.55]) {
      const x = 16 + 26 * k, y = 54 - 27 * k;
      live(() => seg(x - 2, y - 2, x + 2, y + 2, 1.2, 1.2, node_), hex("24120c"));
    }
  });
  const tie = layer(() => {
    live(() => {
      seg(30, 40, 36, 34, 3.3, 3.3, red);
      for (let k = 0; k <= 4; k++) line(29 + k * 1.5 - 1.2, 39.8 - k * 1.5 - 1.2, 29 + k * 1.5 + 2.2, 39.8 - k * 1.5 + 2.2, hex("8a1424"));
      ell(33, 38.6, 1.6, 1.6, gold, 0.1);
    }, hex("3a0712"));
  });
  const charm = layer(() => {
    live(() => {
      ell(37, 51, 4.2, 4.2, gold);
      line(33.6, 51, 40.4, 51, hex("8a5412"), 2);
      line(33.8, 50.2, 40.2, 50.2, hex("fff6b8"));
      ell(37, 53.4, 1, 1, hex("3d2018"));
      line(37, 53.6, 37, 55, hex("3d2018"), 2);
      ell(37, 47.2, 1.5, 1.2, gold, 0.14);
      dot(35.2, 48.8, WHITE, 2);
    }, hex("5a300a"));
  });
  const puffBall = layer(() => {
    for (let i = 0; i < 18; i++) {
      const b = i / 18 * TAU;
      const r = 10.4 + (i % 2) * 1.5;
      ell(cx + cos(b) * r, cy + sin(b) * r, 3.4, 3.4, down, 0.02);
    }
    ell(cx, cy, 12, 12, down, 0.08);
    for (let i = 0; i < 130; i++) {
      const a = h2(i, 61) * TAU, r = 7 + h2(i, 62) * 7.4;
      line(cx + cos(a) * r, cy + sin(a) * r, cx + cos(a + 0.14) * (r + 1.8), cy + sin(a + 0.14) * (r + 1.8), i % 3 ? hex("eef1fa") : hex("ffffff"));
    }
  }, hex("6f7393"));

  function scene(t) {
    const a = t * TAU;
    const puff = sin(a * 2) * 1.3;
    const sway = sin(a) * 1.5;
    blit(stick);
    live(() => {
      tube([[33, 39.6, 0.55], [34.6 + sway * 0.5, 44, 0.55], [36.6 + sway, 47.4, 0.55]], red, 0.1);
      tube([[34.4, 39, 0.55], [36.4 + sway * 0.5, 43, 0.55], [37.8 + sway, 47, 0.55]], red, -0.06);
    }, hex("3a0712"));
    blit(tie);
    blit(charm, sway, 0);
    live(() => {
      for (let d = -3; d <= 3; d++) {
        const x0 = 37 + sway + d * 0.4, x1 = 37 + sway * 1.5 + d * 0.9, y1 = 60.6 - abs(d) * 0.35;
        tube([[x0, 55.2, 0.55], [(x0 + x1) / 2, 58, 0.5], [x1, y1, 0.4]], red, d % 2 ? -0.1 : 0.08);
      }
      ell(37 + sway, 55.4, 2, 1.2, gold);
    }, hex("3a0712"));
    const k = (13.6 + puff) / 13.6;
    xf(puffBall, sin(a) * 0.16, cx, cy, k, k);
    // くるくる回る毛の流れ
    live(() => {
      for (let i = 0; i < 9; i++) {
        const b = a + i / 9 * TAU;
        for (let j = 0; j < 26; j++) {
          const r = 2.6 + j * 0.34 + (i % 2), th = b + j * 0.055;
          dot(cx + cos(th) * r, cy + sin(th) * r, j < 10 ? hex("c6cce0") : i % 2 ? hex("9aa0bc") : WHITE, j > 6 && j < 20 ? 2 : 1);
        }
      }
      ell(cx - 4, cy - 5, 3.2, 2.6, mat("eef1fa ffffff"), 0.1);
    }, 0);
    spark(16, 16, max(0, sin(a * 2)) * 8);
    spark(54, 44, max(0, -sin(a * 2)) * 8);
  }

  return play(scene);
})();
return ear_pick_hi;
},
function(){
const trajectory_aim_hi = (() => {
  // 投てきの放物線予測　12fps・48コマ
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

  const sleeve = mat("101a42 1d2f6e 2c56b0 3f8be0 74c0f4", weave(0.07));
  const cuff = mat("5a300a 8a5412 c8861c f5bc32 ffe36a fff6b8", brushed(0.1));
  const skin = mat("8a4a38 b0664a dc9670 f5bf94 ffe0c0 fff0e0", grain(0.4, 0.05));
  const orb = mat("6e1a0e 9c3c12 d2601c f58a24 ffb347 ffd98a fff6d8", grain(0.3, 0.08));
  const red = ramp("4a0712 a3162a d02432 ec3d3c ff7a5c ffd3e0");
  const white = mat("9aa0bc c6cce0 eef1fa ffffff");
  const hand = layer(() => {
    live(() => {
      tube([[9, 57.4, 4.5], [12, 52, 4.4], [15, 47, 4.1]], sleeve);
      tube([[10.4, 50, 1.1], [17.2, 54.4, 1.1]], cuff);
    }, hex("101a42"));
    live(() => {
      ell(19, 33, 8.3, 8.3, orb);
      path([[13, 36.6], [15.4, 33], [19, 30.4], [23.4, 28.6]], hex("9c3c12"), 2);
      path([[14.4, 37.6], [16.8, 34.2], [20.2, 31.8], [24.4, 29.8]], hex("ffd98a"));
      ell(15.8, 29, 2, 1.4, mat("ffd98a fff6d8 ffffff"), 0.1);
    }, hex("5a1a0e"));
    live(() => ell(18, 43.2, 8.2, 5.2, skin), hex("5e3220"));
    live(() => tube([[12, 43, 2.7], [10.2, 40.4, 2.3], [9, 37, 1.9]], skin), hex("5e3220"));
    for (const [x, y] of [[29, 34], [29, 38], [27, 42]]) live(() => {
      tube([[22, y + 4, 2.3], [x - 1, y + 1, 2], [x - 2, y - 2, 1.5]], skin);
      line(x - 2.8, y - 2.6, x - 1.4, y - 2.8, hex("fff0e0"), 2);
      line(x - 3, y + 1.4, x - 1.6, y + 0.2, hex("b0664a"));
    }, hex("5e3220"));
  });
  const curve = q => [21 + 26 * q, (1 - q) * (1 - q) * 25 + 2 * q * (1 - q) * -10 + q * q * 52];

  function scene(t) {
    const pulse = sin(t * TAU * 2);
    const rx = 13 + pulse * 1.6, ry = 6 + pulse * 0.8;
    const cx = 46, cy = 52;
    live(() => {
      area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (lx, ly, x, y) => {
        const d = hypot((lx - cx) / rx, (ly - cy) / ry);
        let v = 0.66 - (ly - cy) / ry * 0.3 - (lx - cx) / rx * 0.1;
        if (d <= 1.02 && d > 0.7) {
          if (d > 0.93) v -= 0.2; else if (d < 0.79) v += 0.22;
          const a = Math.atan2((ly - cy) / ry, (lx - cx) / rx) + t * TAU;
          if ((a * 4 / PI + 16) % 1 < 0.18) v += 0.3;
          return pick(red, v, x, y, 0.06);
        }
        if (d <= 0.37) return pick(red, v - 0.04 + (d < 0.16 ? 0.3 : 0), x, y, 0.06);
        return 0;
      });
    }, hex("3a0712"));
    for (const [dx, ax] of [[-1, 1], [1, -1]]) {
      const x = cx + dx * (rx + 1.4);
      live(() => poly([[x, cy - 3.4], [x + ax * 4.4, cy], [x, cy + 3.4]], cuff, { v: 0.68, g: 0.35, b: 0.9 }), hex("5a300a"));
    }
    for (let i = 0; i < 8; i++) {
      const q = (i + (t * 4) % 1) / 8.6 + 0.05;
      if (q > 0.93) continue;
      const [x, y] = curve(q);
      const r = 1.9 + sin(q * PI) * 0.6;
      live(() => { ell(x, y, r, r, white, 0.12); dot(x - 0.7, y - 0.7, WHITE, 2); }, hex("2c56b0"));
    }
    blit(hand);
    const g1 = (t * 2) % 1;
    live(() => {
      for (let k = -5; k <= 5; k++) {
        const a = -2.2 + k * 0.07 + sin(t * TAU) * 0.6;
        dot(19 + cos(a) * 6.4, 33 + sin(a) * 6.4, WHITE, abs(k) < 3 ? 2 : 1);
      }
    }, 0);
    if (g1 < 0.5) for (let k = 0; k < 3; k++) {
      const a = -1.2 + k * 0.55, r = 10 + g1 * 5;
      live(() => line(19 + cos(a) * r, 33 + sin(a) * r, 19 + cos(a) * (r + 2), 33 + sin(a) * (r + 2), hex("ffe36a"), 3), hex("8a5412"));
    }
    spark(54, 30, max(0, sin(t * TAU * 2 + 1)) * 8);
    spark(cx, cy, max(0, pulse) * 5, hex("ff7a5c"));
  }

  return play(scene);
})();
return trajectory_aim_hi;
},
function(){
const spoonbill_hi = (() => {
  // ヘラサギ　12fps・48コマ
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

  const feather = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa ffffff", (x, y) => (vn(x * 0.16 - y * 0.12, y * 0.5 + x * 0.16) - 0.5) * 0.14);
  const wingM = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa ffffff", grain(0.4, 0.07));
  const bill = mat("06040a 16121f 2a2438 443a56 6a5e80 a89cc0", (x, y) => (y % 3 === 0 ? -0.1 : 0.03));
  const leg = mat("06040a 16121f 2a2438 443a56 6a5e80");
  const waterR = ramp("1d2f6e 2c56b0 3f8be0 74c0f4 bfe8ff");
  const water = layer(() => {
    area(6, 49, 62, 63, (lx, ly, x, y) => {
      const nx = (lx - 34) / 27.4, ny = (ly - 56) / 6.6, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = 0.62 - d * 0.14 - ny * 0.08 + sin(ly * 2.6 + vn(lx * 0.3, ly * 0.8) * 4) * 0.1;
      if (d > 0.82 && ny < 0) v += 0.22;
      if (((lx - 33) / 18) ** 2 + ((ly - 57) / 3.4) ** 2 < 1) v -= 0.14;
      return pick(waterR, v, x, y, 0.07);
    });
  }, hex("101a42"));
  const legs = layer(() => {
    for (const [x, far] of [[20, -0.1], [28, 0.06]]) live(() => {
      tube([[x + 1, 38, 1.5], [x - 2, 47, 1.1], [x + 1, 55, 1.05]], leg, far + 0.1);
      ell(x - 2, 47, 1.4, 1.5, leg, far + 0.1);
      for (const [dx, dy] of [[5.4, 1], [3.6, 2], [-3, 1.2]]) line(x + 1, 55, x + 1 + dx, 55 + dy, hex("2a2438"), 2);
    }, hex("06040a"));
  });
  const body = layer(() => {
    live(() => {
      poly([[6.4, 40.4], [15, 28], [22, 36], [10, 42.4]], wingM, { v: 0.5, g: 0.45, b: 1 });
      path([[8, 40], [17, 33]], hex("9aa0bc")); path([[10, 41], [19, 35.4]], hex("9aa0bc"));
    }, hex("4a4a66"));
    live(() => ell(24, 32, 16.3, 11.2, feather, 0.04), hex("4a4a66"));
    for (let i = 0; i < 26; i++) {
      const x = 14 + h2(i, 71) * 20, y = 34 + h2(i, 72) * 7;
      if (((x - 24) / 15) ** 2 + ((y - 32) / 10) ** 2 < 1) path([[x - 1.4, y - 0.4], [x, y + 0.6], [x + 1.4, y - 0.4]], hex("c6cce0"));
    }
  });
  const wing = layer(() => {
    live(() => {
      poly([[14, 27], [21, 25.4], [28, 26.4], [34, 32], [29, 35.6], [25, 38], [17, 39], [9.4, 38.4], [16, 34]], wingM, { v: 0.66, g: 0.3, b: 1.6 });
      for (const [a, b] of [[[16, 31.6], [30.6, 30.8]], [[17, 34.6], [27.6, 33.8]], [[12, 37.6], [23, 36.6]]]) {
        path([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.8], b], hex("9aa0bc"));
        line(a[0] + 1, a[1] - 1, b[0] - 1, b[1] - 1, WHITE);
      }
    }, hex("6f7393"));
  });
  const head = layer(() => {
    live(() => ell(43, 20, 6.6, 6.1, feather, 0.08), hex("4a4a66"));
  });

  function scene(t) {
    const sw = sin(t * TAU);
    const bob = abs(sw) * 1.4;
    blit(water);
    const bx = 48 + sw * 5;
    live(() => {
      for (let k = 0; k < 2; k++) {
        const q = (t * 2 + k / 2) % 1;
        for (let a = 0; a < TAU; a += 0.05) {
          const x = bx + 3 + cos(a) * (3 + q * 11), y = 56 + sin(a) * (1.5 + q * 3.5);
          if (x > 7 && x < 60.6) dot(x, y, q < 0.5 ? WHITE : hex("bfe8ff"), q < 0.35 && sin(a) > 0 ? 2 : 1);
        }
      }
    }, 0);
    blit(legs);
    blit(body, 0, bob * 0.5);
    blit(wing, 0, bob);
    const hx = 43 + sw * 1.5, hy = 20 + bob * 2;
    live(() => tube([[33, 30.6, 5.2], [37.4, 26, 4], [40, 19 + bob, 3.5], [(40 + hx) / 2 + 0.6, (19 + bob + hy) / 2 - 1, 3.8], [hx, hy, 4.6]], feather, 0.04), hex("4a4a66"));
    live(() => {
      tube([[hx - 3, hy - 3, 1.9], [hx - 8, hy - 7.4, 1.2], [hx - 12.4, hy - 8 + sw, 0.6]], feather, 0.04);
      tube([[hx - 4, hy - 1, 1.5], [hx - 8, hy - 2.4, 1], [hx - 12.4, hy - 2, 0.6]], feather, -0.04);
    }, hex("6f7393"));
    blit(head, hx - 43, hy - 20);
    const tx = bx + 4, ty = 46 + bob;
    live(() => {
      const mx = hx + (tx - hx) * 0.55 + 5, my = hy + (ty - hy) * 0.4;
      tube([[hx + 5, hy + 1, 2.8], [mx, my, 1.8], [tx, ty, 1.5]], bill);
      ell(tx, ty + 3.4, 4.5, 5.1, bill);
      line(tx - 2.4, ty + 1.6, tx - 0.8, ty + 0.2, hex("a89cc0"), 2);
      path([[hx + 7, hy + 1.6], [mx + 0.4, my + 0.4], [tx + 0.2, ty + 1]], hex("6a5e80"));
      ell(tx + 0.6, ty + 6, 1.7, 1.3, mat("8a5412 f5bc32 ffe36a"));
    }, hex("06040a"));
    live(() => {
      ell(hx - 0.6, hy - 0.8, 1.6, 1.8, hex("16121f"));
      dot(hx - 1.2, hy - 1.6, WHITE, 2);
      line(hx + 0.8, hy, hx + 3.8, hy + 0.2, hex("2a2438"), 2);
      ell(hx - 2.2, hy + 2.4, 1.5, 0.9, mat("d0559e f7a0c4 ffd3e0"));
    }, 0);
    for (const d of [-1, 1]) live(() => {
      ell(bx + d * 6, 53 - abs(sw) * 2, 0.9, 1.1, mat("74c0f4 bfe8ff ffffff"), 0.1);
      ell(bx + d * 9, 51.4 - abs(sw), 0.65, 0.75, mat("74c0f4 bfe8ff ffffff"), 0.14);
    }, hex("2c56b0"));
    spark(10, 53, max(0, sin(t * TAU * 2)) * 5);
  }

  return play(scene);
})();
return spoonbill_hi;
},
function(){
const sleipnir_hi = (() => {
  // 八本脚の神馬スレイプニル　12fps・48コマ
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

  const dapple = (x, y) => (vn(x * 0.22, y * 0.22) - 0.5) * 0.18 + (h2(x, y) - 0.5) * 0.05;
  const coat = mat("24203a 4a4a66 6f7393 9aa0bc c6cce0 eef1fa", dapple);
  const farCoat = mat("16121f 2a2438 4a4a66 6f7393 9aa0bc", dapple);
  const hair = mat("4a4a66 6f7393 9aa0bc c6cce0 eef1fa ffffff", (x, y) => sin(x * 0.6 + y * 1.7 + vn(x * 0.2, y * 0.2) * 5) * 0.12);
  const hoof = mat("07060c 16121f 2a2438 443a56 6a5e80");
  const goldM = mat("8a5412 c8861c f5bc32 ffe36a fff6b8");
  const trunk = layer(() => {
    live(() => {
      tube([[18, 30, 7.8], [26, 31, 7.3], [34, 30.6, 7.6], [39, 30, 8]], coat);
      tube([[40, 27.4, 6.4], [43.4, 22.4, 5.2], [47, 17, 4.3]], coat, 0.03);
      path([[12, 33], [16, 27], [21, 28]], hex("c6cce0"));
      path([[36, 35], [37.4, 30], [41, 27]], hex("6f7393"));
      path([[19, 36.6], [23, 34], [24.6, 30]], hex("6f7393"));
    }, hex("24203a"));
  });
  const head = layer(() => {
    live(() => {
      poly([[45, 13], [44.6, 5], [50.4, 12]], coat, { v: 0.62, g: 0.3, b: 0.7 });
      poly([[46.2, 11.6], [46, 7.8], [48.6, 11.4]], mat("9c2f5c d0559e f7a0c4"), { b: 0 });
    }, hex("24203a"));
    live(() => {
      tube([[47, 16, 5.1], [51, 19.6, 4.1], [56, 25, 3]], coat, 0.04);
      tube([[55, 24, 3.1], [57, 26, 2.7]], farCoat, 0.14);
      path([[50, 16], [55, 21], [57, 23.6]], hex("eef1fa"));
      path([[48, 20], [51, 22.6], [54.4, 25]], hex("6f7393"));
    }, hex("24203a"));
    live(() => {
      ell(51, 18.4, 1.5, 1.8, mat("1d2f6e 3f8be0 74c0f4"), 0.05);
      dot(50.4, 17.6, WHITE, 2);
      line(48.4, 15.2, 53.4, 17, hex("4a4a66"), 2);
      dot(56.6, 26, hex("16121f"), 2);
      path([[53.4, 23.6], [51, 18.6], [46.4, 15]], hex("8a5412"));
      path([[53.4, 23.6], [54.6, 27.4]], hex("f5bc32"), 2);
      ell(53.4, 23.6, 1.1, 1.1, goldM);
    }, 0);
  });

  function scene(t) {
    const ph = t * TAU * 2;
    const bob = sin(ph) * 1.5;
    const wind = (cx, cy, r, a0, c) => live(() => {
      for (let k = 0; k < 64; k++) {
        const a = a0 + k * 0.058, rr = r * (1 - k / 104);
        dot(cx + cos(a) * rr, cy + sin(a) * rr * 0.5, k < 18 ? hex("b8f2d4") : c, k < 34 ? 2 : 1);
      }
    }, hex("0f4a50"));
    // 太ももから細いすねへ、蹄を後ろに折りながら駆ける脚
    const leg = (rootx, i, m, dir, edge, bias) => {
      const p = ph - i * 0.8;
      const swing = sin(p) * 3.4, lift = max(0, cos(p)) * 6;
      const kx = rootx + dir * 1.6 + swing * 0.55 + (dir > 0 ? lift * 0.45 : -lift * 0.3), ky = 45.4 + bob * 0.6 - lift * 0.55;
      const fx = rootx + dir * 2.2 + swing - (dir > 0 ? lift * 0.45 : lift * 0.1), fy = 55 - lift;
      live(() => {
        tube([[rootx, 34.6 + bob, 4], [rootx + (kx - rootx) * 0.5 - dir * 0.6, 40 + bob * 0.8 - lift * 0.2, 2.4], [kx, ky, 1.25]], m, bias);
        ell(kx, ky, 1.6, 1.7, m, bias + 0.04);
        tube([[kx, ky, 1.15], [fx, fy - 0.6, 0.85], [fx + 0.3, fy + 0.8, 1.35]], m, bias);
        poly([[fx - 1.1, fy + 0.8], [fx + 1.7, fy + 0.8], [fx + 2.9, fy + 3.8], [fx - 1.5, fy + 3.8]], hoof, { v: 0.6, g: 0.35, b: 0.7 });
        line(fx - 1.1, fy + 0.9, fx + 1.7, fy + 0.9, hex("f5bc32"), 2);
        path([[fx - 1.4, fy - 0.8], [fx - 2.2, fy + 1.2]], hex("eef1fa"));
      }, edge);
    };
    [17.4, 26.4, 36.4, 45].forEach((x, i) => leg(x, i * 2 + 1, farCoat, i % 2 ? 1 : -1, hex("07060c"), -0.18));
    const fl = sin(ph) * 2;
    live(() => {
      tube([[15, 30 + bob, 3.8], [11, 29 + bob + fl * 0.5, 4.3], [8, 31 + bob + fl, 4.4], [6.8, 36 + fl * 0.3, 3.2], [7, 42 - fl, 1]], hair);
      path([[13.4, 29 + bob], [9, 30 + bob + fl], [7.4, 36]], WHITE, 2);
      path([[12, 33 + bob], [9, 35 + bob + fl], [8, 40 - fl]], hex("6f7393"));
    }, hex("2a2438"));
    [13, 21.6, 31.6, 40.4].forEach((x, i) => leg(x, i * 2, coat, i % 2 ? 1 : -1, hex("24203a"), 0.04));
    blit(trunk, 0, bob);
    blit(head, 0, bob);
    for (let i = 0; i < 5; i++) {
        const x = 44 - i * 3, y = 11 + bob + i * 3.6;
        const w = sin(ph - i * 1.1) * 2;
        live(() => {
          tube([[x + 1, y + 1, 2.1], [x - 1.6, y - 0.4 + w * 0.4, 1.7], [x - 4.4, y - 1.2 + w, 1.2], [x - 7.4, y - 0.8 + w, 0.8], [x - 10, y + 0.6 + w, 0.4]], hair, i % 2 ? -0.04 : 0.06);
          path([[x, y], [x - 4, y - 1.4 + w], [x - 8, y - 0.8 + w]], WHITE);
        }, hex("4a4a66"));
    }
    live(() => tube([[47, 11 + bob, 2.1], [50, 12.4 + bob, 1.6], [53.4, 15.4 + bob, 0.7]], hair, 0.04), hex("2a2438"));
    wind(16, 57, 10, ph, hex("74c0f4"));
    wind(43, 58, 12, ph + 2.5, hex("74c0f4"));
    wind(31, 59, 7, -ph, hex("bfe8ff"));
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      const x = 20 - q * 12, y = 13 + i * 6;
      live(() => { line(x, y, x + 4, y, hex("74c0f4"), 2); line(x + 4, y, x + 6.6, y, hex("bfe8ff")); }, hex("2c56b0"));
    }
    spark(51, 9, max(0, sin(t * TAU + 1)) * 5, hex("bfe8ff"));
  }

  return play(scene);
})();
return sleipnir_hi;
},
function(){
const riders_jacket_hi = (() => {
  // ライダースジャケット　12fps・48コマ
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

  const hideC = "07060c 110e1a 1c1828 2a2438 443a56 6a5e80 a89cc0";
  const hideR = ramp(hideC);
  const hide = mat(hideC, leather(0.11), 0.05);
  const silver = mat("2a2438 4a4a66 9aa0bc c6cce0 eef1fa ffffff", brushed(0.14));
  const shirt = mat("4a0712 6e0f1e a3162a d02432 ec3d3c ff7a5c", weave(0.06));
  const seam = hex("07060c"), stitch = hex("8d82a8"), rim = hex("06040a");
  // しわの光沢つきの革
  function gloss(streaks, base, lx0) {
    return (v, x, y, lx, ly) => {
      let q = base - (lx - lx0) * 0.008 + (ly < 24 ? (24 - ly) * 0.008 : 0);
      for (const [ax, ay, bx, by, w, k] of streaks) {
        const dx = bx - ax, dy = by - ay, t = clamp(((lx - ax) * dx + (ly - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        const d = hypot(lx - ax - dx * t, ly - ay - dy * t) / (w * (0.4 + sin(t * PI) * 0.6));
        if (d < 1) q += k * (1 - d);
      }
      return col(hide, q, x, y, lx, ly);
    };
  }
  const x_ = (d, v) => 34 + d * v * 0.93;
  const sleeves = layer(() => {
    for (const d of [-1, 1]) {
      const x = v => x_(d, v);
      live(() => {
        poly([[x(11), 14], [x(16), 14.6], [x(20), 17], [x(23.4), 23], [x(26), 31], [x(28), 42], [x(29), 52], [x(21), 55], [x(19), 46], [x(17), 38], [x(14), 30]],
          gloss([[x(18), 17, x(24), 31, 2.6, d < 0 ? 0.36 : 0.2], [x(24), 33, x(27), 49, 1.8, d < 0 ? 0.3 : 0.18], [x(18.6), 35, x(24.6), 33, 1.2, 0.3], [x(20), 40, x(25), 37.6, 1, 0.24], [x(20.4), 24, x(17), 31, 1.4, -0.2]], d < 0 ? 0.42 : 0.3, x(20)), { v: 0.5, g: 0, b: 1.8, k: 0.3 });
        path([[x(19), 20], [x(24), 33], [x(26), 48]], seam, 2);
        path([[x(18.2), 21], [x(23), 33], [x(25), 48]], stitch);
      }, rim);
      live(() => {
        poly([[x(21), 50], [x(29), 47], [x(30), 53], [x(22), 56]], hide, { v: 0.5, g: 0.3, b: 1.2, k: 0.34 });
        line(x(21.4), 51.4, x(29), 48.6, stitch);
      }, rim);
      for (let k = 0; k < 3; k++) live(() => { ell(x(23 + k * 2), 53 - k, 1, 1, silver, 0.06); dot(x(23 + k * 2) - 0.3, 52.6 - k, WHITE); }, rim);
    }
  });
  const body = layer(() => {
    live(() => {
      poly([[22, 13], [46, 13], [50, 20], [46, 36], [47, 46], [48, 57], [20, 57], [21, 46], [22, 36], [18, 20]],
        gloss([[24, 21, 26, 36, 2.6, 0.38], [23.6, 41, 22.6, 53, 1.8, 0.3], [44.6, 42, 45.6, 53, 1.4, 0.2], [27, 44, 34, 39, 1.2, 0.24], [26, 48.6, 33, 46, 1, 0.2], [43, 22, 42, 34, 1.6, 0.16], [30, 30, 28, 43, 1.6, -0.18]], 0.34, 34), { v: 0.5, g: 0, b: 1.6, k: 0.3 });
      path([[23, 20], [25, 34], [24.4, 53]], seam, 2); path([[24.2, 20], [26.2, 34], [25.6, 53]], stitch);
      path([[45.4, 20], [43.4, 34], [44, 53]], seam, 2); path([[44.2, 20], [42.2, 34], [42.8, 53]], stitch);
    }, rim);
    live(() => {
      box(19, 53, 31, 7, 1.2, hide, { v: 0.44, g: 0.5, b: 1.4, k: 0.34 });
      line(19.6, 54.2, 49.4, 54.2, stitch); line(19.6, 58.6, 49.4, 58.6, stitch);
      line(19.4, 56, 49.6, 56, seam, 2);
    }, rim);
    live(() => {
      box(28.6, 53.8, 7.6, 5.6, 1, silver, { v: 0.6, g: 0.5 });
      box(30.6, 55.4, 3.6, 2.4, 0.4, hide, { v: 0.25 });
      line(32, 56.6, 36, 56.6, hex("eef1fa"), 2);
    }, rim);
    live(() => {
      poly([[29, 12], [40, 12], [36, 27]], shirt, { v: 0.55, g: 0.5, b: 0.8 });
      path([[30.4, 13], [34.4, 16.4], [38.6, 13]], hex("ff7a5c"));
      line(34.4, 16.4, 35.8, 25, hex("6e0f1e"));
    }, rim);
  });
  const zips = layer(() => {
    live(() => {
      seg(39, 30, 29, 52, 1.7, 1.7, silver, -0.14);
      for (let k = 0; k <= 22; k++) {
        const x = 39 - k * 0.45, y = 30 + k * 0.99;
        line(x - 1, y - 0.45, x + 1, y + 0.45, k % 2 ? hex("eef1fa") : hex("6f7393"));
      }
    }, rim);
    live(() => {
      box(36.8, 28.4, 4.6, 3.4, 0.8, silver, { v: 0.68 });
      tube([[40, 32, 1.1], [42, 37, 1.6]], silver, 0.06);
      ell(41.7, 36.2, 0.6, 0.8, hex("2a2438"));
    }, rim);
    for (const [a, b] of [[[23, 43], [29, 40]], [[39, 47], [45, 46]]]) live(() => {
      seg(a[0], a[1], b[0], b[1], 1.25, 1.25, silver, -0.08);
      for (let k = 0.08; k < 1; k += 0.13) {
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        line(x, y - 0.8, x + 0.2, y + 0.8, hex("4a4a66"));
      }
      ell(a[0], a[1] + 0.2, 1.2, 1.2, silver, 0.14);
      seg(a[0], a[1] + 0.8, a[0] - 0.4, a[1] + 3.4, 0.6, 0.8, silver);
    }, rim);
  });

  function scene(t) {
    const flap = max(0, sin(t * TAU)) * 2.5;
    blit(sleeves); blit(body); blit(zips);
    for (const d of [-1, 1]) {
      const P = d < 0
        ? [[28, 11], [22, 13 - flap * 0.3], [16 - flap, 20 - flap], [23, 23], [20, 27], [34, 34], [31, 22]]
        : [[40, 11], [46, 13 - flap * 0.3], [52 + flap, 20 - flap], [45, 23], [48, 27], [34, 34], [37, 22]];
      live(() => {
        poly(P, gloss([[P[1][0], P[1][1] + 1, P[5][0] + d * 3, P[5][1] - 4, 2.4, d < 0 ? 0.3 : 0.18]], d < 0 ? 0.52 : 0.4, 34), { v: 0.5, g: 0, b: 1.4, k: 0.42 });
        path([[34 + d * 7, 14], [34 + d * (16 + flap), 20 - flap]], hex("a89cc0"));
        path([[P[3][0], P[3][1]], [P[6][0], P[6][1]]], seam, 2);
        path([[P[4][0] - d, P[4][1] - 0.6], [34 + d * 1.4, 32]], stitch);
      }, rim);
    }
    // 鋲
    const studs = [[20 - flap, 21 - flap], [24, 27], [22, 17], [48, 17], [50 + flap, 21 - flap], [46, 27], [18, 19], [23, 15.6], [47, 15.6], [52, 19]];
    studs.forEach(([x, y], i) => {
      live(() => {
        const r = i < 6 ? 1.25 : 0.9;
        ell(x, y, r, r, silver, 0.04);
        dot(x - 0.4, y - 0.4, WHITE);
      }, rim);
    });
    // 金具が順に光る
    const spots = [[20 - flap, 21 - flap], [48, 17], [39, 30], [46, 27], [32.6, 43], [32, 55], [24, 27]];
    const q = (t * spots.length) % 1, i = floor(t * spots.length) % spots.length;
    spark(spots[i][0], spots[i][1], q < 0.2 ? 5 : q < 0.65 ? 10 : 5, hex("bfe8ff"));
  }

  return play(scene);
})();
return riders_jacket_hi;
},
function(){
const kakinoha_sushi_hi = (() => {
  // 柿の葉寿司　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const wood = ["#4e2a18", "#7a4a26", "#a9693a", "#cf925a", "#e8b77c", "#f9dfa8"];
  const green = ["#0d2a20", "#153d2c", "#20583a", "#2f7a47", "#4a9b52", "#7cbc62", "#b4da80"];
  const red = ["#4a1218", "#6b1f22", "#9b2f25", "#c64a28", "#e2702f", "#f4a043", "#ffd070"];
  const grain = TX.wood(0.02, 0.7, 0.16);
  const leafTx = TX.noise(0.6, 0.3);
  // 葉脈の入った葉包み
  function parcel(x, y, w, h, c) {
    part(() => {
      rr(x, y, w, h, 2.2, M(c, leafTx));
      const hi = c === red ? "#f7b45a" : "#9fd072", lo = c === red ? "#5e1a1c" : "#123526";
      // 折り返した角
      poly([[x + 1, y + 1], [x + w * 0.48, y + 1], [x + 1, y + h * 0.42]], M(c.slice(1), leafTx));
      line(x + w * 0.48, y + 1, x + 1, y + h * 0.42, lo);
      line(x + 2, y + h - 2.5, x + w - 2.5, y + 2, lo);
      line(x + 1.7, y + h - 3, x + w - 3, y + 1.7, hi);
      for (let k = 1; k < 6; k++) {
        const q = k / 6, ax = x + 2 + q * (w - 4.5), ay = y + h - 2.5 - q * (h - 4.5);
        curve([[ax, ay], [ax + 0.6, ay - 2], [ax + 0.4, ay - 3.4]], hi);
        curve([[ax, ay], [ax + 2, ay + 0.6], [ax + 3.2, ay + 1.6]], lo);
      }
      for (let k = 0; k < 5; k++) dot(x + 2 + h2(k, x) * (w - 4), y + 2 + h2(k, y) * (h - 4), c === red ? "#7c2a1a" : "#8a7a28", 1 + (k & 1));
    });
  }
  const back = sprite(() => {
    part(() => poly([[11, 15], [59, 15], [64.5, 46], [5.5, 46]], M(wood, grain)));
    poly([[14, 19], [56, 19], [60, 46], [10, 46]], M(["#3a1e14", "#5a3020", "#7c4a2c"], grain));
    line(12, 16, 58, 16, "#fff0c4", 2);
    line(14, 19, 56, 19, "#2c140c", 2);
    line(14, 19, 10, 45, "#9a6236"); line(56, 19, 60, 45, "#2c140c");
    parcel(14.5, 20, 13, 13, green);
    parcel(28.5, 20.5, 13.5, 12.5, red);
    parcel(43, 20, 13, 13, green);
    parcel(11, 34, 15, 14.5, red);
    parcel(44, 34, 15, 14.5, red);
    part(() => rr(27, 33.5, 16, 15, 2, M(green, leafTx)));
  });
  const rice = sprite(() => {
    rr(28.5, 35.5, 13, 11.5, 3.5, M(["#a89c8c", "#d6ccbc", "#f2ecdc", "#fffdf4", "#ffffff"]));
    for (let k = 0; k < 70; k++) {
      const x = 29.5 + h2(k, 3) * 10.5, y = 36.3 + h2(k, 9) * 9.5;
      line(x, y, x + 0.6, y + 0.2, k % 2 ? "#cfc4b2" : "#ffffff");
    }
  }, "#153d2c");
  const fish = sprite(() => {
    poly([[28, 40.5], [31.5, 35.8], [42.3, 35.6], [41.5, 41], [35.5, 43.6], [29, 44.4]], M(["#9a3c50", "#b9596a", "#d98a90", "#f2b9ae", "#ffdccc"], TX.noise(0.9, 0.3)));
    poly([[29.8, 39], [32.8, 36], [42.3, 35.6], [41.6, 38.2], [35.5, 39.2]], M(["#26365a", "#3f5575", "#6d88a8", "#b8cbdc", "#eef6ff"], TX.noise(1.6, 0.4)));
    for (const s of [[32.6, 36.6], [35.2, 36.4], [37.8, 36.2], [40.2, 36]]) curve([[s[0], s[1]], [s[0] + 0.9, s[1] + 0.9], [s[0] + 0.7, s[1] + 2]], "#223050", 1);
    curve([[31.5, 41.5], [35.5, 40], [40.5, 39.6]], "#fbe4d8");
    curve([[31.8, 43], [36, 41.8], [40, 40.8]], "#f8d0c4");
    curve([[30.6, 39.4], [35.6, 39], [41.2, 38.2]], "#e8f0ff");
  }, "#6b3540");
  const front = sprite(() => {
    part(() => {
      poly([[5.5, 48], [64.5, 48], [61.5, 61.5], [8.5, 61.5]], M(wood.slice(1), grain));
      rr(5.5, 46.5, 59, 3.5, 0.8, M(["#a9693a", "#e8b77c", "#fce4b0", "#fff4d0"], grain));
      line(7, 50.5, 63, 50.5, "#8a5026", 2);
      // 角の組み継ぎと釘
      for (const x of [9.5, 57]) for (let y = 51.5; y < 60; y += 3) rr(x, y, 3.5, 1.6, 0, M(["#5a3320", "#8a5830", "#b8804c"], grain));
      for (const x of [17, 52]) { ell(x, 56, 1, 1, ["#3c2014", "#8a5a38", "#e8c090"]); }
      rr(26, 52.5, 18, 6, 1.5, M(["#a9693a", "#cf925a", "#e8b77c"], grain));
      line(28, 54, 42, 54, "#f9dfa8"); curve([[30, 56.5], [35, 55.2], [40, 56.5]], "#8a5026");
      line(12, 61, 58, 61, "#6a3c1e", 2);
    });
  });
  function scene(f, ph) {
    paste(back);
    const open = ease(6, 16, f) - ease(34, 44, f);
    if (open > 0.05) { paste(rice); paste(fish); }
    const tip = 47.5 - open * 26.5;
    const flap = [[27, 33.5], [43, 33.5], [43.3 + open * 3, tip - open * 2], [35, tip + 1], [26.7 - open * 3, tip - open * 2]];
    const inner = open > 0.55;
    part(() => {
      if (Math.abs(tip - 33.5) < 2.4) rr(27, 32.6, 16, 3, 1.4, M(green, leafTx));
      else poly(flap, M(inner ? ["#3c7440", "#4a8a4a", "#69a856", "#93c66c", "#c4e490"] : green, leafTx));
      line(35, 33.5, 35, tip, inner ? "#d8ee9c" : "#a8d478");
      const d = tip > 33.5 ? 1 : -1;
      for (let k = 1; k < 6; k++) {
        const yy = 33.5 + (tip - 33.5) * k / 6;
        curve([[35, yy], [32.5, yy + d * 1.2], [30, yy + d * 3]], inner ? "#b5d684" : "#5ca455");
        curve([[35, yy], [37.5, yy + d * 1.2], [40, yy + d * 3]], inner ? "#b5d684" : "#5ca455");
      }
      if (open > 0.1 && open < 0.55) line(flap[4][0], flap[4][1], flap[3][0], flap[3][1], "#c4e490");
    });
    paste(front);
    if (open > 0.95) {
      spark(44.5, 36.5, f % 8 < 4 ? 2.6 : 1.4, "#ffe98a");
      spark(30.5, 42, f % 8 < 4 ? 0.8 : 1.6, "#ffe98a");
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return kakinoha_sushi_hi;
},
function(){
const butterfly_chair_hi = (() => {
  // バタフライチェア　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const iron = ["#0e0d16", "#1b1a24", "#34354a", "#585b76", "#8b90ad", "#d0d6f0"];
  const cloth = ["#7a4408", "#a56312", "#c07c14", "#d8961c", "#f2b624", "#ffd643", "#ffee8a", "#fff8c4"];
  const canvasTx = TX.weave(2, 0.09);
  const rear = sprite(() => {
    path([[14, 15], [46, 62]], 1.4, 1.4, M(iron, TX.brush(0.14)));
    path([[56, 15], [24, 62]], 1.4, 1.4, M(iron, TX.brush(0.14)));
    line(14.4, 15, 45, 60, "#585b76");
  });
  const feet = sprite(() => {
    for (const x of [20, 50]) part(() => {
      ell(x, 63, 2.8, 1.9, iron);
      line(x - 1.6, 62.2, x + 0.4, 62, "#c8ceea");
    });
    part(() => { ell(35, 55, 2.6, 2.6, ["#3c3e56", "#585b76", "#8b90ad", "#e3e8ff", "#ffffff"]); line(34, 56, 36, 54, "#34354a", 2); });
  });
  function scene(f, ph) {
    const t = f % 24;
    const sag = Math.sin(t * Math.PI / 6) * 4 * Math.exp(-t / 9);
    const tip = sag * 0.4;
    paste(rear, 0, tip * 0.4);
    const outline = [[10, 10 + tip], [17, 8.8 + tip], [22, 14 + tip + sag * 0.4], [28, 20.4 + sag], [35, 23 + sag], [42, 20.4 + sag],
      [48, 14 + tip + sag * 0.4], [53, 8.8 + tip], [60, 10 + tip], [59, 24], [61, 40 + tip], [57, 46 + tip], [46, 50 + sag], [35, 52 + sag],
      [24, 50 + sag], [13, 46 + tip], [9, 40 + tip], [11, 24]];
    part(() => {
      poly(outline, (l, u, v, x, y) => {
        // 座のくぼみ、背の影、しわを重ねた帆布の明るさ
        const dx = (u - 35) / 20, dy = (v - 38 - sag) / 11;
        const d = dx * dx + dy * dy;
        let k = 0.7 - (u - 35) / 110 - (v - 30) / 200;
        if (d < 1) k -= (1 - d) * 0.3 - Math.max(0, dy) * (1 - d) * 0.42;
        const fold = Math.sin((Math.abs(u - 35) - (v - sag) * 0.55) * 0.75 + vn(u * 0.16, v * 0.16) * 3);
        k += fold * 0.07 * cl((Math.abs(u - 35) - 6) / 14, 0, 1);
        if (v > 46 + sag * 0.6 - Math.abs(u - 35) * 0.22) k += 0.08;
        return paint(k + canvasTx(u, v, x, y), u, v, x, y);
      });
      // 縫い目と縁取り
      curve([[15, 13 + tip], [21, 25], [24, 36 + sag]], "#a56312", 2);
      curve([[55, 13 + tip], [49, 25], [46, 36 + sag]], "#a56312", 2);
      curve([[11, 40 + tip], [22, 46 + sag], [35, 48.4 + sag], [48, 46 + sag], [59, 40 + tip]], "#fff4a8", 2);
      for (let x = 14; x < 57; x += 2.6) {
        const s = Math.sin((x - 11) / 48 * Math.PI);
        line(x, 41.6 + tip * (1 - s) + s * (8.6 + sag), x + 1.1, 42 + tip * (1 - s) + s * (8.6 + sag), "#7a4408");
        if (x < 24) { const q = (x - 14) / 10; line(x + 2.6, 11.4 + tip + q * 10, x + 3.4, 12.6 + tip + q * 10, "#7a4408"); line(70 - x - 2.6, 11.4 + tip + q * 10, 70 - x - 3.4, 12.6 + tip + q * 10, "#7a4408"); }
      }
      curve([[11.5, 12 + tip], [12.5, 25], [10.6, 38 + tip]], "#ffee8a");
      curve([[58.5, 12 + tip], [57.5, 25], [59.4, 38 + tip]], "#a56312");
    });
    // 革の先端ポケット
    for (const p of [[13, 11.5, 0], [57, 11.5, 0], [12, 42, 1], [58, 42, 1]]) {
      part(() => {
        ell(p[0], p[1] + tip, 3.8, 3.3, M(["#3a1c0c", "#5a2f14", "#80461c", "#a9672c", "#d89850"], TX.noise(1.3, 0.3)));
        for (let k = 0; k < 7; k++) {
          const a = k / 6 * 3.14 + (p[2] ? 3.14 : 0);
          dot(p[0] + Math.cos(a) * 2.4, p[1] + tip + Math.sin(a) * 2, "#f0c078");
        }
      });
    }
    part(() => { path([[12, 45 + tip], [50, 63]], 1.8, 1.8, iron); line(12, 44.6 + tip, 48, 61.4, "#8b90ad"); });
    part(() => { path([[58, 45 + tip], [20, 63]], 1.8, 1.8, iron); line(57, 44.6 + tip, 21, 61.4, "#8b90ad"); });
    paste(feet);
    if (t > 3 && t < 9) {
      for (let k = 0; k < 9; k++) {
        const y = 32 + k * 0.6, b = Math.sin(k / 8 * Math.PI);
        fx(6 - b, y, "#8b90ad", 2); fx(63 + b, y, "#8b90ad", 2);
      }
    }
  }
  const paint = M(cloth);

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return butterfly_chair_hi;
},
function(){
const platform_door_hi = (() => {
  // 駅のホームドア　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const white = ["#6f7c9e", "#8d9ab8", "#b9c5da", "#dbe4f0", "#f3f7fc", "#ffffff"];
  const blue = ["#0f2450", "#17336e", "#1f4ea0", "#2f74cc", "#55a2ea", "#9ed0ff"];
  const steelTx = TX.brush(0.14);
  const floor = sprite(() => {
    part(() => poly([[7, 48], [63, 48], [64.5, 62.5], [5.5, 62.5]], M(["#4a4e62", "#5d6278", "#7c8298", "#9aa0b4", "#b4bacb", "#d0d4e0"], TX.speck(0.84, 0.16))));
    for (let x = 7; x <= 63; x += 8) line(35 + (x - 35) * 0.96, 48, 35 + (x - 35) * 1.06, 62, "#5d6278");
    // 点字ブロックの黄色い帯
    rect(6.5, 53.5, 57, 6, M(["#8a6408", "#b98a10", "#e0ac18", "#f4c21f", "#ffe05a", "#fff098"], TX.noise(1.1, 0.2)));
    line(7, 53.5, 63, 53.5, "#fff098", 2); line(6.5, 59, 63.5, 59, "#8a6408", 2);
    for (let x = 9; x < 62; x += 2.6) {
      ell(x, 55.6, 0.8, 0.6, ["#8a6408", "#f4c21f", "#fff4b0"]);
      ell(x + 0.2, 57.6, 0.8, 0.6, ["#8a6408", "#f4c21f", "#fff4b0"]);
    }
    line(5.5, 62, 64.5, 62, "#363a4c", 2);
    // 奥の線路
    rect(19, 29.5, 33, 18.5, M(["#1a182c", "#2e2c44", "#423e5c"], TX.speck(0.8, 0.3)));
    for (let x = 20; x < 52; x += 4.6) rect(x, 40, 2.6, 8, M(["#3a2820", "#5a4034", "#7c5c48"], TX.wood(1.57, 1.1, 0.3)));
    for (const y of [41.5, 45.5]) { line(19, y, 51.6, y, "#d8deee"); line(19, y + 0.6, 51.6, y + 0.6, "#6a7290", 2); }
    for (let k = 0; k < 60; k++) dot(20 + h2(k, 1) * 31, 40 + h2(k, 2) * 7, k % 2 ? "#6a6480" : "#14121e");
  });
  function door(x, w, inner) {
    if (w < 1) return;
    part(() => {
      rect(x, 27, w, 23, M(white, steelTx));
      rect(x, 27, w, 4.2, M(blue.slice(1), steelTx));
      line(x, 27, x + w - 0.5, 27, "#b8dcff", 2);
      line(x, 31.2, x + w - 0.5, 31.2, "#0f2450");
      if (w > 5) {
        rr(x + 1.8, 32.8, w - 3.6, 10, 1, M(["#3c5078", "#5b6c94", "#8ea4c4"]));
        rr(x + 2.4, 33.4, w - 4.8, 8.8, 0.6, (l, u, v, px2, py) => pick(glassR, 0.8 - (v - 33) / 16 - (u - x) / 60 + (((u + v - x) % 7) < 1.3 ? 0.3 : 0), px2, py));
        line(x + 3, 40, x + Math.min(w - 3.5, 8), 35, "#ffffff");
      }
      rect(x, 44.6, w, 3.4, M(blue.slice(0, 5), steelTx));
      line(x, 48.4, x + w - 0.5, 48.4, "#8d9ab8", 2);
      rect(inner, 27, 1.8, 23, M(["#1c2646", "#3b4a72", "#6878a8"]));
    });
  }
  const glassR = ramp(["#3c78a8", "#6cb0dc", "#9fd4f4", "#d8f2ff"]);
  const pockets = sprite(() => {
    for (const x of [6.5, 49]) {
      part(() => {
        rr(x, 23, 14.8, 29.5, 2.2, M(white, steelTx));
        rr(x, 23, 14.8, 6.2, 2.2, M(blue.slice(1), steelTx));
        line(x + 1.5, 23.4, x + 13, 23.4, "#b8dcff", 2);
        line(x, 29.4, x + 14.4, 29.4, "#0f2450", 2);
        rr(x + 2, 32.5, 10.8, 11.5, 1, M(["#8d9ab8", "#b0bcd6", "#c7d3e8", "#e4ecfa"]));
        for (let k = 35; k < 43; k += 1.8) { line(x + 3.6, k, x + 11, k, "#7884a4"); line(x + 3.6, k + 0.5, x + 11, k + 0.5, "#eef4ff"); }
        rect(x, 46.5, 14.8, 3.6, M(blue.slice(0, 5), steelTx));
        for (const q of [[1.6, 31], [13, 31], [1.6, 50.8], [13, 50.8]]) { dot(x + q[0], q[1], "#6f7c9e", 2); dot(x + q[0], q[1], "#ffffff"); }
      });
    }
  });
  function scene(f, ph) {
    const open = ease(6, 18, f) - ease(32, 44, f);
    const moving = f >= 4 && f < 46;
    paste(floor);
    const d = Math.round(open * 14 * Z) / Z;
    door(19, 16 - d, 19 + 14.2 - d);
    door(35 + d, 17 - d, 35 + d);
    paste(pockets);
    for (const x of [6.5, 49]) {
      const lit = moving && Math.floor(f / 3) % 2 === 0;
      const hue = open > 0.98 ? ["#0c6038", "#1c9a5a", "#4ee08a", "#d8ffe6"] : lit ? ["#a04c08", "#d06a10", "#ffb020", "#fff3b0"] : ["#4a2828", "#6a3a30", "#8a5040", "#d8a088"];
      part(() => {
        rr(x + 3.4, 21, 8, 2.2, 0.6, ["#2c3048", "#606a94"]);
        ell(x + 7.4, 20.4, 3.6, 3.6, hue);
        line(x + 5.6, 19, x + 6.8, 18.2, "#ffffff");
      });
      if (lit || open > 0.98) {
        const c = hue[2];
        for (const r of [[0, -1], [-0.85, -0.55], [0.85, -0.55]]) {
          line2(x + 7.4 + r[0] * 5, 20.4 + r[1] * 5, x + 7.4 + r[0] * 7.2, 20.4 + r[1] * 7.2, c);
        }
      }
    }
    if (open > 0.3) {
      const a = f % 8 < 4 ? 1 : 0;
      for (const s of [[28 - a, -1], [42 + a, 1]]) {
        curve([[s[0], 16.5], [s[0] + s[1] * 3.4, 20], [s[0], 23.5]], "#17336e", 4);
        curve([[s[0], 16.7], [s[0] + s[1] * 3.4, 20.2], [s[0], 23.7]], "#55a2ea", 2);
      }
    }
  }
  function line2(x0, y0, x1, y1, c) {
    for (let k = 0; k <= 5; k++) fx(x0 + (x1 - x0) * k / 5, y0 + (y1 - y0) * k / 5, c, 2);
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return platform_door_hi;
},
function(){
const underwater_city_hi = (() => {
  // 海底都市の夜景　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const sea = ramp(["#070a26", "#0b0f33", "#101a4a", "#162660", "#1c3575", "#254889", "#2f5d9c", "#4680b8"]);
  const tower = M(["#0e1640", "#1a2a5e", "#2a3e7a"], TX.noise(0.5, 0.3));
  const rock = M(["#120e2c", "#1b1640", "#2a2352", "#3b3264", "#4c4278", "#6a5c94"], TX.noise(0.55, 0.55));
  const glass = ramp(["#10305a", "#1a4470", "#1f5a84", "#2e749c", "#4c9cb8", "#8fe4e8"]);
  const bg = sprite(() => {
    rr(5.5, 5.5, 59, 59, 7, (l, u, v, x, y) => pick(sea, (62 - v) / 58 * 0.9 + (vn(u * 0.11, v * 0.2) - 0.5) * 0.14, x, y));
  });
  const city = sprite(() => {
    // 遠くの塔
    for (const t of [[11, 29, 3], [34, 16, 4], [58.5, 26, 3]]) {
      rect(t[0] - t[2] + 0.5, t[1], t[2] * 2 - 1, 52 - t[1], tower);
      ell(t[0], t[1], t[2], t[2] * 1.3, tower);
      line(t[0], t[1] - t[2] * 1.3 - 3, t[0], t[1] - t[2] * 1.2, "#2a3e7a", 2);
      for (let y = t[1] + 2; y < 46; y += 2.4) line(t[0] - t[2] + 1, y + 1.2, t[0] + t[2] - 1, y + 1.2, "#122050");
    }
    part(() => poly([[5.5, 52], [14, 48.5], [24, 53], [38, 50], [52, 54], [64.5, 50], [64.5, 60], [60, 64.5], [10, 64.5], [5.5, 60]], rock), "#0b0f33");
    for (let k = 0; k < 40; k++) dot(8 + h2(k, 5) * 54, 57 + h2(k, 6) * 6, k % 3 ? "#6a5c94" : "#0e0a22", 2);
    // 連絡管
    for (const p of [[[18, 46], [34, 42]], [[40, 43], [53, 48]]]) {
      part(() => {
        path(p, 2.4, 2.4, ["#163c5c", "#2c5c80", "#4b8fa8", "#8fd0d8", "#d8fbff"]);
        for (let q = 0.12; q < 1; q += 0.19) {
          const x = p[0][0] + (p[1][0] - p[0][0]) * q, y = p[0][1] + (p[1][1] - p[0][1]) * q;
          line(x - 0.4, y - 2.2, x + 0.4, y + 2.2, "#1a3c5c", 2);
          dot(x + 1.4, y, "#ffe890", 3);
        }
      }, "#0b0f33");
    }
    function dome(cx, cy, r) {
      part(() => {
        scan(cx - r, cy - r, cx + r, cy, (u, v, x, y) => {
          const d = Math.hypot(u - cx, v - cy) / r;
          if (d > 1 || v > cy) return 0;
          if (d > 0.93) return pick(glass, 1 - (u - cx + r) / r * 0.22, x, y);
          return pick(glass, d * d * 0.55 + 0.1 - (u - cx + v - cy) / r * 0.14, x, y);
        });
        // ガラスの枠
        for (const k of [-0.66, -0.25, 0.25, 0.66]) {
          const pts = [];
          for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push([cx + Math.sin(a) * r * k, cy - Math.cos(a) * r * 0.97]); }
          curve(pts, "#5aa8c4");
        }
        for (const k of [0.4, 0.7]) {
          const w = r * Math.sqrt(1 - k * k);
          line(cx - w, cy - r * k, cx + w, cy - r * k, "#3e86a4");
        }
        for (let a = 3.45; a < 4.45; a += 0.04) dot(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), "#d8fbff", 2);
        dot(cx + Math.cos(4.75) * (r - 2), cy + Math.sin(4.75) * (r - 2), "#ffffff", 3);
        line(cx, cy - r - 2.4, cx, cy - r, "#8fd0d8", 2);
        dot(cx - 0.4, cy - r - 3, "#ff9070", 3);
      }, "#0b0f33");
      part(() => {
        rr(cx - r - 1.2, cy - 0.4, r * 2 + 2.4, 4.4, 1.2, M(["#262e58", "#3b4472", "#5a689a", "#8496c4", "#b4c4e8"], TX.brush(0.2)));
        for (let x = cx - r + 0.6; x < cx + r; x += 2.6) rect(x, cy + 1.4, 1.2, 1.2, "#ffd45e");
      }, "#0b0f33");
    }
    dome(17, 49, 9);
    dome(52.5, 51, 10);
    dome(36, 48, 14);
  }, null);
  const domes = [[17, 49, 9, 2], [52.5, 51, 10, 5], [36, 48, 14, 1]];
  const windows = [];
  for (const d of domes) {
    for (let j = 0; j < 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const x = d[0] + i * 3 + (j % 2), y = d[1] - 3.2 - j * 3.3;
        if (Math.hypot(x - d[0], y - d[1]) > d[2] - 2.6 || h2(i + 9 + d[3] * 7, j) > 0.78) continue;
        windows.push([x, y, windows.length]);
      }
    }
  }
  function fish(x, y, dir, s, c1, c2) {
    if (x < 9 || x > 61) return;
    const q = M([c1, c2]);
    ell(x, y, 3.6 * s, 1.7 * s, q);
    poly([[x - 3 * s * dir, y], [x - 6 * s * dir, y - 2.2 * s], [x - 5.2 * s * dir, y], [x - 6 * s * dir, y + 2.2 * s]], c1);
    poly([[x - 1 * dir, y - 1.4 * s], [x - 2 * dir, y - 2.8 * s], [x + 1 * dir, y - 1.5 * s]], c1);
    dot(x + 2 * s * dir, y - 0.5, "#dff8ff", 2);
  }
  function scene(f, ph) {
    paste(bg);
    // ゆれる光の筋
    on(() => {
      for (const b of [[18, 3.6], [40, 6], [53, 2.8]]) {
        scan(b[0] - 15, 7, b[0] + b[1] + 3, 36, (u, v, x, y) => {
          const k = u - (b[0] - (v - 8) * 0.35 + Math.sin(ph + b[0]) * 1.5);
          return k > 0 && k < b[1] && BY[((y & 3) << 2) | (x & 3)] + 0.47 > 0.3 + v / 55 ? pick(sea, 0.98 - v / 60, x, y) : 0;
        });
      }
    });
    paste(city);
    // 塔の灯り
    for (const t of [[11, 29], [34, 16], [58.5, 26]]) {
      for (let y = t[1] + 1; y < 40; y += 4.8) {
        const c = (Math.round(y) + Math.floor(f / 12)) % 3 ? "#7fc8d8" : "#ffd978";
        dot(t[0] - 1.2, y, c, 2); dot(t[0] + 0.8, y + 2.4, c, 2);
      }
    }
    for (const w of windows) {
      const lit = (w[2] + Math.floor(f / 8)) % 7 !== 0;
      rr(w[0] - 0.9, w[1] - 1, 1.8, 2.2, 0.7, lit ? (w[2] % 3 ? ["#e8942c", "#ffd45e", "#fff0a0"] : ["#ffd45e", "#fff3b8", "#ffffff"]) : ["#204a70", "#365a80"]);
    }
    // 海藻
    for (const w of [[9, 14, 0], [26.5, 8, 2], [61, 12, 4]]) {
      const pts = [];
      for (let k = 0; k <= w[1]; k++) pts.push([w[0] + Math.sin(k * 0.55 - ph * 2 + w[2]) * 1.5 * cl(k / 4, 0, 1), 62.5 - k]);
      part(() => {
        path(pts, 1.3, 0.5, ["#123c38", "#1d5e54", "#2f8a6a", "#5cc08a"]);
        for (let k = 2; k < w[1]; k += 3) ell(pts[k][0] + (k % 2 ? 1.4 : -1.4), pts[k][1], 1.5, 0.8, ["#1d5e54", "#2f8a6a", "#5cc08a"]);
      }, "#0b0f33");
    }
    part(() => fish(f * 1.5 - 2, 18 + Math.sin(ph * 2), 1, 1, "#3c6c9c", "#9cccec"), "#0b0f33");
    part(() => fish(f * 1.5 - 10, 23.5 + Math.sin(ph * 2 + 1), 1, 0.75, "#34608c", "#7ab0d8"), "#0b0f33");
    part(() => fish(72 - ((f + 20) % 48) * 1.5, 11, -1, 0.9, "#3c6c9c", "#8cc0e0"), "#0b0f33");
    // 泡
    for (const b of [[13, 0, 1.3], [29, 17, 0.8], [44, 30, 0.9], [57, 9, 1.4], [23, 36, 0.8]]) {
      const t = (f + b[1]) % 48;
      const y = 53 - t, x = b[0] + Math.sin(t * 0.4);
      if (y < 9) continue;
      const r = b[2];
      for (let a = 0; a < 16; a++) fx(x + Math.cos(a / 16 * 6.283) * r, y + Math.sin(a / 16 * 6.283) * r, a > 8 ? "#bfefff" : "#6cb4dc");
      fx(x - r * 0.4, y - r * 0.4, "#ffffff", 2);
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return underwater_city_hi;
},
function(){
const stalagmite_field_hi = (() => {
  // 石筍の群れ　12fps・48コマ
  // 座標は70マス基準で指定し、164pxの画素ごとに陰影と質感を計算する
  const S = 164, Z = S / 70, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const post = [];
  const pool = [];
  let depth = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const K = hex("#251728");
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(list) {
    const src = list.map(hex), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  function pick(r, l, x, y) {
    const k = (l * (r.length - 1) + BY[((y & 3) << 2) | (x & 3)] * 1.3 + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }

  // 質感用のノイズ表
  const NT = new Float32Array(65536);
  for (let i = 0, s = 12345; i < 65536; i++) {
    s = (Math.imul(s, 1103515245) + 12345) | 0;
    NT[i] = ((s >>> 16) & 1023) / 1023;
  }
  function h2(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    noise: (s, a) => (u, v) => (vn(u * s, v * s) * 0.65 + vn(u * s * 2.7 + 9, v * s * 2.7 + 5) * 0.35 - 0.5) * a,
    speck: (t, a) => (u, v, x, y) => { const n = h2(x, y); return n > t ? a : n < 1 - t ? -a : 0; },
    wood: (ang, fq, a) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      return (u, v, x, y) => {
        const p = u * c + v * s, q = -u * s + v * c;
        const g = Math.sin((q * fq + vn(p * 0.18, q * 0.5) * 2.6) * 6.283);
        return (g > 0.72 ? -a : g < -0.8 ? a * 0.6 : 0) + (vn(p * 0.5, q * 3) - 0.5) * a;
      };
    },
    weave: (p, a) => (u, v, x, y) => {
      const i = (x / p) | 0, j = (y / p) | 0;
      return ((i + j) & 1 ? (x % p === 0 ? -a : a * 0.5) : (y % p === 0 ? -a : a * 0.1)) + (h2(x, y) - 0.5) * a * 0.6;
    },
    brush: a => (u, v, x, y) => (vn(u * 0.35, v * 7) - 0.5) * a
  };
  // 色指定（文字列・色配列・関数）を画素の色を返す関数にそろえる
  function M(c, tex) {
    if (typeof c === "function") return c;
    if (typeof c === "string") {
      if (!tex) { const v = hex(c); return () => v; }
      c = [c, c];
    }
    const r = ramp(c);
    return tex ? (l, u, v, x, y) => pick(r, l + tex(u, v, x, y), x, y) : (l, u, v, x, y) => pick(r, l, x, y);
  }

  function layer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: 0, y1: 0 }; }
  const fb = layer();
  let T = fb;
  function set(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    T.d[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0 * Z)), xb = Math.min(S - 3, Math.ceil(x1 * Z));
    const ya = Math.max(2, Math.floor(y0 * Z)), yb = Math.min(S - 3, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, v, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function lit(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2; }
  function ell(cx, cy, rx, ry, c) {
    const m = M(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : m(lit(nx, ny, Math.sqrt(1 - d)), u, v, x, y);
    });
  }
  function inPoly(p, u, v) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, c) {
    const m = M(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (u, v, x, y) => inPoly(p, u, v) ? m(1 - ((u - a) / (e - a + 1) * 0.55 + (v - b) / (f - b + 1) * 0.45), u, v, x, y) : 0);
  }
  // 角丸の箱。左上の縁は明るく、右下の縁は暗い
  function rr(x0, y0, w, h, r, c) {
    const m = M(c), cx = x0 + w / 2, cy = y0 + h / 2;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = Math.abs(u - cx) - (w / 2 - r), dv = Math.abs(v - cy) - (h / 2 - r);
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - r;
      if (d > 0) return 0;
      let l = 0.72 - (u - x0) / w * 0.24 - (v - y0) / h * 0.24;
      if (d > -0.9) l += (du > dv ? (u < cx ? 0.2 : -0.24) : (v < cy ? 0.24 : -0.24));
      return m(l, u, v, x, y);
    });
  }
  function rect(x, y, w, h, c) { rr(x, y, w, h, 0, c); }
  // 太さが変わる丸い棒の連なり
  function path(p, r0, r1, c) {
    const m = M(c), n = p.length - 1, R = Math.max(r0, r1), sg = [];
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let i = 0; i < n; i++) {
      const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1];
      sg.push([p[i][0], p[i][1], dx, dy, dx * dx + dy * dy || 1, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    }
    scan(a - R, b - R, e + R, f + R, (u, v, x, y) => {
      let best = 0, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const s = sg[i];
        let t = ((u - s[0]) * s[2] + (v - s[1]) * s[3]) / s[4];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = u - s[0] - t * s[2], py = v - s[1] - t * s[3], r = s[5] + s[6] * t;
        const q = 1 - (px * px + py * py) / (r * r);
        if (q > best) { best = q; bx = px / r; by = py / r; }
      }
      return best > 0 ? m(lit(bx, by, Math.sqrt(best)), u, v, x, y) : 0;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) { path([[x0, y0], [x1, y1]], r0, r1, c); }
  // w画素の太さの線
  function line(x0, y0, x1, y1, c, w = 1) {
    const m = M(c), ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n), y = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, m(0.5, x / Z, y / Z, x + k, y + j));
    }
  }
  function curve(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  // すでに描いた画素の上だけに重ねる
  function on(fn) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.d[i] && prev.d[i]) prev.d[i] = L.d[i];
        L.d[i] = 0;
      }
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 部品を別の層に描き、下の絵との境目に線を入れて重ねる
  function part(fn, edge) {
    const prev = T, L = pool[depth] || (pool[depth] = layer());
    depth++;
    T = L; fn(); T = prev;
    const e = edge === undefined ? K : edge ? hex(edge) : 0;
    const d = L.d;
    if (L.x1 >= L.x0) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (d[i]) set(x, y, d[i]);
          else if (e && prev.d[i] && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) prev.d[i] = e;
        }
      }
      for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    L.x0 = L.y0 = S; L.x1 = L.y1 = 0;
    depth--;
  }
  // 動かない部品は先に一度だけ描く。値1は「下に絵があれば境目の線」
  function sprite(fn, edge) {
    const L = layer(), prev = T;
    T = L; fn(); T = prev;
    const d = L.d;
    if (edge !== null) {
      for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
        for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
          const i = y * S + x;
          if (!d[i] && (d[i - 1] > 1 || d[i + 1] > 1 || d[i - S] > 1 || d[i + S] > 1)) d[i] = 1;
        }
      }
      L.x0--; L.y0--; L.x1++; L.y1++;
    }
    L.e = edge ? hex(edge) : K;
    return L;
  }
  function stamp(L, x, y, v) {
    if (v > 1) set(x, y, v);
    else if (v === 1 && T.d[y * S + x]) set(x, y, L.e);
  }
  function paste(L, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.d[y * S + x];
        if (v) stamp(L, x + ox, y + oy, v);
      }
    }
  }
  // 支点(cx,cy)で角度aだけ回し、拡大率sと平行移動(dx,dy)を加えて重ねる
  function spin(L, a, cx, cy, dx = 0, dy = 0, s = 1) {
    const px = cx * Z, py = cy * Z, ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const ca = Math.cos(a) / s, sa = Math.sin(a) / s;
    let R = 0;
    for (const qx of [L.x0, L.x1 + 1]) for (const qy of [L.y0, L.y1 + 1]) R = Math.max(R, Math.hypot(qx - px, qy - py) * s);
    const xa = Math.max(2, Math.floor(px + ox - R)), xb = Math.min(S - 3, Math.ceil(px + ox + R));
    const ya = Math.max(2, Math.floor(py + oy - R)), yb = Math.min(S - 3, Math.ceil(py + oy + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px - ox, qy = y + 0.5 - py - oy;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const v = L.d[sy * S + sx];
        if (v) stamp(L, x, y, v);
      }
    }
  }

  // 輪郭を付けない効果（湯気・水滴・光）
  function px(x, y, c) { if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push(y * S + x, c); }
  function fx(x, y, c, w = 1) {
    const v = hex(c), ax = Math.floor(x * Z), ay = Math.floor(y * Z);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(ax + k, ay + j, v);
  }
  function spark(x, y, r, c) {
    const ax = Math.round(x * Z), ay = Math.round(y * Z), v = hex(c), W = hex("#ffffff"), R = Math.round(r * Z);
    for (let k = 1; k <= R; k++) {
      const q = k <= R * 0.45 ? W : v;
      px(ax - k, ay, q); px(ax + k, ay, q); px(ax, ay - k, q); px(ax, ay + k, q);
    }
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px(ax + k, ay + j, j && k ? v : W);
  }
  // 丸いふんわりした玉。fadeが大きいほど網点状に薄くなる
  function puff(x, y, r, c1, c2, fade = 0) {
    const a = hex(c1), b = hex(c2), cx = x * Z, cy = y * Z, R = r * Z;
    for (let yy = Math.floor(cy - R); yy <= cy + R; yy++) {
      for (let xx = Math.floor(cx - R); xx <= cx + R; xx++) {
        const nx = (xx + 0.5 - cx) / R, ny = (yy + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d > 1 || BY[((yy & 3) << 2) | (xx & 3)] + 0.5 < fade + (d > 0.7 ? 0.25 : 0)) continue;
        px(xx, yy, nx * 0.5 + ny * 0.8 > 0.3 ? b : a);
      }
    }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    for (let k = 0; k < 12; k++) {
      const q = k / 11;
      puff(x + Math.sin(k * 0.55 + t * 6.283 + off) * (0.6 + q * 1.3), y - t * h * 0.8 - k * 0.55,
        0.95 - Math.abs(q - 0.5) * 0.7, "#ffffff", "#aebadc", cl(t * 0.7 + q * 0.25 - 0.1, 0, 0.8));
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }

  function flush() {
    const d = fb.d;
    data.fill(0);
    for (let i = S, e = S * S - S; i < e; i++) {
      const c = d[i];
      if (c) { data[i] = c; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = mix(K, n, 0.16);
    }
    for (let i = 0; i < post.length; i += 2) data[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }
  function render(frame, scene) {
    fb.d.fill(0);
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  }

  const lime = ["#5c463c", "#8c7566", "#b7a08c", "#dcc9b0", "#f2e6cf", "#fffaec", "#ffffff"];
  const rockC = ["#1e1826", "#2f2636", "#463a4a", "#615260", "#7f6c73", "#9c8888", "#bca89c"];
  const stone = TX.noise(0.55, 0.5);
  const rock = M(rockC, stone);
  const lr = ramp(lime);
  function column(x, base, top, w, seed) {
    part(() => {
      const h = base - top;
      scan(x - w - 2, top - 1, x + w + 2, base, (u, v, px2, py) => {
        const t = (v - top) / h;
        if (t < 0 || t > 1) return 0;
        const ring = (v - top + seed + Math.sin(u * 0.9 + seed) * 0.5) % 4.6;
        const bump = ring > 3.4 ? (ring - 3.4) * 0.8 : 0;
        const half = 1.1 + (w - 1.1) * Math.pow(t, 1.35) + bump + (vn(v * 0.7, seed) - 0.5) * 0.9;
        const q = (u - x) / half;
        if (Math.abs(q) > 1 || (t < 0.06 && Math.hypot(u - x, v - top - 1.4) > 1.5)) return 0;
        let l = lit(q * 0.95, -0.1, Math.sqrt(1 - q * q * 0.9)) * 0.92 - t * 0.1;
        if (ring < 0.7 && t > 0.12) l -= 0.18;
        else if (ring > 3.6) l += 0.1;
        // 流れた跡の縦すじ
        l += (vn(u * 2.1 + seed, v * 0.24) - 0.5) * 0.26 + (h2(px2, py) > 0.94 ? 0.14 : 0);
        return pick(lr, l, px2, py);
      });
      ell(x, top + 1.3, 1.6, 1.7, M(lime, TX.noise(1.2, 0.2)));
      ell(x, base, w + 2, 2.6, M(lime.slice(0, 5), stone));
      line(x - 0.8, top + 0.6, x - 0.2, top + 0.2, "#ffffff", 2);
    }, "#4a3440");
  }
  const scenery = sprite(() => {
    part(() => {
      poly([[21, 4.5], [51, 4.5], [48, 9], [43, 8], [39, 11.5], [32, 10], [27, 9.5]], rock);
      for (const s of [[36, 9, 17, 2.8], [27.5, 8, 12, 1.8], [45, 8, 11, 1.5], [31.5, 9, 12.4, 1.1]]) {
        path([[s[0], s[1]], [s[0], (s[1] + s[2]) / 2], [s[0], s[2]]], s[3], 0.4, M(lime, TX.noise(1, 0.35)));
        line(s[0] - 0.4, s[1] + 1, s[0] - 0.2, s[2] - 1.5, "#fffaec");
      }
    });
    part(() => ell(35, 56, 29.5, 8.4, rock));
    ell(33, 54, 23, 5, M(rockC.slice(2), stone));
    for (let k = 0; k < 14; k++) {
      const x = 12 + h2(k, 21) * 46, y = 55 + h2(k, 22) * 7;
      curve([[x, y], [x + 1.6, y + 0.6], [x + 3.4, y + 0.3]], "#2f2636");
    }
    column(17, 52, 30, 5, 1);
    column(53, 52, 26, 5, 3);
    column(36, 54, 29, 7, 0.4);
    column(26, 57, 45, 3.6, 2.2);
    column(48, 58, 43, 4.2, 4);
    column(10, 57, 49, 2.6, 1.6);
    column(61, 56, 47, 2.6, 3.4);
    for (const p of [[18, 61, 3], [39, 60.5, 2.8], [57, 60, 3], [31, 62, 2.4], [44, 62.5, 1.8]]) part(() => ell(p[0], p[1], p[2], p[2] * 0.6, rock));
  });
  const water = ["#14609c", "#2f88d0", "#4fb0ee", "#8fd8ff", "#e8faff"];
  function scene(f, ph) {
    paste(scenery);
    const t = f % 24;
    if (t < 7) {
      part(() => {
        ell(36, 17.4 + t * 0.2, 0.7 + t * 0.15, 0.7 + t * 0.2, water);
        dot(35.6, 17 + t * 0.2, "#ffffff", 2);
      }, "#1a4a7c");
    } else if (t < 13) {
      const y = 18.5 + (t - 6) * (t - 6) * 0.25 + (t - 6) * 0.3;
      line(36, y - 4, 36, y - 1.6, "#bfe8ff");
      part(() => {
        ell(36, y, 1.1, 1.5, water);
        dot(35.6, y - 0.6, "#ffffff", 2);
      }, "#1a4a7c");
    } else {
      const r = (t - 12) * 0.9;
      const ring = (rr0, c) => {
        for (let a = 0; a < 64; a++) {
          if (t >= 21 && a % 3 === 0) continue;
          fx(36 + Math.cos(a / 64 * 6.283) * rr0, 29.6 + Math.sin(a / 64 * 6.283) * rr0 * 0.4, c, Math.sin(a / 64 * 6.283) > 0 ? 2 : 1);
        }
      };
      ring(r, t < 18 ? "#4fb0ee" : "#9fd4f4");
      if (r > 3) ring(r - 2.6, "#8fd8ff");
      if (t < 17) {
        const k = t - 12;
        for (const d of [[-1, 0], [-0.5, 1], [0.5, 1], [1, 0]]) {
          const x = 36 + d[0] * (1.6 + k * 0.9), y = 28.6 - k * (1 + d[1] * 0.4) + k * k * 0.16;
          fx(x, y, "#8fd8ff", 2); fx(x, y, "#ffffff");
        }
      }
    }
    for (const s of [[52, 29, 0], [15, 34, 8], [34, 36, 16]]) {
      const k = (f + 24 - s[2]) % 24;
      if (k < 9) spark(s[0], s[1], k < 3 || k > 5 ? 0.9 : 1.7, "#fff6b0");
    }
  }

  return function(frame = 0) {
    return render(frame, scene);
  };
})();
return stalagmite_field_hi;
}
]);
