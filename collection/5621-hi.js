window.pixelBatch("5621-hi",[
function(){
const morris_board_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const X = [13, 20, 27, 34, 41, 48, 55], Y = [13, 19, 25, 32, 39, 45, 51];
    still("board", () => {
      // 木の盤
      part(() => {
        rect(6, 6, 56, 52, R.wood, TEX.grain);
        rect(9, 9, 50, 46, (lx, ly, x, y) => {
          const ring = Math.sin(ly * 0.8 + Math.sin(lx * 0.12) * 3 + nz(x >> 4, y >> 2) * 4);
          return pick(R.wood, 0.76 + (ring > 0.7 ? -0.11 : 0) + TEX.grain(x, y) * 0.45 - (lx + ly - 64) * 0.0014, x, y);
        });
        line(6, 6, 61.4, 6, R.wood[15], 2); line(6, 6, 6, 57.4, R.wood[14], 2);
        line(61, 8, 61, 57, R.wood[5], 2);
        curve([[9, 9], [58.6, 9], [58.6, 54.6], [9, 54.6], [9, 9]], R.wood[5]);
        for (const [x, y] of [[9, 7.4], [59, 7.4], [9, 56.4], [59, 56.4]]) { dot(x, y, R.gold[12], 0.9); dot(x - 0.3, y - 0.3, R.gold[17], 0.3); }
      });
      part(() => { rect(6, 58, 56, 5, vg(58, 63, R.wood, TEX.grain, 0.52, 0.18)); });
      for (let i = 0; i < 3; i++) {
        const x0 = X[i], x1 = X[6 - i], y0 = Y[i], y1 = Y[6 - i];
        const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
        curve(p, R.wood[2], 2);
        curve(p.map(q => [q[0] + 0.8, q[1] + 0.8]), R.wood[15]);
      }
      for (const p of [[[34, 13], [34, 25]], [[34, 39], [34, 51]], [[13, 32], [27, 32]], [[41, 32], [55, 32]]]) {
        curve(p, R.wood[2], 2); curve(p.map(q => [q[0] + 0.8, q[1] + 0.8]), R.wood[15]);
      }
      for (let i = 0; i < 3; i++) {
        for (const q of [[i, i], [3, i], [6 - i, i], [i, 3], [6 - i, 3], [i, 6 - i], [3, 6 - i], [6 - i, 6 - i]]) {
          ell(X[q[0]], Y[q[1]], 1.7, 1.7, tone(R.wood, 0.14)); dot(X[q[0]] + 0.3, Y[q[1]] + 0.4, R.wood[7], 0.6);
        }
      }
    });
    const stone = (x, y, white, glow) => {
      part(() => {
        ell(x, y + 1.1, 4.2, 3.8, white ? R.cream : R.dark, null, 0, 0.35);
        const m = glow ? (white ? R.gold : R.blue) : white ? R.cream : R.dark;
        ell(x, y, 4.2, 3.6, m, TEX.speck, white || glow ? 0.25 : 0.08, white || glow ? 1 : 0.72);
        curve([[x - 2.6, y - 0.6], [x - 1.8, y - 2], [x - 0.2, y - 2.6]], glow ? R.cream[17] : white ? R.cream[17] : R.dark[15], 2);
        curve([[x - 1, y + 2.4], [x + 1.4, y + 2], [x + 2.8, y + 0.8]], white ? R.cream[9] : R.dark[9]);
      });
    };
    // 白が上辺の一列を完成させる
    const slide = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : 1;
    const back = f >= 42 ? (f - 42) / 6 : 0;
    const mill = f >= 14 && f < 34;
    const glow = mill && Math.floor(f / 3) % 2 === 0;
    stone(X[0], Y[0], true, glow);
    stone(X[6], Y[0], true, glow);
    stone(X[3], Y[1] + (Y[0] - Y[1]) * (slide - back), true, glow);
    stone(X[1], Y[5], true, false);
    stone(X[5], Y[3], true, false);
    stone(X[1], Y[3], false, false);
    stone(X[3], Y[6], false, false);
    stone(X[4], Y[4], false, false);
    stone(X[6], Y[6], false, false);
    // 取られる黒石
    if (f < 24) stone(X[2], Y[2], false, false);
    else if (f < 32) {
      const k = (f - 24) / 8;
      stone(X[2] - k * 8, Y[2] + k * 6 - Math.sin(k * Math.PI) * 14, false, false);
    } else if (f >= 42) {
      const k = (f - 42) / 6;
      stone(X[2], Y[2] - (1 - k) * 6, false, false);
    }
    fx(() => {
      if (mill) {
        line(X[0] + 4.8, Y[0], X[3] - 4.8, Y[0], R.gold[15], 2); line(X[3] + 4.8, Y[0], X[6] - 4.8, Y[0], R.gold[15], 2);
        const r = Math.floor(f / 2) % 2 + 1;
        spark(X[0] - 3, Y[0] - 5, r * 1.4, R.gold[13], R.cream[17]);
        spark(X[3] + 3, Y[0] - 6, (3 - r) * 1.4, R.gold[13], R.cream[17]);
        spark(X[6] + 3, Y[0] - 4, r * 1.4, R.gold[13], R.cream[17]);
      }
      if (f >= 24 && f < 30) spark(X[2], Y[2], 2.4 + (f % 2), R.gold[10], R.gold[16]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return morris_board_hi;
},
function(){
const director_chair_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const sway = Math.sin(t);
    const clap = f >= 20 && f < 28;
    // 奥の脚と背の支柱
    still("posts", () => {
      part(() => {
        rect(11, 8, 4, 34, cyl(10.5, 14.5, R.wood, TEX.vgrain));
        rect(42, 8, 4, 34, cyl(41.5, 45.5, R.wood, TEX.vgrain));
        ell(13, 7, 2.7, 2.5, R.wood, TEX.grain, 0.3, 1); ell(44, 7, 2.7, 2.5, R.wood, TEX.grain, 0.3, 1);
        line(11.6, 9, 11.6, 40, R.wood[14]); line(42.6, 9, 42.6, 40, R.wood[13]);
      });
    });
    // 背の帆布
    part(() => {
      const pts = [[14, 11], [22, 11 + sway], [30, 11 + sway * 1.5], [36, 11 + sway * 0.8], [42, 11], [42, 24], [36, 24 + sway * 1.4], [30, 24 + sway * 2], [20, 24 + sway], [14, 24]];
      poly(pts, (lx, ly, x, y) => pick(R.dark, 0.5 + Math.sin(lx * 0.4 - t * 1) * 0.12 - (ly - 11) * 0.012 + TEX.cloth(x, y), x, y));
    });
    curve([[15, 13], [22, 13 + sway], [30, 13 + sway * 1.5], [41, 13]], R.dark[14]);
    curve([[15, 22], [20, 22 + sway], [30, 22 + sway * 2], [41, 22]], R.dark[11]);
    curve([[21 + sway, 14], [22 + sway * 1.6, 18], [23 + sway * 2, 21]], R.dark[13], 2);
    for (const x of [15.6, 40.4]) for (let y = 14; y < 23; y += 2.6) dot(x, y, R.steel[11], 0.55);
    // 交差した脚
    still("legs", () => {
      part(() => {
        seg(13, 39, 43, 61, 2, 2, R.wood, TEX.grain, 0.15, 0.85); seg(43, 39, 13, 61, 2, 2, R.wood, TEX.grain, 0.3, 1);
        line(42, 38.6, 13, 59.6, R.wood[14]);
      });
      part(() => { ell(28, 50, 2.3, 2.3, R.gold, TEX.metal); line(26.8, 48.8, 29.2, 51.2, R.gold[4]); });
      part(() => {
        rect(9, 60, 8, 3, vg(60, 63, R.wood, TEX.grain, 0.6, 0.25)); rect(39, 60, 8, 3, vg(60, 63, R.wood, TEX.grain, 0.6, 0.25));
      });
    });
    // 座面
    const sag = Math.round(sway);
    part(() => {
      poly([[12, 36], [44, 36], [45, 42], [36, 42.8 + sag * 0.8], [28, 43 + sag], [20, 42.8 + sag * 0.8], [11, 42]], vg(36, 44, R.dark, TEX.cloth, 0.68, 0.28));
    });
    line(13, 37, 43, 37, R.dark[15]);
    curve([[12.4, 40.6], [28, 41.4 + sag], [43.6, 40.6]], R.dark[12]);
    // 肘掛け
    still("arms", () => {
      part(() => {
        rect(8, 32, 3, 9, cyl(7.5, 10.5, R.wood, TEX.vgrain)); rect(46, 32, 3, 9, cyl(45.5, 48.5, R.wood, TEX.vgrain));
        rect(7, 29, 14, 3, vg(29, 32, R.wood, TEX.grain, 0.86, 0.42)); rect(35, 29, 15, 3, vg(29, 32, R.wood, TEX.grain, 0.86, 0.42));
        line(7, 29, 20.4, 29, R.wood[16]); line(35, 29, 49.4, 29, R.wood[16]);
        for (const x of [9.4, 47.4]) dot(x, 30.6, R.gold[13], 0.7);
      });
    });
    // 拍子板
    const lift = f < 12 ? 0 : f < 20 ? Math.min(1, (f - 12) / 5) : f < 22 ? (22 - f) / 3 : 0;
    const open = f >= 12 && f < 20 ? lift : f >= 20 && f < 22 ? (21 - f > 0 ? 0.35 : 0) : f >= 36 && f < 44 ? 0.18 * Math.sin((f - 36) * Math.PI / 8) : 0;
    part(() => {
      rect(41, 49, 22, 14, vg(49, 63, R.dark, TEX.stone, 0.45, 0.2));
      line(41, 49, 62.4, 49, R.dark[14]);
      for (const y of [54, 58]) line(43, y, 60, y, R.steel[11]);
      line(51, 54, 51, 61, R.steel[11]);
      line(44, 56, 48, 56, R.cream[14], 2); line(54, 60, 59, 60, R.cream[14], 2);
      curve([[53, 56.4], [54.4, 55.4], [55.6, 56.6], [57, 55.4], [59, 56]], R.cream[12]);
      dot(61, 51, R.steel[9], 0.7);
    });
    const stripes = (ox, oy) => (lx, ly, x, y) => {
      const white = Math.floor((lx + ox + (ly - oy) * 0.7) / 4) % 2;
      return pick(white ? R.cream : R.dark, (white ? 0.94 : 0.34) - (ly - oy) * 0.04 + nz(x, y) * 0.08, x, y);
    };
    part(() => { rect(41, 45, 22, 4, stripes(1, 45)); });
    xf(-open * 0.85, 42, 44);
    part(() => { rect(41, 40, 22, 4, stripes(3, 40)); });
    xf();
    part(() => { ell(42.5, 44.5, 2.1, 2.1, R.steel, TEX.metal); dot(42.5, 44.5, R.dark[4], 0.6); });
    fx(() => {
      if (clap) {
        const k = f - 20;
        spark(59, 39, k < 4 ? 3.4 : 1.4, R.gold[11], R.gold[17]);
        for (let j = 0; j < 3; j++) line(49.6 + j * 4, 36.6 - k * 0.5 - (j === 1 ? 2 : 0), 50.4 + j * 4, 34.6 - k * 0.5 - (j === 1 ? 2 : 0), R.gold[11], 2);
      }
      // 風
      for (let i = 0; i < 2; i++) {
        const x = 47 + ((f + i * 24) % 48) * 0.3;
        curve([[x, 14 + i * 9], [x + 3, 14.2 + i * 9], [x + 4.6, 13.4 + i * 9], [x + 4.4, 12.2 + i * 9]], R.steel[11], 2);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return director_chair_hi;
},
function(){
const sikhye_hi = (() => {
  const SIZE = 72, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    still("bowl", () => {
      // 敷物
      part(() => {
        ell(34, 58, 28, 6, R.teal, TEX.cloth, 0.2, 0.9);
        ell(34, 57, 22, 3.6, R.teal, TEX.cloth, 0.55, 0.95);
        for (let i = 0; i < 26; i++) {
          const a = i * TAU / 26;
          dot(34 + Math.cos(a) * 25, 58 + Math.sin(a) * 4.8, R.gold[13], 0.5);
        }
      });
      // 白磁の椀
      const porcelain = (lx, ly, x, y) => {
        const u = (lx - 7) / 54;
        return pick(R.cream, 0.99 - Math.abs(u - 0.32) * 0.95 - (ly - 33) * 0.006 + nz(x >> 2, y >> 2) * 0.07, x, y);
      };
      part(() => { rect(23, 56, 23, 5, porcelain); line(23, 60.4, 45.4, 60.4, R.cream[4]); });
      part(() => {
        poly([[7, 33], [61, 33], [60, 38], [59, 42], [56, 47], [53, 51], [49, 54.4], [44, 57], [24, 57], [19, 54.4], [15, 51], [12, 47], [9, 42], [8, 38]], porcelain);
      });
      curve([[13, 46], [16, 50], [20, 53]], R.cream[17], 2); curve([[11, 40], [12, 43], [13.4, 46]], R.cream[17], 2);
      for (let x = 14; x <= 54; x += 8) {
        const y = 45 + Math.round(3 * (1 - Math.pow((x - 34) / 22, 2)));
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, 1, 1, R.blue, null, 0.25, 0.75); }
        dot(x, y, R.gold[11], 0.6);
        curve([[x - 4, y - 0.4], [x - 3, y - 1.4], [x - 2.2, y - 0.8]], R.blue[8], 2);
      }
      curve([[13, 49.6], [22, 54], [34, 55.4], [46, 54], [55, 49.6]], R.blue[7]);
      part(() => { ell(34, 33, 28, 10, R.cream, TEX.soft, 0.4, 1); });
      ell(34, 33.5, 24.6, 7.9, tone(R.gold, 0.45));
      ell(34, 34, 23.6, 7.1, tone(R.gold, 0.68));
      ell(34, 34.5, 21.6, 6.2, (lx, ly, x, y) => pick(R.gold, 0.82 - ((lx - 28) ** 2 / 900 + (ly - 33) ** 2 / 90) * 0.12 + nz(x >> 1, y) * 0.05, x, y));
    });
    // 波紋
    const r = (f % 16) / 16;
    for (let k = 0; k < 24; k++) {
      if (k % 4 === 0) continue;
      const a = k * TAU / 24, b = a + TAU / 34;
      line(27 + Math.cos(a) * (3 + r * 8), 33.6 + Math.sin(a) * (1 + r * 2.4), 27 + Math.cos(b) * (3 + r * 8), 33.6 + Math.sin(b) * (1 + r * 2.4), r < 0.5 ? R.cream[17] : R.gold[15]);
    }
    // 漂う米粒
    for (let i = 0; i < 16; i++) {
      const a = t + i * TAU / 16, rr = 0.5 + (i % 3) * 0.19;
      const x = 34 + Math.cos(a) * 21 * rr, y = 34.6 + Math.sin(a) * 5.6 * rr;
      const d = i % 2 ? 0.9 : -0.9;
      line(x - 0.7, y + 0.8, x + 0.9, y + 0.8 + d * 0.4, R.gold[5]);
      seg(x - 0.7, y, x + 0.7, y + d * 0.45, 0.55, 0.45, R.cream, null, 0.7, 1);
    }
    // 松の実
    for (let i = 0; i < 4; i++) {
      const a = -t + i * TAU / 4 + 0.5;
      const x = 34 + Math.cos(a) * 14, y = 34 + Math.sin(a) * 4;
      ell(x + 0.3, y + 0.8, 2.3, 1.4, tone(R.gold, 0.35));
      seg(x - 1.2, y, x + 1.4, y + 0.2, 1.4, 0.8, R.wood, TEX.soft, 0.5, 1);
      dot(x - 1, y - 0.5, R.gold[16], 0.4);
    }
    // 氷
    const bob = Math.round(Math.sin(t * 2));
    part(() => {
      poly([[41, 29 + bob], [48, 27 + bob], [52, 31 + bob], [50, 36 + bob], [43, 36 + bob]], vg(29 + bob, 36 + bob, R.blue, null, 0.86, 0.68));
      poly([[41, 29 + bob], [48, 27 + bob], [52, 31 + bob], [45, 32 + bob]], tone(R.blue, 0.95));
      line(45, 32.4 + bob, 45, 35.4 + bob, R.blue[10], 2); line(50, 33 + bob, 49, 35.4 + bob, R.blue[9]);
      line(43, 29.4 + bob, 47, 28.2 + bob, R.cream[17], 2);
      dot(47, 33.6 + bob, R.blue[17], 0.5);
    });
    // 柄杓から注ぐ
    const stream = [];
    for (let y = 17; y <= 33; y++) stream.push([26 + (y - 17) * 0.12 + Math.sin(y * 0.7 - f * TAU / 8) * 0.6, y]);
    tube(stream, 1.4, 1.2, R.gold, null, 0.5, 0.92);
    for (let y = 17; y < 33; y++) if ((y - f + 48) % 5 === 0) line(stream[y - 17][0] - 0.5, y, stream[y - 17][0] - 0.3, y + 1.2, R.cream[17]);
    fx(() => { mote(23, 31 - (f % 4), 0.7, R.gold[14]); mote(31, 30 - ((f + 2) % 4), 0.7, R.gold[14]); });
    part(() => {
      seg(16, 13, 6, 6, 1.8, 1.8, R.wood, TEX.grain, 0.2, 0.95);
      ell(21, 15, 8, 5.5, R.wood, TEX.grain, 0.1, 0.9);
      ell(22, 13.5, 6.5, 2.7, R.gold, null, 0.4, 0.75);
      curve([[14.6, 14.4], [17, 11.6], [22, 10.6], [27, 11.8], [28.8, 13.6]], R.wood[15], 2);
      line(19, 13.4, 22, 13, R.cream[17], 2);
      dot(6.6, 6.4, R.wood[2], 0.8);
    });
    // 香り立つ光
    fx(() => {
      spark(55, 18, f % 24 < 12 ? 2.6 : 1.4, R.gold[11], R.gold[17]);
      spark(45, 10, f % 24 < 12 ? 1.4 : 2.6, R.gold[11], R.gold[17]);
      spark(16, 46, f % 16 < 4 ? 1.8 : 0, R.blue[13], R.cream[17]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sikhye_hi;
},
function(){
const chattering_teeth_hi = (() => {
  const SIZE = 80, PX = 7, PY = 8;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const k = f % 8;
    const open = [2, 6, 10, 12, 10, 6, 2, 0][k];
    const hop = [0, -2, -4, -5, -4, -2, 0, 0][k];
    // 前へ進んで戻る
    const x = Math.round(Math.sin(t) * 5);
    const y = hop;
    // 地面の影
    part(() => { ell(34 + x, 61, 20 + hop, 2, R.steel, TEX.soft, 0.25, 0.6); }, false);
    // ねじ
    const turn = Math.abs(Math.cos(f * TAU / 12));
    part(() => {
      seg(16 + x, 40 + y, 9 + x, 40 + y, 1.6, 1.6, R.gold, TEX.metal, 0.2, 0.9);
      for (const [cy, ry] of [[34 + y + (1 - turn) * 3, 2 + turn * 4], [46 + y - (1 - turn) * 3, 2 + turn * 4]]) {
        ell(8 + x, cy, 3.1, ry, R.gold, TEX.metal);
        if (ry > 3.4) ell(8 + x, cy, 1.2, ry * 0.45, R.gold, null, 0.05, 0.4);
      }
    });
    // 足
    const step = Math.floor(f / 4) % 2;
    [[22, step ? -3 : 0], [42, step ? 0 : -3]].forEach(q => {
      part(() => {
        seg(q[0] + 3 + x, 49 + y, q[0] + 3 + x, 55 + q[1], 2.4, 2.4, R.gold, TEX.metal);
        ell(q[0] + 6 + x, 57 + q[1], 8, 4, R.blue, TEX.speck, 0.2, 0.95);
        rect(q[0] - 1 + x, 58 + q[1], 15, 2, vg(58 + q[1], 60 + q[1], R.blue, null, 0.35, 0.12));
        line(q[0] + 2 + x, 55 + q[1], q[0] + 6 + x, 54 + q[1], R.blue[15], 2);
        for (let i = 0; i < 3; i++) line(q[0] + 8 + x + i * 2, 55 + q[1], q[0] + 9 + x + i * 2, 57 + q[1], R.blue[5]);
      });
    });
    // 口の奥
    if (open > 1) {
      part(() => {
        rect(17 + x, 38 + y - open, 36, open + 3, tone(R.red, 0.1));
        ell(32 + x, 41 + y, 12, Math.min(3, open / 3), R.red, TEX.speck, 0.2, 0.75);
        line(32 + x, 41 + y - Math.min(2, open / 4), 32 + x, 41 + y + 1, R.red[4]);
      });
    }
    // 下あご
    const gum = (y0, y1) => (lx, ly, px, py) => {
      const u = (lx - x - 14) / 42;
      return pick(R.red, 0.86 - Math.abs(u - 0.3) * 0.45 - (ly - y0) / (y1 - y0) * 0.34 + TEX.soft((lx * Z - x * Z) | 0, py) * 0.6, px, py);
    };
    part(() => {
      poly([[14 + x, 41 + y], [55 + x, 41 + y], [56 + x, 45 + y], [53 + x, 49 + y], [50 + x, 52 + y], [22 + x, 52 + y], [17 + x, 49 + y], [14 + x, 46 + y]], gum(41 + y, 52 + y));
      curve([[18 + x, 48 + y], [24 + x, 50.4 + y], [34 + x, 50.6 + y]], R.red[14], 2);
    });
    const tooth = (tx, ty, h, down) => {
      part(() => {
        const enamel = cyl(tx - 0.5, tx + 5.5, R.cream);
        rect(tx, ty + (down ? 0 : 1.5), 6, h - 1.5, enamel);
        ell(tx + 2.5, down ? ty + h - 2 : ty + 1.6, 3, 2, enamel);
        line(tx + 0.8, ty + 1.2, tx + 0.8, ty + h - 2.4, R.cream[17], 2);
      });
    };
    for (let i = 0; i < 6; i++) tooth(18 + i * 6 + x, 39 + y, i === 0 || i === 5 ? 5 : 6, false);
    // 上あご
    const uy = y - open;
    part(() => {
      poly([[14 + x, 37 + uy], [14.4 + x, 32 + uy], [15 + x, 28 + uy], [19 + x, 23.6 + uy], [23 + x, 21 + uy], [46 + x, 21 + uy], [51 + x, 24.4 + uy], [55 + x, 29 + uy], [56 + x, 37 + uy]], gum(21 + uy, 37 + uy));
    });
    curve([[19 + x, 27 + uy], [23 + x, 23.6 + uy], [31 + x, 23 + uy]], R.pink[14], 2);
    line(33 + x, 23 + uy, 35 + x, 23 + uy, R.cream[17], 2);
    for (let i = 1; i < 6; i++) curve([[18 + i * 6 + x, 28.4 + uy], [18.2 + i * 6 + x, 30.6 + uy], [18 + i * 6 + x, 32.6 + uy]], R.red[4], 2);
    for (let i = 0; i < 6; i++) tooth(18 + i * 6 + x, 33 + uy, i === 0 || i === 5 ? 5 : 6, true);
    // ばねの蝶番
    part(() => {
      ell(15 + x, 40 + y - open / 2, 3.3, 3.3, R.gold, TEX.metal);
      ell(15 + x, 40 + y - open / 2, 1.3, 1.3, R.gold, null, 0.05, 0.4);
    });
    // かちかちの音
    fx(() => {
      if (k >= 7 || k === 0) {
        line(59 + x, 34 + y, 62.4 + x, 30.6 + y, R.gold[11], 2);
        line(60 + x, 39 + y, 64 + x, 39 + y, R.gold[13], 2);
        line(59 + x, 44 + y, 62.4 + x, 47.4 + y, R.gold[11], 2);
      }
      if (x < 4) {
        line(4 + x, 54, 8.4 + x, 54, R.steel[9], 2);
        if (k < 4) line(3 + x, 58, 8 + x, 58, R.steel[11], 2);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chattering_teeth_hi;
},
function(){
const bmx_jump_hi = (() => {
  const SIZE = 72, PX = 2, PY = 4;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const air = Math.sin(t / 2);
    const y = Math.round(3 - air * 8);
    const x = Math.round(-Math.cos(t / 2) * 2 * air);
    const twist = Math.sin(t) * air;
    const sq = 1 - Math.abs(twist) * 0.3;
    const ang = -0.12 - 0.22 * Math.sin(t);
    // 土の坂
    still("dirt", () => {
      part(() => {
        const soil = (lx, ly, px, py) => pick(R.wood, 0.62 - (ly - 52) * 0.026 + TEX.stone(px, py), px, py);
        poly([[5, 63.4], [5, 60], [14, 58], [18, 56], [21, 52], [22.6, 58], [24, 63.4]], soil);
        poly([[40, 63.4], [47, 59], [55, 57.6], [63, 56], [63, 63.4]], soil);
        rect(5, 61, 58, 3, soil);
      });
      curve([[5, 60], [14, 58], [18, 56], [21, 52]], R.wood[13], 2);
      curve([[47, 59], [55, 57.4], [62.4, 56]], R.wood[13], 2);
      for (const [a, b, r] of [[12, 61, 1.1], [18, 60, 0.8], [52, 61, 1], [58, 60, 0.8], [33, 62, 0.9], [27, 62.6, 0.6]]) ell(a, b, r, r * 0.8, R.wood, null, 0.3, 0.9);
    });
    const X = v => 34 + x + (v - 34) * sq;
    xf(ang, 34 + x, 38 + y);
    // 車輪
    const wheel = wx => {
      part(() => {
        const ringPts = (rr) => {
          const p = [];
          for (let k = 0; k <= 32; k++) { const a = k * TAU / 32; p.push([wx + Math.cos(a) * rr * sq, 45 + y + Math.sin(a) * rr]); }
          return p;
        };
        tube(ringPts(9), 1.65, 1.65, R.dark, null, 0.15, 0.75);
        curve(ringPts(7.5), R.steel[13], 2);
        for (let k = 0; k < 18; k++) {
          const a = f * TAU / 16 + k * TAU / 18;
          dot(wx + Math.cos(a) * 10 * sq, 45 + y + Math.sin(a) * 10, R.dark[4], 0.6);
        }
      });
      for (let k = 0; k < 8; k++) {
        const a = f * TAU / 16 + k * Math.PI / 8;
        line(wx - Math.cos(a) * 7 * sq, 45 + y - Math.sin(a) * 7, wx + Math.cos(a) * 7 * sq, 45 + y + Math.sin(a) * 7, k % 2 ? R.steel[9] : R.steel[14]);
      }
      const a = f * TAU / 16;
      curve([0, 1, 2, 3].map(i => [wx + Math.cos(a + i * 0.24) * 9 * sq, 45 + y + Math.sin(a + i * 0.24) * 9]), R.dark[14]);
      ell(wx, 45 + y, 2.1, 2.1, R.steel, TEX.metal);
    };
    wheel(X(19));
    wheel(X(50));
    // 車体
    part(() => {
      const tubeSeg = (x0, y0, x1, y1, lo, hi) => seg(X(x0), y0 + y, X(x1), y1 + y, 1.5, 1.5, R.red, null, lo, hi);
      tubeSeg(19, 45, 33, 46, 0.3, 0.9); tubeSeg(19, 45, 28, 36, 0.3, 0.9); tubeSeg(28, 36, 33, 46, 0.2, 0.75);
      tubeSeg(28, 36, 43, 34, 0.35, 1); tubeSeg(33, 46, 43, 35, 0.3, 0.9); tubeSeg(43, 33, 50, 45, 0.2, 0.7);
      for (const p of [[43, 34, 41, 27], [41, 27, 46, 26], [28, 36, 27, 32]]) seg(X(p[0]), p[1] + y, X(p[2]), p[3] + y, 1.2, 1.2, R.steel, TEX.metal, 0.3, 1);
      line(X(30), 35.2 + y, X(41), 33.8 + y, R.cream[16]);
    });
    part(() => { seg(X(23), 31.5 + y, X(30), 31.5 + y, 1.7, 1.4, R.dark, TEX.cloth, 0.2, 0.9); seg(X(45), 26 + y, X(48), 26 + y, 1.6, 1.6, R.dark, null, 0.2, 0.9); });
    part(() => {
      ell(X(33), 46 + y, 3.1, 3.1, R.gold, TEX.metal);
      ell(X(33), 46 + y, 1.2, 1.2, R.gold, null, 0.05, 0.4);
      const a = f * TAU / 16;
      seg(X(33), 46 + y, X(33) + Math.cos(a) * 4, 46 + y + Math.sin(a) * 4, 0.7, 0.7, R.steel);
    });
    // 選手（脚・胴・腕・頭）
    part(() => {
      seg(X(28), 30 + y, X(40), 34 + y, 3.6, 3, R.blue, TEX.cloth, 0.2, 0.82);
      seg(X(40), 34 + y, X(34), 44 + y, 3, 2.4, R.blue, TEX.cloth, 0.1, 0.62);
      curve([[X(31), 29.6 + y], [X(38), 32 + y], [X(40.6), 34 + y]], R.blue[13]);
      ell(X(40), 34 + y, 2, 2, R.dark, null, 0.2, 0.8);
    });
    part(() => { ell(X(35), 46 + y, 4.1, 2.5, R.cream, TEX.speck, 0.35, 1); line(X(32), 47.4 + y, X(38), 47.4 + y, R.red[8], 2); });
    part(() => {
      seg(X(28), 28 + y, X(37), 18 + y, 4.6, 4.8, R.gold, TEX.cloth, 0.2, 0.92);
      line(X(28), 27 + y, X(35), 19 + y, R.orange[9], 3);
      line(X(30.4), 29 + y, X(39), 20 + y, R.cream[16]);
      curve([[X(29), 24 + y], [X(33), 24.6 + y], [X(35), 27 + y]], R.gold[5]);
    });
    part(() => {
      seg(X(37), 19 + y, X(43), 24 + y, 2.6, 2.2, R.gold, TEX.cloth, 0.15, 0.75);
      seg(X(43), 24 + y, X(45), 25 + y, 2, 2, R.skin, null, 0.25, 0.9);
      ell(X(45.4), 25.6 + y, 2, 1.8, R.dark, null, 0.2, 0.85);
    });
    part(() => {
      ell(X(41), 12 + y, 6.6, 6.1, R.red, TEX.speck, 0.15, 0.92);
      ell(X(45), 14 + y, 3, 2.8, R.skin, null, 0.3, 0.95);
      rect(X(43), 11 + y, 6, 3, tone(R.dark, 0.24));
      line(X(44), 11.4 + y, X(47.6), 11.4 + y, R.blue[13], 2); line(X(45), 12.6 + y, X(46), 12.6 + y, R.blue[10]);
      rect(X(43), 17 + y, 5, 2, vg(17 + y, 19 + y, R.red, null, 0.6, 0.3));
      curve([[X(36), 10 + y], [X(38.4), 7.6 + y], [X(42), 6.8 + y]], R.cream[17], 2);
      curve([[X(35), 13 + y], [X(38), 15.6 + y], [X(42), 16.6 + y]], R.cream[14], 2);
    });
    xf();
    fx(() => {
      // 散る土
      for (let i = 0; i < 16; i++) {
        const age = (f + i * 3) % 24;
        const px = 20 - age * (0.35 + (i % 3) * 0.2) + (i % 4) * 2;
        const py = 54 - age * (0.7 - (i % 4) * 0.1) + age * age * 0.035 - (i % 2) * 2;
        if (px < 3 || py > 58) continue;
        mote(px, py, age < 12 && i % 2 === 0 ? 1.05 : 0.65, R.wood[i % 3 === 0 ? 13 : i % 3 === 1 ? 10 : 8]);
      }
      // 速度線
      if (air > 0.5) {
        for (let k = 0; k < 2; k++) {
          const a = 4 + k * 3 + ((f + k) % 3);
          line(a, 22 + k * 9 + y, a + 5 - k, 22 + k * 9 + y, R.blue[11], 2);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bmx_jump_hi;
},
function(){
const door_stopper_hi = (() => {
  const S = 76, OX = 3, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const WOOD = mat(["#4a2418", "#6b3420", "#8c4a2a", "#b36a3a"], "grain");
  const PANEL = mat(["#4a2418", "#6b3420", "#8c4a2a", "#b36a3a"], "grain", 1.1);
  const BRASS = mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "metal", 1.1);
  const RUBBER = mat(["#b06a10", "#e59a18", "#ffc62c", "#ffe877"], "speck");
  const floor = bake(() => part(() => {
    box(4, 58, 60, 6, mat(["#5a4048", "#8a6a62", "#b0907c", "#d8bca0"], "wood"), 1, 1.4);
    for (let x = 14; x < 62; x += 15) {
      line([[x, 58.4], [x, 63]], "#6b4a50", 2);
      line([[x + 0.8, 58.4], [x + 0.8, 63]], "#d8bca0");
      dot(x - 1.8, 59.8, "#5a4048");
      dot(x + 2.6, 62, "#5a4048");
    }
    line([[5, 58], [62, 58]], "#e8d4b8");
  }));
  const door = bake(() => {
    part(() => {
      box(6, 5, 29, 47, WOOD, 1, 1.6);
      line([[8, 6], [8, 50]], "#c98050");
      line([[33, 6], [33, 50]], "#5a2a1a");
      for (const py of [9, 31]) {
        box(10, py, 21, 17, "#4a2418", 0.8);
        box(10.8, py + 0.8, 20.2, 16.2, "#c27a46", 0.6);
        box(10.8, py + 0.8, 19.4, 15.4, "#5e2c1a", 0.6);
        box(13, py + 3, 15, 11, PANEL, 1.2, 2.2);
        line([[13.6, py + 3.2], [26.4, py + 3.2]], "#d89058");
        line([[13.4, py + 3.6], [13.4, py + 12.6]], "#c98050");
        trail([[16, py + 5], [17.4, py + 8], [16.6, py + 12]], 0.5, "#6b3420");
        trail([[22, py + 4.6], [21, py + 9], [23, py + 12.4]], 0.5, "#6b3420");
        ell(24.6, py + 8, 0.7, 1.4, "#4a2418");
      }
      box(6, 50, 29, 2, "#4a2418", 0);
    });
    for (const y of [8, 45]) part(() => {
      box(5.6, y, 2.6, 5, mat(["#585c70", "#8488a0", "#c0c6d8", "#f4f8ff"], "metal"), 0.5);
      dot(6.6, y + 1, "#3c4058");
      dot(6.6, y + 3.6, "#3c4058");
    });
    part(() => {
      ell(31, 29, 2.8, 2.8, BRASS);
      dot(30, 27.8, "#ffffff");
      ell(31, 34, 1.2, 1.4, BRASS);
      line([[31, 33.6], [31, 35]], "#4a2408");
    });
  });
  function scene(t) {
    const slide = t < 12 ? 6 * Math.pow(1 - t / 12, 2) : t > 38 ? 6 * Math.pow((t - 38) / 10, 2) : 0;
    const push = t < 13 ? 0 : t < 20 ? (t - 13) * 4 / 6 : t < 36 ? 4 : t < 44 ? (44 - t) / 2 : 0;
    const hit = t >= 20 && t < 34;
    const wob = hit ? 2.4 * Math.sin((t - 20) * 1.9) * (1 - (t - 20) / 14) : 0;
    stamp(floor);
    stamp(door, push);
    const tipX = 23 + slide, endX = 57 + slide, top = 43 - Math.abs(wob);
    part(() => {
      poly([[tipX, 58.4], [tipX, 57], [endX + wob, top], [endX + 3 + wob, 45], [endX + 2.4, 58.4]], RUBBER, 2.4);
      poly([[tipX + 13, 56], [endX - 5 + wob, top + 6], [endX - 4.4, 56]], mat(["#b06a10", "#d88c14", "#f0a81c", "#ffc62c"], "speck", 0.3), 0);
      line([[tipX + 13, 56], [endX - 5 + wob, top + 6]], "#b06a10", 2);
      line([[tipX + 14.5, 56.4], [endX - 4.4, 56.4]], "#ffe877");
      for (let k = 0; k < 5; k++) {
        line([[endX - 1.6 - k * 2.8, 53.6], [endX + 0.4 - k * 2.8, 57.4]], "#b06a10", 2);
        line([[endX - 0.6 - k * 2.8, 53.6], [endX + 1.4 - k * 2.8, 57.4]], "#ffe877");
      }
      line([[tipX + 3, 55.6], [endX + wob - 2, top + 1.2]], "#fff6b8", 2);
    });
    if (hit && t < 30) {
      for (const [dx, dy, ex, ey] of [[2, -3, 6, -7], [4, 1, 10, -1], [0, -5, 1, -10]]) {
        seg(39 + dx, 46 + dy, 39 + ex, 46 + ey, 1.2, "#ff8a3a", 0.4);
        line([[39 + dx, 46 + dy], [39 + (dx + ex) / 2, 46 + (dy + ey) / 2]], "#ffd89a");
      }
    }
    if (t < 12 && slide > 0.3) for (let y = 48; y <= 56; y += 4) line([[60, y], [63.4, y]], "#8893b6", 2);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return door_stopper_hi;
},
function(){
const giant_wave_hi = (() => {
  const S = 72, OX = 0, OY = 0;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const C = 36;
  const RD = new Float32Array(size * size), AN = new Float32Array(size * size), GR = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, a = U[x] - C, b = V[y] - C;
      RD[i] = Math.hypot(a, b);
      AN[i] = Math.atan2(b, a);
      GR[i] = (vn(AN[i] * 11 + 40, RD[i] * 0.5) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.08;
    }
  }
  const HOT = mat(["#c8440c", "#f26a18", "#ff9a28", "#ffc23c"]).r;
  const WARM = mat(["#a8300c", "#d84c10", "#f26a18", "#ffa030"]).r;
  const EDGE = hex("#7a2408");
  const CORE = ["#c8500c", "#ff9a20", "#ffc02c", "#ffd23c", "#ffe66c", "#fff29a", "#fffbd8", "#ffffff"].map(hex);
  const ARROW = mat(["#c8500c", "#ee7a14", "#ffb020", "#ffd85c"], "soft", 1.2);
  function scene(t) {
    const s = (t % 24) / 24;
    const core = 5 + 7 * (s < 0.75 ? Math.pow(s / 0.75, 2) : 1 - (s - 0.75) / 0.25);
    const rings = [];
    for (let k = 2; k >= 0; k--) {
      const p = ((t + k * 8) % 24) / 24;
      rings.push([9 + p * 17 + 0.4, 4.6 - p * 2.6, p < 0.55 ? HOT : WARM]);
    }
    const ink = 1.1 / Z;
    for (let y = 4; y < size - 4; y++) {
      for (let x = 4; x < size - 4; x++) {
        const i = y * size + x, d = RD[i];
        if (d > 28) continue;
        const a = AN[i];
        for (let k = 0; k < 3; k++) {
          const q = rings[k], r = q[0] + Math.sin(a * 16 + k * 2) * 0.22, th = q[1];
          if (d > r + ink || d < r - th - ink) continue;
          if (d > r || d < r - th) { fb[i] = EDGE; continue; }
          const e = (d - (r - th / 2)) / (th / 2), lit = Math.cos(a + 2.3);
          let v = 0.68 - e * e * 0.34 - e * lit * 0.22 + GR[i];
          if (lit > 0.55 && e > -0.1 && e < 0.45) v += 0.3;
          fb[i] = q[2][cl(v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 1.6, 0, 23) | 0];
        }
        if (d <= core + 0.4) {
          const f = 1 - d / (core + 0.4);
          const ray = Math.cos(a * 8 + s * TAU) * 0.06;
          fb[i] = CORE[cl((f * 1.45 + ray + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14) * 7 + 0.6, 0, 7) | 0];
        } else if (d <= core + 0.4 + ink) fb[i] = CORE[0];
      }
    }
    const push = 2.5 - 2.5 * Math.cos(s * TAU);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      const big = i % 2 === 0;
      const tip = (big ? 26 : 23) + Math.min(4, push);
      const base = tip - (big ? 8 : 6);
      const half = big ? 5 : 3.6;
      const ux = Math.cos(a), uy = Math.sin(a);
      part(() => {
        poly([
          [C + ux * tip, C + uy * tip],
          [C + ux * base - uy * half, C + uy * base + ux * half],
          [C + ux * (base + 2), C + uy * (base + 2)],
          [C + ux * base + uy * half, C + uy * base - ux * half]
        ], ARROW, 1.4);
        seg(C + ux * (base + 3), C + uy * (base + 3), C + ux * (tip - 1.6), C + uy * (tip - 1.6), 1.5, "#fff2a8", 0.3);
        line([[C + ux * (base + 3), C + uy * (base + 3)], [C + ux * (tip - 3), C + uy * (tip - 3)]], "#ffffff");
      }, "#7a2408");
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.26, d = 14 + ((t * 1.0 + k * 7) % 16);
      if (d > core + 2) line([[C + Math.cos(a) * d, C + Math.sin(a) * d], [C + Math.cos(a) * (d + 1.4), C + Math.sin(a) * (d + 1.4)]], k % 2 ? "#fff0a0" : "#ffc23c");
    }
    if (s > 0.55 && s < 0.85) spark(C, C, Math.round((core + 2) * Z), "#fff7c8");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return giant_wave_hi;
},
function(){
const indian_pipe_hi = (() => {
  const S = 72, OX = 2, OY = 2;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const EDGE = "#3c4668";
  const STEM = mat(["#8fa6c4", "#b4cadc", "#d4e6ee", "#f4fcfd"], "fiber", 0.9);
  const PETAL = mat(["#8fa6c4", "#bfd4e6", "#e4f2f6", "#ffffff"], "fiber", 1);
  const dirt = bake(() => {
    const BR = mat(["#5a2c1c", "#80442a", "#a3603a", "#c8884c"], "speck");
    const OR = mat(["#8a3c14", "#b85a1c", "#d8802c", "#f4ac4c"], "speck");
    const OL = mat(["#4c4420", "#706428", "#948634", "#bcae4c"], "speck");
    const leaf = (x, y, a, len, col, vein) => part(() => {
      const ux = Math.cos(a), uy = Math.sin(a) * 0.5;
      poly([[x - ux * len, y - uy * len], [x - ux * len * 0.4 - uy * 2, y - 2.8], [x + ux * len * 0.25 - uy * 3, y - 3.4], [x + ux * len, y + uy * len], [x + ux * len * 0.35 + uy * 3, y + 3.2], [x - ux * len * 0.45 + uy * 2, y + 2.8]], col, 2);
      line([[x - ux * len * 1.1, y - uy * len * 1.1], [x + ux * len * 0.8, y + uy * len * 0.8]], vein, 2);
      for (let k = -1; k <= 1; k++) {
        const bx = x + ux * len * k * 0.4, by = y + uy * len * k * 0.4;
        line([[bx, by], [bx + 2.6, by - 2]], vein);
        line([[bx, by], [bx + 2.2, by + 2]], vein);
      }
    });
    leaf(13, 57, 0.3, 9, OL, "#d0c468");
    leaf(55, 57, -0.4, 9, BR, "#dca468");
    leaf(24, 59, -0.3, 11, OR, "#ffc870");
    leaf(44, 59, 0.35, 11, BR, "#dca468");
    leaf(34, 61, 0.05, 10, OL, "#d0c468");
    leaf(12, 61, -0.1, 7, BR, "#dca468");
    leaf(55, 61, 0.2, 7, OR, "#ffc870");
    part(() => {
      for (const [x, y] of [[18, 62], [29, 63], [41, 63], [49, 62]]) ell(x, y, 2, 1.3, mat(["#3c2418", "#5a3a28", "#806048", "#a88868"], "stone"));
    });
  });
  function scene(t) {
    const sway = Math.sin(t / 48 * TAU) * 1.2;
    const pulse = (Math.sin(t / 24 * TAU) + 1) / 2;
    stamp(dirt);
    function stem(bx, by, top, dir, sw, scale) {
      const hx = bx + sw + dir * 7, hy = top + 4;
      const w = 5.5 * scale, h = 10 * scale;
      // 淡い光の輪（点描）
      const cy = hy + h * 0.6, rr = w + 3 + pulse * 2.4;
      for (let k = 0; k < 44; k++) {
        const a = k / 44 * TAU;
        dot(hx + Math.cos(a) * rr, cy + Math.sin(a) * (h * 0.62 + pulse * 2), k % 2 ? "#a8e4e8" : "#7cc8d8", 1);
      }
      part(() => {
        const p = [[bx, by], [bx - dir * 0.8, (by + top) / 2 + 9], [bx - dir, (by + top) / 2 + 2], [bx + sw * 0.6, top + 8], [bx + sw, top + 3], [bx + sw + dir * 2, top], [bx + sw + dir * 5, top], [bx + sw + dir * 7, top + 3]];
        for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], i < 4 ? 4.8 - i * 0.15 : 4.2, STEM);
        line(p.map(q => [q[0] - 0.9, q[1]]), "#ffffff", 2);
        line(p.map(q => [q[0] + 0.5, q[1]]), "#c4e0e4");
      }, EDGE);
      for (let y = by - 6; y > top + 11; y -= 6.5) {
        const side = (Math.round(y / 6.5) & 1) ? 1 : -1;
        part(() => {
          poly([[bx - 1.4, y + 3], [bx + side * 3, y], [bx + side * 6, y - 3.4], [bx + side * 2, y - 2.8], [bx + 0.6, y - 2]], PETAL, 1.4);
          line([[bx, y + 1], [bx + side * 4.4, y - 2.4]], "#a8c0d8");
        }, EDGE);
      }
      part(() => {
        poly([[hx - 2, hy - 2.4], [hx + 3, hy - 2.4], [hx + w * 0.8, hy + h * 0.25], [hx + w, hy + h * 0.6], [hx + w + 1.4, hy + h], [hx + w * 0.4, hy + h - 2], [hx, hy + h + 1.2], [hx - w * 0.5, hy + h - 2], [hx - w - 1.4, hy + h], [hx - w + 0.6, hy + h * 0.55], [hx - w * 0.6, hy + h * 0.18]], PETAL, 2.6);
        line([[hx - 1, hy + 1], [hx - w * 0.45, hy + h * 0.5], [hx - w * 0.5, hy + h - 2.4]], "#9db4d0", 2);
        line([[hx + 2, hy + 1], [hx + w * 0.45, hy + h * 0.5], [hx + w * 0.4, hy + h - 2.4]], "#9db4d0", 2);
        line([[hx + 0.4, hy + 3], [hx, hy + h - 0.6]], "#b4cadc");
        line([[hx - 2.2, hy + 1], [hx - w * 0.72, hy + h * 0.55]], "#ffffff", 2);
      }, EDGE);
      part(() => {
        ell(hx, hy + h + 1.2, 1.9, 1.7, mat(pulse > 0.5 ? ["#c89030", "#f0c858", "#ffe9a0", "#fffbe0"] : ["#a06c20", "#c8943c", "#f0c868", "#ffe9a0"]));
        dot(hx - 0.6, hy + h + 0.6, "#ffffff", 1);
      }, EDGE);
    }
    stem(20, 56, 22, -1, sway, 0.95);
    stem(48, 57, 27, 1, -sway, 0.9);
    stem(33, 58, 9, 1, sway, 1.15);
    const dots = [[9, 24], [12, 40], [26, 14], [56, 18], [60, 36], [29, 40], [50, 8], [8, 12], [58, 50], [41, 46]];
    dots.forEach(([x, y], i) => {
      const v = Math.sin(t / 24 * TAU + i * 1.7);
      const yy = y - 2 * Math.sin(t / 48 * TAU + i);
      if (v > 0.6) spark(x, yy, 4, "#9fe8e0");
      else if (v > -0.2) spark(x, yy, 2, "#7cc8d8", "#e8ffff");
      else dot(x, yy, "#7cc8d8");
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return indian_pipe_hi;
},
function(){
const pozole_hi = (() => {
  const S = 74, OX = 3, OY = 3;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const CLAY = mat(["#7a3018", "#a8461e", "#cc622a", "#ee8a42"], "soft", 1.1);
  const bowl = bake(() => {
    part(() => {
      ell(34, 57, 13, 5, mat(["#5a2a1a", "#8a4424", "#b06030", "#d8884c"], "speck"));
    });
    part(() => {
      poly([[4.6, 36], [63.4, 36], [61.4, 42], [59, 47], [55, 52], [51, 55.6], [42, 59.4], [26, 59.4], [17, 55.6], [13, 52], [9, 47], [6.6, 42]], CLAY, 5);
      line([[9, 45], [15, 46], [53, 46], [59, 45]], "#f8d8a0", 2);
      line([[13, 51], [19, 51.6], [49, 51.6], [55, 51]], "#f8d8a0", 2);
      for (let x = 13; x < 58; x += 5.5) {
        poly([[x - 1.8, 48.8], [x, 47], [x + 1.8, 48.8], [x, 50.6]], "#2e8a8a", 0);
        dot(x, 48.8, "#f8d8a0", 1);
        dot(x + 2.75, 48.8, "#7a3018");
      }
      line([[9, 39.6], [11, 45], [17, 53]], "#ffb878", 2);
    });
    part(() => {
      ell(34, 35, 30, 13, mat(["#b06830", "#d08040", "#e8a058", "#ffd090"], "speck"), 0.6);
      ell(34, 35, 28.2, 11.6, "#7a1810");
      ell(34, 36, 27.2, 10.2, mat(["#8c1810", "#a82014", "#c02818", "#e05028"], "soft"), 0.5);
      ell(30, 37.4, 18, 6, mat(["#a82014", "#c02818", "#d83c1e", "#f06830"], "soft"), 0.5);
      for (let i = 0; i < 70; i++) {
        const x = 10 + h2(i, 3) * 48, y = 29 + h2(i, 9) * 15;
        if ((x - 34) * (x - 34) / 676 + (y - 36) * (y - 36) / 90 < 1) dot(x, y, i % 4 ? "#f06830" : "#ffb050", i % 9 ? 1 : 2);
      }
      line([[9, 31], [15, 26.4], [26, 24]], "#ffe0b0", 2);
    });
  });
  const items = [];
  const add = (i, fn, ink) => items.push({ i, s: bake(() => part(fn, ink)) });
  const CORN = mat(["#c89048", "#f0cc80", "#fff0c0", "#fffdf0"], "skin", 1.1);
  [[17, 34], [24, 30], [29, 39], [40, 41], [47, 33], [53, 37], [21, 40], [35, 29], [44, 27], [13, 37], [37, 36], [49, 41]].forEach(([x, y], i) => add(i, () => {
    ell(x, y, 3.3, 2.8, CORN);
    ell(x + 0.8, y + 1, 1.2, 1, "#e8b860");
    line([[x - 2, y], [x - 0.4, y + 1.4], [x + 1.6, y + 0.2]], "#d8a050");
    dot(x - 1.4, y - 1.2, "#ffffff");
  }, "#6a1a10"));
  for (const [x, y, i] of [[30, 33, 1], [46, 37, 3], [20, 35, 5]]) add(i, () => {
    poly([[x - 4.2, y - 2], [x - 1, y - 3.4], [x + 2, y - 3], [x + 5.2, y + 1], [x + 3, y + 3], [x + 1, y + 4.2], [x - 4.2, y + 2]], mat(["#5a2814", "#8a4422", "#b06838", "#d89460"], "fiber", 1.1), 2);
    trail([[x - 2.6, y], [x, y - 0.6], [x + 2.6, y + 1.4]], 0.8, "#e8b888");
    line([[x - 2.4, y + 2], [x + 1, y + 2.6]], "#6a3018");
  });
  for (const [x, y, i] of [[39, 31, 2], [33, 41, 4]]) add(i, () => {
    ell(x, y, 5.4, 3.6, mat(["#8c1438", "#b41c48", "#d8285a", "#ff6890"]));
    ell(x, y - 0.2, 4.2, 2.6, "#fff4f4");
    for (let k = -2; k <= 2; k++) line([[x, y], [x + k * 1.6, y - 2]], "#f8c0d0");
    line([[x - 2.6, y + 0.6], [x + 2.6, y + 0.6]], "#f8c0d0", 2);
    ell(x, y, 0.8, 0.6, "#f088a8");
  });
  for (const [x, y, a, i] of [[25, 35, -0.6, 0], [41, 37, 0.5, 2], [27, 27, 0.2, 4], [52, 31, -0.3, 1]]) add(i, () => {
    const ux = Math.cos(a) * 4.8, uy = Math.sin(a) * 4.8;
    poly([[x - ux, y - uy], [x - ux * 0.3 - uy * 0.6, y + ux * 0.45 - 0.8], [x + ux * 0.4 - uy * 0.5, y + uy * 0.4 + ux * 0.4 - 0.4], [x + ux, y + uy], [x + uy * 0.6, y - ux * 0.5]], mat(["#1c5a28", "#2e8a34", "#48b040", "#8ce060"], "speck"), 1.6);
    line([[x - ux * 1.1, y - uy * 1.1], [x + ux * 0.7, y + uy * 0.7]], "#b8f080");
  }, "#123a1c");
  add(3, () => {
    poly([[50, 22], [56, 23.4], [62.4, 27], [60.4, 33], [57, 35], [54, 35.4], [49, 31], [48.8, 26]], mat(["#2c6a18", "#4a9a24", "#72c434", "#b0e860"], "speck"), 1.6);
    poly([[50.4, 24], [59.6, 28], [57.4, 32.6], [52.6, 31.4]], mat(["#a8d850", "#c8e870", "#e4f8a0", "#fbffd8"], "fiber"), 0.8);
    for (const [ex, ey] of [[55, 25.6], [59, 28], [57, 32], [53, 31.4]]) line([[52.6, 26], [ex, ey]], "#a8d850", 1);
    dot(54, 28, "#ffffff");
  });
  function scene(t) {
    const bob = i => Math.sin(t / 24 * TAU + i * 2.1) * 0.6;
    stamp(bowl);
    for (const it of items) stamp(it.s, 0, bob(it.i));
    for (let k = 0; k < 3; k++) {
      const bx = 17 + k * 14 + (k === 2 ? -1 : 0);
      for (let j = 0; j < 16; j += 0.5) {
        const rise = (j + t / 2 + k * 3) % 24;
        const y = 24 - j;
        if (y < 5 || (rise > 17 && rise < 22)) continue;
        const x = bx + 2.6 * Math.sin((j / 3.2) - t / 48 * TAU * 2 + k * 2);
        line([[x, y], [x, y]], "#c4d0e8", j < 11 ? 3 : 2);
        if (j < 11) dot(x + 0.5, y, "#eef4ff", 1);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pozole_hi;
},
function(){
const bowerbird_hi = (() => {
  const S = 72, OX = 2, OY = 2;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const TW = [["#3a1c14", "#5a3018", "#6a3c1c", "#9a6030"], ["#5a3018", "#7a4820", "#9a6030", "#c48a4a"], ["#6a3c1c", "#9a6030", "#c48a4a", "#ecbc78"]].map(c => mat(c, "grain", 1.1));
  const BL = mat(["#0c5a9c", "#1888d8", "#30b4f8", "#b0f0ff"], "soft", 1.2);
  const FEATHER = mat(["#0c1038", "#161e5c", "#223484", "#3c5cc0"], "speck", 1.2);
  const back = bake(() => {
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 6 + i * 1.6;
        trail([[x, 56], [x - 1.6 + i * 0.4, 45], [x - 2 + i * 0.5, 34], [x + i * 0.7, 26], [x + 2 + i * 0.9, 18 - (i % 3) * 3]], 1.3, TW[i % 3]);
        trail([[x + 1, 56], [x - 1 + i * 0.5, 34], [x + 3 + i * 0.9, 18 - (i % 3) * 3]], 0.8, TW[(i + 1) % 3]);
        if (i % 2 === 0) line([[x - 1 + i * 0.5, 32], [x - 4 + i * 0.5, 26]], "#c48a4a", 2);
      }
    }, "#3a1c14");
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 61 - i * 1.5;
        trail([[x, 55], [x + 1.4, 42], [x + 1, 30], [x - 2 - i * 0.6, 21], [x - 5 - i, 14 + (i % 3) * 3]], 1.6, TW[(i + 1) % 3]);
        line([[x + 1, 36], [x + 3.4, 31]], "#9a6030", 2);
      }
    }, "#3a1c14");
    part(() => {
      box(4, 56, 60, 7, mat(["#5a3a20", "#8a6030", "#b08440", "#d8b060"], "speck"), 2, 2);
      for (let i = 0; i < 60; i++) {
        const x = 5 + h2(i, 1) * 54, y = 57 + h2(i, 2) * 5;
        line([[x, y], [x + 3, y - 1 + h2(i, 4) * 2]], i % 3 ? "#e8c878" : "#6a4420");
      }
    });
    part(() => {
      poly([[24, 40], [30, 45], [22, 51], [15, 55.4], [11, 52], [17, 46]], mat(["#0c1038", "#161e58", "#22307c", "#4860b8"]), 2.4);
      for (let k = 0; k < 4; k++) line([[27 - k * 0.5, 41 + k * 1.2], [13 + k * 0.8, 52 + k * 0.6]], k % 2 ? "#0c1038" : "#4860b8");
    });
    part(() => {
      for (const x of [31, 39]) {
        seg(x, 49, x, 56, 2, mat(["#8a5c28", "#c89048", "#e8b868", "#ffe0a0"]));
        trail([[x - 2.6, 56.8], [x, 55.6], [x + 3.4, 56.8]], 1.3, "#c89048");
        line([[x - 0.6, 51], [x + 0.6, 51.4]], "#8a5c28");
        line([[x - 0.6, 53], [x + 0.6, 53.4]], "#8a5c28");
      }
    });
    part(() => {
      ell(34, 41, 13, 10.5, FEATHER);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 6; c++) {
          const x = 33 + c * 3.4 + (r % 2) * 1.7, y = 35 + r * 3.2;
          if ((x - 34) * (x - 34) / 150 + (y - 41) * (y - 41) / 95 < 1) line([[x - 1.2, y], [x, y + 1.2], [x + 1.2, y]], r < 2 ? "#5878d0" : "#3854b4");
        }
      }
      line([[28, 33], [34, 31.4], [41, 33]], "#7ca4f0", 2);
    });
    part(() => {
      poly([[24, 36], [30, 35], [35, 37], [40, 43], [35, 47], [30, 49.4], [20, 50.6], [23, 43]], mat(["#0c1038", "#182462", "#28408e", "#5878d0"], "soft", 1.1), 2.4);
      line([[27, 39.6], [34, 43], [31, 47]], "#7ca4f0", 2);
      line([[25, 43.4], [30, 46], [23, 49.4]], "#5878d0", 2);
      line([[26, 41.6], [32, 45], [27, 48]], "#0c1038");
    });
    part(() => { ell(10, 57, 3.2, 3, BL); line([[8, 56], [9.4, 54.8]], "#e0f8ff", 2); ell(10, 57, 1.2, 1.1, "#0c5a9c"); });
    part(() => { poly([[16, 60.4], [18, 57], [22, 54], [26.4, 54], [23, 58], [20, 60]], BL, 1.6); line([[16.4, 59.6], [24.6, 54.8]], "#e0f8ff", 2); for (let k = 0; k < 4; k++) line([[18.4 + k * 1.8, 58 - k * 1.2], [20.4 + k * 1.8, 58.4 - k * 1.2]], "#0c5a9c"); });
    part(() => { box(29, 58, 7, 4, BL, 0.6); line([[30, 59], [34.6, 59]], "#b0f0ff", 2); line([[31, 61], [34, 61]], "#0c5a9c"); });
    part(() => { ell(43, 59, 3.8, 2.6, BL); ell(43, 59, 1.6, 1, "#084070"); dot(40.8, 58, "#ffffff"); });
    part(() => { seg(49, 60, 55, 56, 2.4, BL); line([[49, 59.4], [54.6, 55.6]], "#b0f0ff"); line([[50.8, 58.8], [51.8, 60]], "#0c5a9c", 2); });
    part(() => { ell(59, 59, 2.8, 2.8, BL); dot(58, 57.8, "#ffffff"); });
  });
  function scene(t) {
    const nod = Math.sin(t / 24 * TAU) * 1.5;
    const turn = Math.sin(t / 12 * TAU) * (t >= 24 ? 1.6 : 0);
    const hx = 43 + turn, hy = 27 + nod;
    stamp(back);
    part(() => {
      seg(39, 37, hx, hy + 2, 10, FEATHER);
      ell(hx, hy, 8.5, 8, mat(["#0c1038", "#1a2464", "#283c8e", "#4664c4"], "speck", 1.4));
      line([[hx - 5.4, hy - 3], [hx - 2.4, hy - 6], [hx + 2, hy - 6.4]], "#a0c4ff", 2);
      for (let k = 0; k < 4; k++) line([[37.4 + k * 1.6, 34 - k * 0.6], [38.6 + k * 1.6, 35.4 - k * 0.6]], "#5878d0");
    });
    part(() => {
      poly([[hx + 6, hy - 2.4], [hx + 11, hy - 0.6], [hx + 15.4, hy + 2], [hx + 10, hy + 3], [hx + 6, hy + 4.2]], mat(["#8890a8", "#b8bcd0", "#dce0ec", "#ffffff"], "soft", 1.1), 1.6);
      line([[hx + 6.4, hy + 1.2], [hx + 14, hy + 2]], "#6c7490");
      dot(hx + 8.4, hy - 0.4, "#585c78", 1);
    });
    part(() => {
      ell(hx + 2, hy - 1, 2.7, 2.7, mat(["#6c2c9c", "#9848c8", "#c070f0", "#e8b0ff"]));
      ell(hx + 2.4, hy - 0.8, 1.2, 1.5, "#180c30");
      dot(hx + 1.6, hy - 1.8, "#ffffff");
    });
    part(() => {
      ell(hx + 14, hy + 5, 3.4, 3.4, BL);
      ell(hx + 14, hy + 5, 1.6, 1.6, "#0c5a9c");
      ell(hx + 14.3, hy + 5.3, 0.8, 0.8, "#30b4f8");
      line([[hx + 11.8, hy + 4], [hx + 13, hy + 2.6]], "#e0f8ff", 2);
    });
    if (t % 24 < 8) spark(9, 55, 3, "#90e0ff");
    if ((t + 12) % 24 < 8) spark(58, 57, 3, "#90e0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bowerbird_hi;
}
]);
