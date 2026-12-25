window.pixelBatch("4761-hi",[
function(){
const cartesian_diver_hi = (() => {
  // 浮沈子　12fps・48コマ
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

  const water = ramp("1d2f6e 2c56b0 3f8be0 74c0f4 a4dcff e2f6ff");
  const redM = mat("4a0712 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a0", grain(0.3, 0.05));
  const capM = mat("3a0712 6e0f1e a3162a d02432 ec3d3c ffb0a0");
  const clear = mat("4a4a66 9aa0bc c6cce0 eef1fa ffffff");
  const skin = mat("8a4a38 b0664a dc9670 f5bf94 ffe0c0", grain(0.35, 0.05));
  const cap_ = layer(() => {
    cylr(27, 6, 15, 8, capM, { v: 0.04 });
    for (let x = 28.6; x < 41; x += 2.2) { line(x, 8, x, 13, hex("6e0f1e")); line(x + 0.6, 8, x + 0.6, 13, hex("ec3d3c")); }
    box(27, 5.8, 15, 2, 0.8, capM, { v: 0.85 });
    cylr(25.8, 13, 17.4, 3.2, clear);
  });
  const diver = layer(() => {
    live(() => ell(34, 25, 6.2, 6.2, redM), hex("3a0712"));
    for (const d of [-1, 1]) live(() => {
      seg(34 + d * 3, 31, 34 + d * 5, 36, 1.9, 1.9, redM, -0.08);
      ell(34 + d * 5.4, 36.4, 2.2, 1.4, mat("8a5412 c8861c f5bc32 ffe36a"));
    }, hex("3a0712"));
    live(() => {
      cylr(30, 29, 8.4, 7.4, redM, { v: 0.02 });
      line(30.2, 33, 38.2, 33, hex("f5bc32"), 2);
      dot(34.2, 30.8, hex("ffe36a"), 3);
    }, hex("3a0712"));
    live(() => { ell(34, 25, 4.1, 3.5, mat("2c56b0 74c0f4 bfe8ff ffffff"), 0.08); }, hex("8a5412"));
    ell(34, 21.6, 1.4, 1, mat("8a5412 f5bc32 ffe36a fff6b8"));
    line(31.6, 23.6, 33, 22.8, WHITE, 2);
    dot(32.6, 25.2, hex("251728"), 2); dot(35.8, 25.2, hex("251728"), 2);
    line(33.4, 27, 35, 27, hex("a3162a"));
  });

  function scene(t) {
    const u = (t + 0.05) % 1;
    const sq = ease(u, 0.1, 0.25) - ease(u, 0.58, 0.72);
    const sink = ease(u, 0.2, 0.52) - ease(u, 0.66, 0.96);
    const w = y => y > 24 && y < 58 ? sq * 3.5 * sin((y - 24) / 34 * PI) : 0;
    const half = y => {
      if (y < 15 || y > 63.4) return -1;
      const neck = y < 23 ? 7 - (y - 15) * 0.875 : 0;
      const round = y > 58 ? (y - 58) * (y - 58) * 0.22 : 0;
      const rib = (y > 41.6 && y < 42.8) || (y > 50.6 && y < 51.8) ? 0.5 : 0;
      return 14.4 - w(y) - neck - round - rib;
    };
    const cx = 34.4;
    live(() => {
      area(19, 15, 50, 64, (lx, ly, x, y) => {
        const h = half(ly);
        const d = h - abs(lx - cx);
        if (h < 0 || d < 0) return 0;
        const n = (lx - cx) / h;
        if (d < 0.5) return water[n < 0 ? 17 : 13];
        if (ly < 19.4) return pick(water, 0.9 - n * 0.2, x, y, 0.05);
        const surf = 19.8 + sin(lx * 0.9 + t * TAU * 2) * 0.35 * (1 + sq);
        if (ly < surf) return water[21];
        let v = 0.66 - (ly - 20) / 44 * 0.34 - n * 0.12 - n * n * 0.14;
        if (n > -0.8 && n < -0.56) v += 0.22;
        if (n > 0.66 && n < 0.8) v += 0.12;
        v += max(0, sin(lx * 0.8 + ly * 0.35 - t * TAU * 2) - 0.9) * 0.9;
        if (ly > 61) v += 0.2;
        if ((ly > 42.4 && ly < 42.9) || (ly > 51.4 && ly < 51.9)) v += 0.2;
        return pick(water, v, x, y, 0.06);
      });
    }, hex("1d2f6e"));
    blit(cap_);
    const y = 27 + sink * 24 + sin(t * TAU * 3) * (1 - sq);
    const x = 34.2 + sin(t * TAU * 2) * 0.8;
    blit(diver, x - 34, y - 27);
    live(() => {
      for (const d of [-1, 1]) {
        tube([[x + d * 4, y + 2.6, 1.4], [x + d * 8.6, y + 1 - sink * 2, 1.4]], redM, 0.05);
        ell(x + d * 9, y + 1 - sink * 2, 1.6, 1.6, skin, 0.1);
      }
    }, hex("3a0712"));
    for (let i = 0; i < 8; i++) {
      const q = (t * 2 + i / 8) % 1;
      const bx = 26 + (i * 7) % 16 + sin(q * 9 + i), by = 58 - q * 36;
      const r = 0.6 + (i % 3) * 0.35;
      live(() => { ell(bx, by, r, r, mat("74c0f4 bfe8ff ffffff"), 0.15); dot(bx - 0.3, by - 0.4, WHITE); }, i % 3 === 2 ? hex("2c56b0") : 0);
    }
    // ラベル代わりの反射
    live(() => {
      for (let yy = 26; yy < 56; yy += 0.45) {
        const xx = cx - half(yy) + 2.4;
        dot(xx, yy, WHITE, yy < 40 ? 2 : 1);
        if (yy < 34) dot(xx + 1.6, yy, hex("e2f6ff"));
      }
    }, 0);
    // 押す指
    for (const d of [-1, 1]) {
      const tip = cx + d * (20 - sq * 7);
      live(() => {
        tube([[tip + d * 3, 48, 3], [tip + d * 6.4, 49.4, 3.3]], skin, -0.08);
        tube([[tip, 41, 3.5], [tip + d * 6.4, 43.4, 4]], skin);
        ell(tip - d * 0.4, 39.8, 2, 1.4, mat("dc9670 f5bf94 ffe0c0 fff0e0"), 0.1);
        line(tip + d * 3.4, 39.6, tip + d * 3.8, 44.6, hex("b0664a"));
      }, hex("5e3220"));
    }
    if (sq > 0.3 && sq < 0.99) for (const d of [-1, 1]) {
      line(cx + d * 21, 33, cx + d * 25, 29, hex("f5bc32"), 3);
      line(cx + d * 22, 52, cx + d * 26, 56, hex("f5bc32"), 3);
    }
    spark(25, 30, max(0, sin(t * TAU)) * 7, hex("bfe8ff"));
  }

  return play(scene);
})();
return cartesian_diver_hi;
},
function(){
const neck_collar_hi = (() => {
  // 頸椎カラー　12fps・48コマ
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

  const foamC = "7a4a3a b0664a dc9670 f5bf94 ffe0c0 fff2e0";
  const foam = mat(foamC, (x, y) => (h2(x, y) - 0.5) * 0.09 + (((x % 4 === 0) && (y % 4 === 0)) ? -0.14 : 0));
  const inner = mat("5e3220 87492a b0664a dc9670 f5bf94", grain(0.5, 0.1));
  const strapM = mat("2a2438 4a4a66 6f7393 9aa0bc c6cce0", weave(0.09));
  const hook = mat("16121f 2a2438 4a4a66 6f7393 9aa0bc", (x, y) => h2(x, y) > 0.7 ? 0.22 : h2(x, y) < 0.3 ? -0.2 : 0);
  const deep = hex("5e3220");
  const back = layer(() => {
    area(9, 15, 59, 37, (lx, ly, x, y) => {
      const hole = (px, py) => ((px - 34) / 17) ** 2 + ((py - 27) / 6.5) ** 2 <= 1;
      const d = ((lx - 34) / 25) ** 2 + ((ly - 26) / 11) ** 2;
      if (d > 1 || hole(lx, ly)) return 0;
      const n = (lx - 34) / 25;
      let v = 0.66 - n * 0.22 - (ly - 26) * 0.012;
      if (hole(lx, ly - 2.6)) v -= 0.34;
      else if (hole(lx, ly - 4) || hole(lx, ly + 1.6)) v += 0.16;
      if (d > 0.9) v += ly < 26 ? 0.18 : -0.14;
      return col(inner, v + 0.14, x, y, lx, ly);
    });
  });
  const top = x => 26 + 11 * sqrt(max(0, 1 - ((x - 34) / 25) ** 2)) - 1 + (abs(x - 34) < 9 ? -5 * cos((x - 34) / 9 * PI / 2) : 0);
  const hgt = x => 16 + (abs(x - 34) < 9 ? 5 * cos((x - 34) / 9 * PI / 2) : 0);
  const front = layer(() => {
    area(9, 24, 59.5, 60, (lx, ly, x, y) => {
      if (lx < 9 || lx > 59) return 0;
      const y0 = top(lx), y1 = y0 + hgt(lx);
      if (ly < y0 || ly > y1) return 0;
      const n = (lx - 34) / 25.5;
      let v = lt(n * 0.9, 0, sqrt(1 - n * n * 0.81)) * 0.62 + 0.24;
      const q = (ly - y0) / (y1 - y0);
      if (q < 0.12) v += 0.2; else if (q > 0.84) v -= 0.22; else v += sin(q * PI) * 0.06;
      return col(foam, v, x, y, lx, ly);
    });
    for (let x = 11; x < 57; x += 1.8) { dot(x, top(x) + 3.2, hex("b0664a")); dot(x, top(x) + hgt(x) - 3.4, hex("b0664a")); }
    for (const x of [17, 23.5]) {
      ell(x, 43, 2.4, 3.2, foam, -0.2);
      ell(x + 0.2, 43.3, 1.5, 2.2, mat("3d2018 5e3220 87492a"), -0.1);
    }
    live(() => {
      box(37, 38, 14, 10, 1, hook, { v: 0.5 });
      line(37.6, 38.6, 50.4, 38.6, hex("9aa0bc"));
    }, deep);
  });
  const light = mat("123f33 1f6b45 329a52 62c45a a8e66e e8ffd0");

  function scene(t) {
    const u = (t + 0.6) % 1;
    const close = ease(u, 0.12, 0.45) - ease(u, 0.86, 0.99);
    const ok = u > 0.47 && u < 0.86;
    const bob = sin(t * TAU);
    blit(back, 0, bob); blit(front, 0, bob);
    const ex = 62 - close * 24, lift = (1 - close) * 9;
    live(() => {
      poly([[58, 35 + bob], [ex, 39 + bob - lift], [ex, 49 + bob - lift], [58, 46 + bob]], strapM, { v: 0.54, g: 0.4, b: 1.2 });
      line(ex + 3, 40.8 + bob - lift, 56.6, 37.6 + bob, hex("c6cce0"));
      line(ex + 3, 47.2 + bob - lift, 56.6, 44.2 + bob, hex("2a2438"));
    }, hex("16121f"));
    live(() => {
      box(ex - 2, 39 + bob - lift, 6.4, 11, 1.4, strapM, { v: 0.62, g: 0.35 });
      box(ex - 0.8, 40.4 + bob - lift, 3.8, 8.2, 0.8, hook, { v: 0.5 });
      for (let y = 41.4; y < 49; y += 1.8) dot(ex + 0.9, y + bob - lift, hex("c6cce0"), 2);
    }, hex("16121f"));
    if (ok) {
      const s = ease(u, 0.47, 0.56);
      if (s > 0.1) live(() => {
        ell(34, 11, 8.2 * s, 8.2 * s, light, -0.04);
        ell(34, 11, 6.2 * s, 6.2 * s, light, 0.08);
      }, hex("123f33"));
      if (s > 0.8) live(() => {
        path([[30, 11.4], [33, 14.4], [39, 8]], WHITE, 4);
      }, hex("1f6b45"));
      const r = 10 + ((u * 6) % 1) * 3;
      for (let a = 0; a < 8; a++) {
        const c = cos(a / 8 * TAU), sn = sin(a / 8 * TAU);
        line(34 + c * r * 1.2, 11 + sn * r * 0.8, 34 + c * (r + 1.4) * 1.2, 11 + sn * (r + 1.4) * 0.8, hex("62c45a"), 2);
      }
      if (u < 0.6) spark(ex + 2, 37, 7);
    } else {
      live(() => {
        ell(34, 11, 4.2, 4.2, strapM, -0.04);
        ell(34, 11, 2.4, 2.4, hook, 0.1);
        dot(33, 10, hex("eef1fa"), 2);
      }, hex("16121f"));
    }
    spark(15, 40 + bob, max(0, sin(t * TAU * 2)) * 5);
  }

  return play(scene);
})();
return neck_collar_hi;
},
function(){
const bronchial_tree_hi = (() => {
  // 気管支の樹　12fps・48コマ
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

  const pinkC = "6a1a30 a8405c d0607a f7a0b4 ffc4cc ffe4e4";
  const flesh = mat(pinkC, grain(0.55, 0.1));
  const sac = mat("7a2440 b84c6c e27890 f7a0b4 ffd3e0 fff0f0", grain(0.8, 0.14));
  const cart = mat("6f5a70 9a8494 c6b0bc ecdce0 ffffff", grain(0.4, 0.06));
  const tips = [], paths = [], br = [], nodes = [];
  const grow = (x, y, a, len, w, depth, trail) => {
    const x1 = x + sin(a) * len, y1 = y + cos(a) * len;
    br.push([x, y, x1, y1, w, depth]);
    const tr = trail.concat([[x1, y1]]);
    if (depth === 0) { tips.push([x1, y1]); paths.push(tr); return; }
    const s = depth === 3 ? 0.66 : depth === 2 ? 0.52 : 0.44;
    nodes.push([x1, y1, w * 0.7]);
    grow(x1, y1, a * 0.55 - s, len * 0.86, w * 0.68, depth - 1, tr);
    grow(x1, y1, a * 0.55 + s, len * 0.86, w * 0.68, depth - 1, tr);
  };
  for (const d of [-1, 1]) grow(34.3, 24, d * 0.85, 9.4, 4, 3, [[34.3, 6], [34.3, 24]]);
  const tree = layer(() => {
    for (const [x0, y0, x1, y1, w, depth] of br) {
      tube([[x0, y0, w], [x1, y1, max(1, w * 0.75)]], (v, x, y, lx, ly, s) => col(flesh, v + (depth > 1 && (s % 2.4) < 0.8 ? 0.16 : 0), x, y, lx, ly));
    }
    for (const [x, y, r] of nodes) ell(x, y, max(1, r), max(1, r), flesh);
  });
  const trunk = layer(() => {
    live(() => {
      cylr(29, 5, 10.6, 19, flesh, { v: 0.02 });
      poly([[29, 23], [39.6, 23], [37, 29], [34.3, 27], [31.6, 29]], flesh, { v: 0.6, g: 0.3 });
      for (let y = 7; y < 23; y += 3.7) {
        area(28.6, y, 40, y + 2.4, (lx, ly, x, py) => {
          const n = (lx - 34.3) / 5.6, q = ly - y - (1 - n * n) * 0.9;
          if (abs(n) > 1 || q < 0 || q > 1.6) return 0;
          return col(cart, lt(n, -0.2, sqrt(1 - n * n)) + (q < 0.6 ? 0.12 : -0.08), x, py, lx, ly);
        });
      }
      ell(34.3, 5.2, 5.3, 1.6, flesh, 0.14);
      ell(34.3, 5.2, 3.4, 0.9, mat("4a1024 6a1a30 a8405c"));
    }, hex("4a1024"));
  });
  const sacs = layer(() => {
    for (const [x, y] of tips) live(() => {
      ell(x, y, 2.5, 2.5, sac);
      for (const [dx, dy] of [[-1.7, 0.8], [1.7, 0.9], [0, 1.9]]) ell(x + dx, y + dy, 1.4, 1.4, sac, -0.05);
      dot(x - 1, y - 1.2, WHITE, 2);
    }, hex("6a1a30"));
  });

  function scene(t) {
    const breathe = sin(t * TAU) * 0.6;
    const kx = 1 + breathe * 0.045, ky = 1 + breathe * 0.02;
    xf(tree, 0, 34.3, 24, kx, ky);
    xf(sacs, 0, 34.3, 24, kx, ky);
    blit(trunk);
    const air = mat("2c56b0 3f8be0 74c0f4 bfe8ff ffffff");
    for (let i = 0; i < paths.length; i++) {
      if (i % 2 && i % 3) continue;
      const p = paths[i].map(([x, y], k) => k < 2 ? [x, y] : [34.3 + (x - 34.3) * kx, 24 + (y - 24) * ky]);
      for (let k = 0; k < 2; k++) {
        const q = ((t * 2 + i * 0.137 + k / 2) % 1) * (p.length - 1);
        const s = floor(q), f = q - s;
        const x = p[s][0] + (p[s + 1][0] - p[s][0]) * f, y = p[s][1] + (p[s + 1][1] - p[s][1]) * f;
        live(() => { ell(x, y, 1.25, 1.25, air, 0.12); dot(x - 0.4, y - 0.4, WHITE); }, hex("1d2f6e"));
      }
    }
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1;
      live(() => ell(34.3 + (i - 1) * 3.4, 1.8 + q * 4, 0.9, 1.4, air, 0.1), hex("1d2f6e"));
    }
    spark(31, 10, max(0, sin(t * TAU + 1.6)) * 4, hex("ffd3e0"));
  }

  return play(scene);
})();
return bronchial_tree_hi;
},
function(){
const mud_dumpling_hi = (() => {
  // ぴかぴか泥団子　12fps・48コマ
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

  const leafM = mat("0a2a24 123f33 1f6b45 329a52 62c45a a8e66e", (x, y) => (vn(x * 0.22, y * 0.22) - 0.5) * 0.22 + (vn(x * 0.9, y * 0.9) - 0.5) * 0.12);
  const mud = ramp("120906 24120c 3d2018 5e3220 74402a 87492a a8663a c8905c");
  const gloss = hex("f0c58c"), shine = hex("fff6e0");
  const leafL = layer(() => {
    poly([[5, 52], [12, 45], [24, 42], [42, 43], [54, 46], [63.4, 42.6], [59, 52], [50, 59], [34, 62], [18, 60]], leafM, { v: 0.6, g: 0.5, b: 1.8 });
    path([[7, 52.4], [20, 54.6], [34, 55.4], [48, 52], [61.4, 44.6]], hex("a8e66e"), 2);
    for (const [x, y, x2, y2] of [[18, 54, 12, 58], [18, 54, 13, 47.4], [28, 55, 23, 60.6], [28, 55, 22, 46], [42, 54, 46, 59.4], [50, 51, 57, 51.6], [42, 54, 47, 45.6], [34, 55, 37, 61]]) {
      path([[x, y], [(x + x2) / 2 + 1, (y + y2) / 2], [x2, y2]], hex("62c45a"));
    }
  });
  const shade = layer(() => ell(34, 52, 18.6, 4.2, mat("0a2a24 123f33 1f6b45"), -0.3), 0);
  const cx = 34, cy = 31, R = 22;
  const ball = layer(() => {
    area(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
      const nx = (lx - cx) / R, ny = (ly - cy) / R, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const nz = sqrt(1 - d);
      let v = clamp(-0.45 * nx - 0.55 * ny + 0.7 * nz, 0, 1) * 0.7 + 0.08;
      // 下側は葉の照り返し
      if (d > 0.82 && ny > 0.35) v = 0.3 + (d - 0.82) * 0.8;
      v += (vn(x * 0.09 + ny * 2, y * 0.16) - 0.5) * 0.2 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.07;
      if (h2(x, y) > 0.985) v += 0.2;
      return pick(mud, v, x, y, 0.05);
    });
  });

  function scene(t) {
    const bob = sin(t * TAU);
    blit(leafL); blit(shade); blit(ball, 0, bob);
    // 回る照り返し
    const a = -2.3 + sin(t * TAU) * 0.55;
    const hx = cx + cos(a) * 12, hy = cy + bob + sin(a) * 12;
    const px = hx * Z + OX, py = hy * Z + OY;
    const soft = mix(gloss, mud[13], 0.4);
    for (let y = floor(py - 17); y <= py + 17; y++) for (let x = floor(px - 19); x <= px + 19; x++) {
      const i = y * S + x;
      if (!fb[i]) continue;
      const dx = x - px, dy = y - py, d = (dx * dx) / 340 + (dy * dy) / 230;
      if (d > 1) continue;
      const q = B4[(y & 3) * 4 + (x & 3)] / 16;
      const e = ((dx + 3) * (dx + 3)) / 80 + ((dy + 3) * (dy + 3)) / 52;
      if (e < 0.3) fb[i] = WHITE;
      else if (e < 1) fb[i] = mix(fb[i], shine, 0.72);
      else if (d < 0.5 || q > (d - 0.5) * 2) fb[i] = mix(fb[i], soft, (1 - d) * 0.75);
    }
    live(() => {
      for (let k = -22; k <= 22; k++) {
        const b = 0.9 + k * 0.025 + sin(t * TAU) * 0.15;
        dot(cx + cos(b) * 18.6, cy + bob + sin(b) * 18.6, abs(k) < 11 ? gloss : hex("b26c3a"), abs(k) < 9 ? 2 : 1);
      }
      ell(hx + 7, hy - 0.5, 1.2, 1, mat("d99a5c f0c58c fff6e0"), 0.2);
      ell(hx + 5.4, hy + 4.4, 0.8, 0.7, mat("b26c3a d99a5c f0c58c"), 0.2);
    }, 0);
    spark(14, 17, max(0, sin(t * TAU * 2)) * 9);
    spark(54, 22 + bob, max(0, sin(t * TAU * 2 + 2.5)) * 7);
    spark(51, 9, max(0, sin(t * TAU * 2 + 4.5)) * 5);
  }

  return play(scene);
})();
return mud_dumpling_hi;
},
function(){
const steam_cleaner_hi = (() => {
  // スチームクリーナー　12fps・48コマ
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

  const blue = mat("101a42 1d2f6e 2c56b0 3f8be0 74c0f4 bfe8ff", grain(0.2, 0.05));
  const grey = mat("2a2438 4a4a66 6f7393 9aa0bc c6cce0 eef1fa", brushed(0.08));
  const hoseM = mat("1c1a2c 4a4a66 6f7393 9aa0bc c6cce0 eef1fa");
  const red = mat("4a0712 a3162a d02432 ec3d3c ff7a5c ffc0a0");
  const amber = mat("8a3010 d2601c f58a24 ffb347 ffd98a fff0d0");
  const rubber = mat("07060c 16121f 2a2438 443a56 6a5e80", grain(0.6, 0.12));
  const steam = mat("9aa0bc c6cce0 eef1fa ffffff", grain(0.22, 0.18), 0.09);
  const tank = layer(() => {
    live(() => {
      ell(20, 40, 15.2, 15.2, blue, 0.02);
      for (let x = 5.4; x <= 34.6; x += 0.4) {
        const y = 44.4 + 3 * sqrt(max(0, 1 - ((x - 20) / 15) ** 2)), n = (x - 20) / 15;
        for (let j = 0; j < 3; j += 0.4) dot(x, y + j, pick(grey.r, 0.85 - n * 0.3 - j * 0.14, rnd(x * 3), rnd(j * 5), 0.05));
      }
      ell(14, 33, 3.2, 4.2, mat("3f8be0 74c0f4 bfe8ff ffffff"), -0.06);
      ell(13, 31.4, 1, 1.6, mat("eef1fa ffffff"));
    }, hex("101a42"));
    live(() => {
      box(14, 23, 12, 5.2, 1, grey, { v: 0.56, g: 0.5 });
      box(16, 20.6, 8, 3.2, 1.2, amber, { v: 0.62 });
      for (let x = 17.4; x < 23; x += 1.6) line(x, 21.2, x, 23, hex("9c3c12"));
    }, hex("16121f"));
    live(() => { ell(23, 38, 4.8, 4.8, grey); ell(23, 38, 3.6, 3.6, mat("c6cce0 eef1fa ffffff"), -0.2);
      for (let a = 0.75 * PI; a <= 2.26 * PI; a += PI / 4) dot(23 + cos(a) * 2.9, 38 + sin(a) * 2.9, a > 6 ? hex("d02432") : hex("2a2438"), 2);
    }, hex("16121f"));
    for (const x of [11, 30]) live(() => {
      ell(x, 55, 5.6, 5.6, rubber);
      ell(x, 55, 2.6, 2.6, grey, 0.06);
      dot(x, 55, hex("2a2438"), 3);
    }, hex("07060c"));
  });
  const wand = layer(() => {
    live(() => {
      tube([[47, 30, 2.9], [50, 45, 3]], red);
      box(45.4, 33.6, 3.2, 4.4, 0.8, rubber, { v: 0.5 });
      line(46.6, 31.6, 49, 43, hex("ffc0a0"));
    }, hex("3a0712"));
    live(() => {
      poly([[46, 43], [54, 43], [59, 51], [42, 51]], grey, { v: 0.6, g: 0.45, b: 1.4 });
      box(42, 50.6, 18, 3.6, 1, blue, { v: 0.62 });
      line(43, 51.6, 59, 51.6, hex("bfe8ff"));
      for (let x = 48; x <= 52; x += 2) line(x, 45, x + 0.4, 49, hex("4a4a66"), 2);
    }, hex("16121f"));
    for (let x = 43; x <= 58; x += 3) live(() => {
      box(x, 54.2, 2.2, 4.2, 0.5, amber, { v: 0.6 });
      line(x + 0.6, 55, x + 0.6, 57.6, hex("fff0d0"));
    }, hex("5e3220"));
  });

  function scene(t) {
    const push = sin(t * TAU) * 2;
    live(() => {
      const pts = [[20, 27, 2.5], [19.8, 20, 2.5], [23, 13.4, 2.5], [29, 9, 2.5], [35, 9, 2.5], [40.6, 12.4, 2.5], [44.4, 19.6, 2.5], [46 + push * 0.6, 26, 2.5], [48 + push, 31, 2.5]];
      tube(pts, (v, x, y, lx, ly, s) => col(hoseM, v - ((s % 2.6) < 0.9 ? 0.24 : 0), x, y, lx, ly));
    }, hex("16121f"));
    blit(tank);
    live(() => {
      const a = t * TAU;
      line(23, 38, 23 + cos(a) * 2.8, 38 + sin(a) * 2.8, hex("d02432"), 2);
      dot(23, 38, hex("251728"), 3);
    }, 0);
    blit(wand, push, 0);
    for (let i = 0; i < 6; i++) {
      const q = (t * 3 + i / 6) % 1, d = i % 2 ? 1 : -1;
      const x = clamp(51 + push + d * (5 + q * 9) * (i % 2 ? 0.55 : 1.2), 7, 57), y = min(57, 57 - q * (6 + (i % 3) * 7));
      const r = 1.9 + q * 2.4;
      live(() => {
        ell(x, y, r, r * 0.86, steam, 0.14);
        ell(x - r * 0.7, y + r * 0.3, r * 0.6, r * 0.55, steam, 0.08);
        ell(x + r * 0.5, y - r * 0.5, r * 0.6, r * 0.55, steam, 0.2);
      }, hex("6f7393"));
    }
    for (let i = 0; i < 5; i++) {
      const q = (t * 2 + i / 5) % 1;
      const x = 38 + i * 5 + sin(q * 7 + i) * 2, y = 58 - q * 24;
      if (q < 0.8 && i !== 2) live(() => ell(x, y, 1.1, 0.9, mat("3d2018 5e3220 87492a b26c3a"), 0.05), hex("24120c"));
    }
    spark(56, 24, max(0, sin(t * TAU * 2)) * 7, hex("74c0f4"));
  }

  return play(scene);
})();
return steam_cleaner_hi;
},
function(){
const akashiso_juice_hi = (() => {
  // 赤じそジュース　12fps・48コマ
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

  const juice = ramp("2a0c3c 3c1450 6a2074 9c2f8c c0448e d0559e f7a0c4");
  const glassR = ramp("6f7393 9aa0bc bfe8ff eef1fa ffffff");
  const iceM = mat("9c2f8c d0559e f7a0c4 ffd3e0 ffffff", grain(0.18, 0.2));
  const leafM = mat("24082e 3c1450 5a1a66 7a2a7c 9c2f8c c0448e", grain(0.35, 0.2));
  const strawM = mat("9aa0bc c6cce0 eef1fa ffffff");
  const half = y => 17.4 - (y - 15) * 0.1;
  const gx = 32.5;
  const glass = layer(() => {
    area(14, 15, 51, 61, (lx, ly, x, y) => {
      const h = half(ly);
      let dx = lx - gx;
      const bottom = 58 + sqrt(max(0, 1 - (dx / h) ** 2)) * 2.4;
      if (ly < 15 || ly > bottom || abs(dx) > h) return 0;
      const v = (dx + h) / (h * 2);
      if (abs(dx) > h - 0.6) return glassR[v < 0.5 ? 17 : 8];
      if (ly < 22) return pick(glassR, v < 0.3 ? 0.9 - v : v > 0.85 ? 0.45 : 0.72, x, y, 0.06);
      if (ly > 55.4) {
        return pick(glassR, 0.68 - v * 0.4 + sin(dx * 1.1) * 0.14, x, y, 0.06);
      }
      let q = 0.66 - (v - 0.2) * 0.34 - (ly - 22) / 34 * 0.2;
      if (v < 0.1) q += 0.24; else if (v > 0.9) q += 0.14;
      q += (vn(x * 0.06, y * 0.11) - 0.5) * 0.14 + (ly > 52 ? (ly - 52) * 0.05 : 0);
      return pick(juice, q, x, y, 0.06);
    });
  });
  const rim = layer(() => {
    for (let a = 0; a < TAU; a += 0.02) dot(gx + cos(a) * half(15.6), 15.6 + sin(a) * 1.7, sin(a) > 0 ? WHITE : hex("bfe8ff"), sin(a) > 0 ? 2 : 1);
  }, 0);
  const ice = (cx, cy, r, rot) => layer(() => {
    const p = [0, 1, 2, 3].map(k => [cx + cos(rot + k * TAU / 4) * r, cy + sin(rot + k * TAU / 4) * r]);
    poly(p, iceM, { v: 0.54, g: 0.5, b: 1.8, k: 0.34 });
    const q = p.map(([x, y]) => [cx + (x - cx) * 0.55 - 0.6, cy + (y - cy) * 0.55 - 0.6]);
    poly(q, iceM, { v: 0.72, g: -0.35, b: 0.7 });
    line(p[2][0], p[2][1], p[3][0], p[3][1], WHITE);
    ell(cx - 2, cy - 2, 1.4, 0.9, hex("ffffff"));
  }, hex("9c2f8c"));
  const ices = [ice(25, 29, 8, 0.5), ice(40, 33, 8, 1.1), ice(30, 43, 7, 0.2)];
  const straw = layer(() => {
    tube([[36, 24, 1.7], [27, 6, 1.7]], (v, x, y, lx, ly, s) => col(s % 4 < 1.6 ? mat("6e0f1e d02432 ff7a5c") : strawM, v, x, y, lx, ly));
  });
  const leaf = layer(() => {
    const pts = [[43, 18], [42, 13], [45, 13], [45, 9], [49, 10], [52, 6], [54, 9], [60, 7], [59, 11], [63, 13], [59, 15], [61, 19], [56, 18], [55, 22], [51, 20], [48, 22], [47, 19]];
    poly(pts, leafM, { v: 0.58, g: 0.5, b: 1.2, k: 0.3 });
    const vein = hex("d0559e");
    path([[43.6, 18.2], [49, 15], [58.4, 10.2]], vein, 2);
    for (const [a, b] of [[[48, 16], [47.6, 11]], [[52, 14], [52.6, 8.6]], [[50, 15], [56, 18]], [[54, 12.6], [60.4, 13.8]], [[47, 16.6], [49.6, 20.4]]]) line(a[0], a[1], b[0], b[1], vein);
  });

  function scene(t) {
    const roll = sin(t * TAU);
    blit(glass);
    live(() => {
      for (let x = 16.2; x <= 49; x += 0.4) {
        const y = 22.4 + sin(x * 0.4 + t * TAU) * 0.8;
        if (abs(x - gx) > half(y) - 0.7) continue;
        dot(x, y, hex("ffd3e0"), 2); dot(x, y + 0.9, hex("f7a0c4"), 2); dot(x, y + 1.7, hex("d0559e"), 2);
      }
    }, 0);
    blit(ices[0], 0, roll); xf(ices[1], sin(t * TAU) * 0.3, 40, 33, 1, 1, 0, -roll); xf(ices[2], -roll * 0.3, 30, 43, 1, 1, 0, cos(t * TAU));
    live(() => {
      for (let y = 26; y < 53; y += 0.4) { const x = 18.4 + (y > 40 ? (y - 40) * 0.08 : 0); dot(x, y, hex("ffd3e0"), 2); if (y < 36) dot(x + 1.4, y, hex("f7a0c4")); }
      line(46.4, 30, 45.6, 52, hex("c0448e"), 2);
    }, 0);
    for (let i = 0; i < 6; i++) {
      const q = (t * 2 + i / 6) % 1;
      const bx = 22 + (i * 9) % 22 + sin(q * 8), by = 53 - q * 27, r = 0.55 + (i % 3) * 0.28;
      live(() => { ell(bx, by, r, r, mat("d0559e f7a0c4 ffd3e0 ffffff"), 0.14); }, hex("9c2f8c"));
    }
    blit(rim);
    blit(straw);
    xf(leaf, sin(t * TAU) * 0.07, 44, 18, 1, 1);
    for (let i = 0; i < 4; i++) {
      const q = (t * (i % 2 + 1) + i * 0.27) % 1;
      const x = [19.6, 43, 23, 39][i], y = 27 + i * 3 + q * q * 20;
      live(() => {
        ell(x, y + 0.8, 1.15, 1.4, mat("74c0f4 bfe8ff ffffff"), 0.08);
        line(x, y - 1.2, x, y, hex("bfe8ff"));
        dot(x - 0.4, y + 0.4, WHITE);
      }, hex("6a2074"));
    }
    spark(43, 27, max(0, sin(t * TAU * 2)) * 7, hex("ffd3e0"));
  }

  return play(scene);
})();
return akashiso_juice_hi;
},
function(){
const heraldic_banner_hi = (() => {
  // 獅子紋章の吊り旗　12fps・48コマ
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

  const crimson = ramp("2a0410 4a0712 6e0f1e a3162a d02432 ec3d3c ff7a5c");
  const gold = mat("5a300a 8a5412 c8861c f5bc32 ffe36a fff6b8", brushed(0.14));
  const cord = layer(() => {
    for (const [a, b] of [[[17, 11.4], [34, 4.4]], [[34, 4.4], [51, 11.4]]]) {
      tube([[a[0], a[1], 0.85], [b[0], b[1], 0.85]], (v, x, y, lx, ly, s) => col(gold, v + (sin(s * 4) > 0 ? 0.14 : -0.14), x, y, lx, ly));
    }
    ell(34, 4.6, 2.6, 2.6, gold);
  });
  const lion = layer(() => {
    const tubeG = pts => tube(pts, gold, 0.04);
    // 尾
    tubeG([[36, 36, 1.1], [41, 35.4, 1], [43.4, 31.4, 0.9], [42, 27, 0.9], [43.6, 24.4, 0.9]]);
    ell(43.8, 23.4, 2, 2.3, gold, -0.06);
    // 後ろ脚
    tubeG([[34, 36, 2.6], [37.4, 38.6, 1.7], [36, 41.4, 1.2], [39.6, 41.8, 1.1]]);
    tubeG([[31, 36, 2.6], [28.6, 39.4, 1.6], [30, 41.6, 1.1], [27, 42.2, 1.2]]);
    // 胴と胸
    tubeG([[33, 36, 3.6], [30.6, 31.6, 3], [30, 28, 3.4]]);
    // 前脚
    tubeG([[29, 29, 1.8], [25, 30.4, 1.3], [23.6, 27.4, 1.1]]);
    tubeG([[30, 31.6, 1.7], [25.4, 34.6, 1.3], [23.4, 33, 1.1]]);
    for (const [x, y] of [[23.4, 26.8], [23, 32.6], [39.8, 41.8], [26.6, 42.2]]) {
      ell(x, y, 1.4, 1.3, gold, 0.06);
      for (const d of [-0.9, 0, 0.9]) dot(x - 1.4, y + d, hex("fff6b8"));
    }
    // たてがみと頭
    live(() => {
      for (let k = 0; k < 9; k++) {
        const a = -0.2 + k * 0.52;
        poly([[31 + cos(a - 0.3) * 3.4, 26 + sin(a - 0.3) * 3.4], [31 + cos(a) * 6.4, 26 + sin(a) * 6.4], [31 + cos(a + 0.3) * 3.4, 26 + sin(a + 0.3) * 3.4]], gold, { v: 0.5, b: 0.6 });
      }
      ell(31, 26, 4.4, 4.4, gold, -0.08);
    }, hex("6e0f1e"));
    live(() => {
      ell(29, 25, 3.2, 3, gold, 0.08);
      ell(26.8, 26.2, 2, 1.6, gold, 0.14);
      poly([[30, 22.6], [32.6, 20.6], [32.8, 23.8]], gold, { v: 0.68, b: 0.5 });
    }, hex("8a5412"));
    dot(28.6, 24.2, hex("251728"), 2);
    dot(25, 25.6, hex("5a300a"), 2);
    line(25.6, 27.4, 28, 27.6, hex("6e0f1e"));
    path([[25.4, 28], [26.6, 29], [27.8, 28.2]], hex("d02432"));
  });
  const rod = layer(() => {
    cylr(12, 9.8, 45, 4.4, gold);
    area(12, 9.8, 57, 14.2, (lx, ly, x, y) => lx < 12 || lx > 57 || ly < 9.8 || ly > 14.2 ? 0 : col(gold, lt(-0.1, (ly - 12) / 2.3, sqrt(max(0, 1 - ((ly - 12) / 2.3) ** 2))), x, y, lx, ly));
    for (const x of [15, 54]) box(x, 9.4, 1.6, 5.2, 0.4, gold, { v: 0.4 });
    for (const x of [11.4, 57.6]) { ell(x, 12, 3.6, 3.6, gold); ell(x, 12, 1.4, 1.4, mat("4a0712 d02432 ff7a5c ffd3e0")); }
  });

  function scene(t) {
    const wave = y => sin(y * 0.16 - t * TAU) * 2.2 * clamp((y - 14) / 30, 0, 1);
    blit(cord);
    live(() => {
      area(12, 13, 57, 60, (lx, ly, x, y) => {
        const u = lx - wave(ly);
        const notch = ly > 48 ? (ly - 48) * 1.35 : -1;
        if (ly < 13 || ly > 59.6 || u < 15 || u > 53.6 || abs(u - 34.3) < notch) return 0;
        const fold = sin(ly * 0.16 - t * TAU + 1.2 + (u - 34) * 0.11);
        const edge = u < 17.4 || u > 51.2 || (ly > 48 && abs(u - 34.3) < notch + 2.2) || ly > 57.4;
        if (edge) {
          const k = u < 25 ? min(u - 15, 2.4) : min(53.6 - u, 2.4);
          return col(gold, 0.6 + fold * 0.14 - (u - 34) * 0.008 + (k < 0.5 ? 0.24 : k > 1.8 ? -0.24 : 0), x, y, lx, ly);
        }
        const trim = (u > 18.8 && u < 19.8) || (u > 48.8 && u < 49.8);
        if (trim) return col(gold, 0.52 + fold * 0.18, x, y, lx, ly);
        let v = 0.5 + fold * 0.2 - (u - 34) * 0.008;
        // 唐草の織り模様
        const a = (u * 1.0) % 6 - 3, b = (ly + (floor(u / 6) % 2) * 3) % 6 - 3;
        if (abs(abs(a) + abs(b) - 2) < 0.45) v += 0.09;
        v += (((x + y) & 1) ? 0.025 : -0.025);
        return pick(crimson, v, x, y, 0.05);
      });
      for (let y = 16; y < 50; y += 4) { dot(16.2 + wave(y), y, hex("fff6b8"), 2); dot(52.4 + wave(y), y, hex("f5bc32"), 2); }
    }, hex("2a0410"));
    const shine = -10 + ((t + 0.4) % 1) * 90;
    blit(lion, 0, 5, { sx: y => rnd(wave((y - OY) / Z + 5) * Z), band: shine + 30 });
    blit(rod);
    spark(10, 10, max(0, sin(t * TAU * 2)) * 7);
    spark(44 + wave(29), 29, max(0, -sin(t * TAU * 2)) * 7);
  }

  return play(scene);
})();
return heraldic_banner_hi;
},
function(){
const book_cover_leather_hi = (() => {
  // 革のブックカバー　12fps・48コマ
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

  const green = mat("06201c 0a2a24 123f33 1f6b45 329a52 62c45a a8e66e", leather(0.15));
  const paper = mat("b89458 dcbc7c f4dfa8 fff0d4 ffffff", grain(0.6, 0.08));
  const tan = mat("3d2018 5e3220 87492a b26c3a d99a5c f0c58c", weave(0.1));
  const brass = mat("5a300a 8a5412 c8861c f5bc32 ffe36a");
  const edge = hex("06201c");
  const back = layer(() => {
    live(() => poly([[17, 9], [55, 9], [58, 12], [58, 61], [17, 61]], green, { v: 0.36, g: 0.2, b: 1.6 }), edge);
    live(() => {
      box(19, 12, 36, 46, 0.4, paper, { v: 0.66, g: 0.15, b: 0.8 });
      for (let y = 15; y < 55; y += 3) for (let x = 23; x < 50; x += 1) if (h2(floor(x / 3), y) > 0.14) line(x, y, x + 0.7, y, hex("b89458"));
      box(52, 12, 3.2, 46, 0.2, paper, { v: 0.5, b: 0 });
      for (let y = 13; y < 58; y += 1.3) line(52.2, y, 55, y, hex("b89458"));
      box(19, 56, 36, 2.4, 0.2, paper, { v: 0.45, b: 0 });
      for (let x = 20; x < 54; x += 1.6) line(x, 56.4, x + 0.7, 58, hex("b89458"));
      box(19, 12, 3.2, 46, 0.2, paper, { v: 0.34, b: 0 });
    }, hex("8a6a3e"));
  });
  const spine = layer(() => {
    cylr(13, 8, 6.2, 53, green, { v: -0.02 });
    for (const y of [16, 50]) { box(13, y, 6.2, 2.4, 0.3, brass, { v: 0.6 }); line(13.4, y + 0.5, 16, y + 0.5, hex("fff6b8")); }
    for (let y = 10; y < 60; y += 1.6) dot(18.2, y, hex("a8e66e"));
  });

  function scene(t) {
    const u = (t + 0.02) % 1;
    const open = ease(u, 0.2, 0.4) - ease(u, 0.78, 0.97);
    blit(back);
    if (open > 0.7 && u >= 0.4 && u <= 0.76) for (let k = 0; k < 3; k++) {
      const q = (u * 6 + k / 3) % 1;
      const a = q * PI;
      const ex = 20 + cos(a) * (cos(a) > 0 ? 33 : 13), lift = sin(a) * 6.4;
      live(() => {
        poly([[20, 12], [ex, 12 - lift], [ex, 58 - lift], [20, 58]], paper, { v: q < 0.5 ? 0.86 : 0.68, g: 0.2, b: 0.7 });
        for (let y = 17; y < 52; y += 4) line(22, y, 20 + (ex - 20) * (y % 3 ? 0.84 : 0.66), y - lift * 0.8, hex("b89458"));
      }, hex("8a6a3e"));
    }
    const sw = sin(t * TAU) * 1.6;
    live(() => tube([[43, 12, 1.5], [43.6, 34, 1.5], [44, 55, 1.5], [44 + sw * 0.5, 58, 1.6], [44 + sw, 60.4, 1.7]], tan, 0.04), hex("3d2018"));
    const c = cos(open * PI * 0.82);
    const ex = 19 + c * (c > 0 ? 37 : 13);
    const sk = sin(open * PI * 0.82) * 5;
    const x = v => 19 + (ex - 19) * v;
    const y = (v, yy) => yy - sk * v;
    const P = (v, yy) => [x(v), y(v, yy)];
    live(() => {
      if (c > 0.05) {
        poly([[16, 8], [ex, 8 - sk], [ex + 1, 60 - sk], [16, 60]], green, { v: 0.58, g: 0.36, b: 1.8, k: 0.3 });
        for (let v = 0.12; v <= 0.93; v += 0.035) { dot(x(v), y(v, 10.8), hex("a8e66e")); dot(x(v), y(v, 57.2), hex("a8e66e")); }
        for (let yy = 12; yy <= 56; yy += 2.4) dot(x(0.92), y(0.92, yy), hex("a8e66e"));
        // 型押しの葉
        const outline = [P(0.52, 17.4), P(0.66, 22), P(0.77, 29), P(0.8, 34), P(0.72, 42), P(0.52, 47.6), P(0.33, 42), P(0.24, 34), P(0.27, 29), P(0.39, 22)];
        poly(outline, green, { v: 0.34, g: -0.2, b: 1.2, k: -0.34 });
        poly([P(0.52, 20), P(0.52, 45), P(0.35, 40), P(0.28, 33), P(0.36, 26)], green, { v: 0.72, b: 0.9 });
        poly([P(0.52, 20), P(0.68, 26), P(0.75, 33), P(0.69, 40), P(0.52, 45)], green, { v: 0.56, b: 0.9 });
        const L = (a, b, d, e, cc, w) => line(x(a), y(a, b), x(d), y(d, e), cc, w);
        L(0.52, 19, 0.52, 52, edge, 2); L(0.55, 21, 0.55, 45, hex("a8e66e"));
        for (const yy of [26, 31.6, 37.2]) {
          L(0.52, yy + 5, 0.33, yy, edge, 1); L(0.52, yy + 5, 0.72, yy, edge, 1);
          L(0.52, yy + 6, 0.35, yy + 1.2, hex("62c45a"), 1); L(0.52, yy + 6, 0.7, yy + 1.2, hex("62c45a"), 1);
        }
        // 角の金具
        for (const yy of [8.6, 55.4]) poly([P(0.86, yy), P(0.99, yy), P(0.99, yy + 4.2)], brass, { v: yy < 30 ? 0.66 : 0.48, b: 0.5 });
      } else {
        poly([[19, 8], [ex, 8 - sk], [ex, 60 - sk], [19, 60]], tan, { v: 0.6, g: 0.3, b: 1.2 });
        poly([[18, 11], [ex + 2, 11 - sk], [ex + 2, 57 - sk], [18, 57]], paper, { v: 0.68, g: 0.25, b: 0.8 });
      }
    }, edge);
    blit(spine);
    if (open < 0.05) {
      spark(48, 14, max(0, sin(u * TAU * 3)) * 7, hex("a8e66e"));
      spark(56, 10, max(0, -sin(u * TAU * 3)) * 5);
    }
  }

  return play(scene);
})();
return book_cover_leather_hi;
},
function(){
const equestrian_jump_hi = (() => {
  // 馬術の障害バー　12fps・48コマ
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

  const coatC = "24100c 3d2018 5e3220 87492a a85c30 c87c44 e8a864";
  const coat = mat(coatC, grain(0.5, 0.06));
  const farCoat = mat("160b08 24100c 3d2018 5e3220 87492a a85c30", grain(0.5, 0.06));
  const maneM = mat("120806 24120c 3d2018 5e3220 87492a", (x, y) => sin(x * 1.3 - y * 0.8) * 0.16);
  const hoof = mat("07060c 16121f 2a2438 443a56 6a5e80");
  const post_ = mat("6f7393 9aa0bc c6cce0 eef1fa ffffff");
  const red = mat("4a0712 a3162a d02432 ec3d3c ff7a5c");
  const saddle = mat("101a42 1d2f6e 2c56b0 3f8be0 74c0f4", weave(0.07));
  const tack = mat("24120c 3d2018 5e3220 87492a b26c3a", leather(0.1));
  const fence = layer(() => {
    for (const x of [10, 54]) {
      live(() => { cylr(x, 37, 4.2, 22.6, post_); box(x - 2.2, 58.8, 8.6, 3.4, 0.8, post_, { v: 0.4 }); });
      live(() => ell(x + 2.1, 35.8, 3.1, 3.1, red));
    }
    for (const y of [45, 53]) live(() => {
      area(14, y, 54.4, y + 3.2, (lx, ly, px, py) => {
        if (lx < 14 || lx > 54.4 || ly < y || ly > y + 3.2) return 0;
        const n = (ly - y - 1.6) / 1.7;
        return col(floor((lx - 14) / 5.8) % 2 ? post_ : red, lt(0, n, sqrt(max(0, 1 - n * n))) + 0.03, px, py, lx, ly);
      });
    });
    for (const x of [12, 56]) {
      for (const [dx, dy] of [[-5, 2], [4.6, 2.6], [0, 3]]) ell(x + dx, 58 + dy - 1, 2.2, 1.4, mat("123f33 1f6b45 329a52 62c45a"));
      for (const [dx, dy, c] of [[-3, 0, "9c2f8c d0559e f7a0c4 ffd3e0"], [2.4, 1, "c8861c f5bc32 ffe36a fff6b8"], [-0.2, -3, "a3162a d02432 ec3d3c ff7a5c"]]) live(() => {
        for (let k = 0; k < 5; k++) ell(x + dx + cos(k * TAU / 5) * 1.6, 58 + dy + sin(k * TAU / 5) * 1.6, 1.3, 1.3, mat(c));
        ell(x + dx, 58 + dy, 1, 1, mat("8a5412 f5bc32 fff6b8"));
      });
    }
  });

  function scene(t) {
    const u = (t + 0.5) % 1;
    const k = ease(u, 0.04, 0.96);
    const air = sin(clamp((u - 0.12) / 0.76, 0, 1) * PI);
    const hx = 29.4 + k * 8, hy = 34 - air * 9;
    const tilt = clamp((0.5 - u) * 1.2, -0.3, 0.3) * (air > 0.05 ? 1 : 0);
    const c = cos(tilt), s = -sin(tilt);
    const P = (dx, dy) => [hx + (dx * c - dy * s) * 0.9, hy + (dx * s + dy * c) * 0.9];
    const T = pts => pts.map(([a, b, r]) => { const p = P(a, b); return [p[0], p[1], r * 0.9]; });
    blit(fence);
    const fold = air;
    const legs = (m, off, edge) => {
      const front = [9 + off, 4], fk = [13 + off + fold * 3, 11 - fold * 4], ff = [13 + off - fold * 3, 19 - fold * 9];
      const back = [-10 + off, 3], bk = [-15 + off - fold * 2, 10 - fold * 3], bf = [-13 + off - fold * 8, 19 - fold * 8];
      for (const [a, b, d, r] of [[front, fk, ff, 2.8], [back, bk, bf, 3.4]]) live(() => {
        tube(T([[a[0], a[1], r], [b[0], b[1], 1.8], [d[0], d[1], 1.35]]), m);
        tube(T([[b[0], b[1], 1.95], [b[0] + 0.01, b[1] + 0.3, 1.95]]), m);
        tube(T([[d[0] - 0.1, d[1] - 1, 1.5], [d[0] + 0.4, d[1] + 0.4, 1.6]]), post_, -0.08);
        tube(T([[d[0] + 0.4, d[1] + 0.4, 1.7], [d[0] + 1, d[1] + 2, 2.1]]), hoof);
      }, edge);
    };
    legs(farCoat, 3, hex("120806"));
    const flow = sin(t * TAU * 3) * 2;
    live(() => {
      tube(T([[-13, -3, 2.4], [-17, -4 + flow * 0.3, 3.2], [-20, -3 + flow * 0.5, 3.4], [-22.4, 0.6 + flow * 0.8, 2.6], [-23, 4 + flow, 1]]), maneM);
      path([P(-14, -3), P(-20, -2 + flow * 0.5), P(-22.6, 3 + flow)], hex("b26c3a"));
    }, hex("120806"));
    live(() => {
      tube(T([[-10, 0.4, 7.2], [-4, 1.2, 7.2], [4, 0.8, 7.3], [8, -0.6, 6.4]]), coat);
      tube(T([[7, -1, 6], [10, -6, 4.6], [13.4, -11, 3.6]]), coat);
      path([P(-13, 3), P(-9, -2), P(-6, -4)], hex("c87c44"));
      path([P(8, 4), P(9, 1), P(12, -1)], hex("5e3220"));
    }, hex("24100c"));
    live(() => {
      tube(T([[13, -12, 4], [16.6, -10, 3.4], [20, -6.4, 2.6]]), coat, 0.02);
      tube(T([[19, -7, 2.7], [21, -5, 2.4]]), farCoat, 0.14);
      poly([P(12, -14.6), P(11, -19.4), P(15, -15)], coat, { v: 0.6, b: 0.6 });
      line(...P(12, -17.6), ...P(13, -15.6), hex("3d2018"), 2);
      path([P(17, -12), P(19.4, -9), P(20.4, -7.4)], WHITE, 2);
    }, hex("24100c"));
    live(() => {
      ell(...P(15, -11), 1.1, 1.2, hex("16121f"));
      dot(...P(14.6, -11.6), WHITE, 2);
      dot(...P(21.2, -5.6), hex("16121f"), 2);
      path([P(18, -10.6), P(17.4, -5), P(20, -4)], hex("24120c"), 2);
      dot(...P(18, -5.6), hex("f5bc32"), 2);
      path([P(17.6, -5.2), P(10, -4), P(2, -9)], hex("5e3220"));
    }, 0);
    live(() => {
      tube(T([[12.4, -15, 1.6], [8, -10.6, 2.4], [5, -5.6, 2]]), maneM, 0.04);
      tube(T([[8, -10, 2], [3.4, -8.4 + flow * 0.5, 1.6], [1, -6 + flow, 0.7]]), maneM);
      tube(T([[12.4, -14.6, 1.3], [15, -13.6 + flow * 0.3, 0.7]]), maneM, 0.04);
    }, hex("120806"));
    live(() => {
      poly([P(-6.4, -7.2), P(4.4, -7.2), P(3.2, 1.4), P(-5.2, 1.4)], saddle, { v: 0.58, g: 0.3, b: 1 });
      path([P(-5.4, 0), P(2.4, 0)], hex("f5bc32"), 2);
      poly([P(-5, -9.6), P(-3, -7.6), P(1.4, -8), P(3.2, -9.8), P(2.4, -5), P(-4, -5)], tack, { v: 0.6, b: 0.9 });
      path([P(-1, -5), P(-1.4, 4), P(-0.6, 6.6)], hex("3d2018"), 2);
      ell(...P(-0.8, 7), 1.3, 1.5, mat("6f7393 c6cce0 ffffff"));
    }, hex("101a42"));
    legs(coat, -1, hex("24100c"));
    if (u > 0.88) for (let i = 0; i < 4; i++) live(() => ell(44 + i * 3, 59 - (i % 2) * 2, 2.1, 1.8, mat("6a4a28 b89458 dcbc7c f4dfa8"), 0.05), hex("5e3a1c"));
    spark(12, 30, max(0, sin(t * TAU * 2)) * 5);
  }

  return play(scene);
})();
return equestrian_jump_hi;
},
function(){
const urushi_barrel_hi = (() => {
  // 漆の桶と刷毛　12fps・48コマ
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

  const wood = mat("3d2018 5e3220 87492a b26c3a d99a5c f0c58c", woodV(0.09));
  const hoop = mat("4a2a08 8a5412 c8861c f5bc32 ffe36a", (x, y) => sin((x + y) * 1.4) * 0.14);
  const washi = mat("8a6a3e b89458 dcbc7c f4dfa8 fff0d4 ffffff", (x, y) => (vn(x * 0.7, y * 0.18) - 0.5) * 0.14 + (h2(x >> 2, y) > 0.9 ? -0.1 : 0));
  const red = mat("3a0712 6e0f1e a3162a d02432 ec3d3c ff7a5c ffd3e0");
  const black = mat("06040a 16121f 2a2438 443a56 6a5e80 c6cce0");
  const bristle = mat("06040a 16121f 2a2438 443a56", (x, y) => sin((x - y) * 1.7) * 0.2);
  function tub(cx, top, rx, h, lac) {
    return layer(() => {
      live(() => {
        area(cx - rx, top, cx + rx, top + h + 5, (lx, ly, x, y) => {
          const n = (lx - cx) / rx;
          if (abs(n) > 1) return 0;
          const s = sqrt(1 - n * n), b = top + h + 4.4 * s;
          if (ly < top || ly > b) return 0;
          const stave = (Math.asin(n) * 4.2 + 20) % 1;
          let v = lt(n, -0.1, s) * 0.8 + 0.1;
          if (stave < 0.09) v -= 0.25; else if (stave < 0.2) v += 0.1;
          for (const dy of [5, h - 4]) {
            const d = ly - (top + dy + 4.4 * s);
            if (d >= 0 && d < 2.6) return col(hoop, v + (d < 0.8 ? 0.22 : d > 1.9 ? -0.22 : 0.02), x, y, lx, ly);
            if (d >= 2.6 && d < 3.3) v -= 0.22;
          }
          return col(wood, v, x, y, lx, ly);
        });
      });
      live(() => {
        ell(cx, top, rx + 1, 6.1, wood, 0.12);
        ell(cx, top, rx - 1.6, 4.8, wood, -0.24);
        ell(cx, top + 0.3, rx - 2.2, 4.2, lac, -0.14);
        ell(cx - rx * 0.36, top - 1.2, rx * 0.32, 1.5, lac, 0.16);
      });
    });
  }
  const tubR = tub(44, 39, 16, 17, red), tubK = tub(22, 33, 16, 20, black);
  const lid = layer(() => {
    ell(47, 23, 13.2, 10.2, washi, 0.08);
    for (let a = 0; a < TAU; a += 0.21) ell(47 + cos(a) * 12.4, 23 + sin(a) * 9.6, 1.4, 1.3, washi, sin(a * 3) * 0.06);
    for (let i = 0; i < 60; i++) {
      const a = h2(i, 51) * TAU, r = sqrt(h2(i, 52));
      const x = 47 + cos(a) * r * 11.6, y = 23 + sin(a) * r * 8.6;
      line(x, y, x + (h2(i, 53) - 0.5) * 2.4, y + (h2(i, 54) - 0.5) * 1.4, i % 4 ? hex("dcbc7c") : hex("b89458"));
    }
    path([[35, 23.4], [47, 24.4], [59, 23]], hex("a3162a"), 2);
    path([[47, 13.4], [46, 23], [47, 32.8]], hex("a3162a"), 2);
    ell(46.6, 24, 1.8, 1.5, red);
  }, hex("8a6a3e"));
  const brush = layer(() => {
    live(() => { tube([[28, 16, 2.5], [37.4, 7.6, 2.3]], wood, 0.08); ell(35.6, 9.2, 0.8, 0.8, hex("3d2018")); }, hex("3d2018"));
    live(() => {
      poly([[20, 16], [27, 10], [33, 17], [26, 23]], wood, { v: 0.62, g: 0.35, b: 1 });
      line(22, 16, 27, 22, hex("f0c58c"), 2);
      line(25, 13, 31, 19, hex("8a5412"), 2);
      line(24, 14, 30, 20, hex("f5bc32"));
    }, hex("3d2018"));
    live(() => {
      poly([[20, 17], [26, 23], [21, 28], [15, 22]], bristle, { v: 0.5, g: 0.45, b: 1 });
      path([[20, 19], [17, 23]], hex("9aa0bc"), 2);
      line(23, 22, 20, 25, hex("6a5e80"));
    }, hex("06040a"));
  });

  function scene(t) {
    blit(lid); blit(tubR); blit(tubK);
    for (const [cx, top, m, off] of [[44, 39, red, 0.5], [22, 33, black, 0]]) {
      const q = (t * 2 + off) % 1;
      live(() => {
        for (let a = 0; a < TAU; a += 0.06) {
          if (sin(a * 3 + 1) > 0.5) continue;
          dot(cx + cos(a) * q * 12.6, top + 0.3 + sin(a) * q * 3.4, m.r[q < 0.5 ? 16 : 12]);
        }
        dot(cx - 7.4, top - 1.2, WHITE, 3); dot(cx - 4.6, top - 1.9, WHITE, 2);
      }, 0);
    }
    const lift = sin(t * TAU) * 2.5;
    blit(brush, 0, lift);
    const q = (t * 2) % 1;
    const len = 4 + ease(q, 0, 0.7) * 6;
    live(() => {
      const y0 = 26 + lift;
      tube([[18, y0, 1.4], [17.3, y0 + len * 0.35, 0.8], [17.2, y0 + len * 0.6, 0.7], [17.2, 33, 0.9]], black, 0.04);
      const by = min(31.4, y0 + len);
      ell(17.2, by, 1.9, 2.3, black);
      dot(16.4, by - 0.9, WHITE, 2);
      ell(17.2, 33.4, 2.8, 0.9, black, 0.14);
    }, hex("06040a"));
    const d = sin(t * TAU) * 2;
    live(() => {
      tube([[50.6, 42.6, 2.3], [52.2, 45, 1.9], [52.4, 51 + d, 1.3]], red);
      ell(52.4, 52.4 + d, 2.3, 2.7, red);
      dot(51.6, 51.4 + d, WHITE, 2);
      line(52, 45, 52, 49 + d, hex("ff7a5c"));
    }, hex("3a0712"));
    spark(11, 34, max(0, sin(t * TAU * 2)) * 7, hex("c6cce0"));
    spark(48, 39, max(0, -sin(t * TAU * 2)) * 5, hex("ff7a5c"));
  }

  return play(scene);
})();
return urushi_barrel_hi;
}
]);
