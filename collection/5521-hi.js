window.pixelBatch("5521-hi",[
function(){
const charumera_hi = (() => {
  // 屋台のチャルメラ　12fps
  const S = 164, M = 2, Z = S / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  // 色と階調
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(s, n = 13) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function tone(r, v, px, py) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + B4[(py & 3) * 4 + (px & 3)] * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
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

  // 質感つきの材質
  const grain = (r, sx = 0.22, sy = 1.7, k = 0.34) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * sx, y * sy + vn(x * 0.3, y * 0.3) * 2.2) - 0.5) * k, px, py);
  const weave = (r, k = 0.09) => (v, x, y, px, py) =>
    tone(r, v + (((px + py) & 3) === 0 ? k : ((px - py) & 3) === 0 ? -k : 0), px, py);
  const rough = (r, k = 0.22, f = 0.7) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * f, y * f) - 0.5) * k + (h2(px, py) - 0.5) * k * 0.6, px, py);
  const gloss = (r, at = 0.78) => (v, x, y, px, py) => tone(r, v > at ? v + 0.18 : v * 0.96, px, py);

  // レイヤー
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const FRAME = newLayer(), pool = [], post = [];
  let cur = FRAME, depth = 0;
  const P = (v) => Math.floor((v + M) * Z);
  const D = (v) => Math.round(v * Z);
  function mat(m, v, x, y, px, py, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, x, y, px, py, a, b) : tone(m, v, px, py);
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, P(x0)), ya = Math.max(2, P(y0));
    const xb = Math.min(S - 3, P(x1) + 1), yb = Math.min(S - 3, P(y1) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = cur.d;
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - M;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px + 0.5) / Z - M, y, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let v = 0.1 - 0.4 * nx - 0.5 * ny + 0.66 * Math.sqrt(1 - q);
      if (q > 0.72 && nx + ny > 0.6) v += 0.13;
      return mat(m, v, x, y, px, py, nx, ny);
    });
  }
  function ring(cx, cy, rx, ry, th, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const ix = (x - cx) / (rx - th), iy = (y - cy) / (ry - th);
      if (e > 1 || ix * ix + iy * iy < 1) return 0;
      return mat(m, 0.55 - 0.3 * nx - 0.4 * ny, x, y, px, py, nx, ny);
    });
  }
  // 面取りつきの角丸四角
  function rr(x0, y0, w, h, r, m) {
    const cx = x0 + w / 2, cy = y0 + h / 2, b = Math.max(0.55, Math.min(1.3, r));
    r = Math.min(r, w / 2, h / 2);
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let v = 0.62 - (x - cx) / w * 0.3 - (y - cy) / h * 0.26;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        v -= ((x < cx ? -nx : nx) * 0.5 + (y < cy ? -ny : ny) * 0.7) * (1 + d / b) * 0.5;
      }
      return mat(m, v, x, y, px, py, (x - cx) / w * 2, (y - cy) / h * 2);
    });
  }
  const rect = (x, y, w, h, m) => rr(x, y, w, h, 0.25, m);
  // 縦向き円柱
  function cyl(x0, y0, w, h, m) {
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const u = (x - x0) / w * 2 - 1;
      let v = 0.95 - Math.abs(u + 0.4) / 1.4;
      if (Math.abs(u + 0.45) < 0.1) v += 0.22;
      return mat(m, v, x, y, px, py, u, (y - y0) / h);
    });
  }
  // 多角形（左上が明るい）
  function poly(p, m) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
    const w = bx - ax || 1, h = by - ay || 1;
    let row = 1e9;
    const cuts = [];
    area(ax, ay, bx, by, (x, y, px, py) => {
      if (y !== row) {
        row = y; cuts.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y)) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let inside = false;
      for (let i = 0; i < cuts.length; i++) if (x < cuts[i]) inside = !inside;
      if (!inside) return 0;
      return mat(m, 0.82 - (x - ax) / w * 0.32 - (y - ay) / h * 0.34, x, y, px, py, (x - ax) / w, (y - ay) / h);
    });
  }
  // 太さの変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t, q = ex * ex + ey * ey;
      if (q > r * r) return 0;
      const v = 0.45 - (ex * 0.45 + ey * 0.65) / (r + 0.15) * 0.62 + Math.sqrt(1 - q / (r * r)) * 0.2;
      return mat(m, v, x, y, px, py, t, (ex * -dy + ey * dx) / (Math.sqrt(L2) * r));
    });
  }
  // 画素幅の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    const d = cur.d;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        const u = x + k, v = y + j;
        if (u > 1 && v > 1 && u < S - 2 && v < S - 2) { d[v * S + u] = c; grow(u, v, u, v); }
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 曲線に沿う太い帯
  function tube(p, rad, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], rad[i - 1], rad[i], m);
  }
  function tint(fn) {
    const d = cur.d;
    for (let py = cur.y0; py <= cur.y1; py++) for (let px = cur.x0; px <= cur.x1; px++) {
      const i = py * S + px;
      if (!d[i]) continue;
      const c = fn((px + 0.5) / Z - M, (py + 0.5) / Z - M, d[i], px, py);
      if (c) d[i] = c;
    }
  }
  const INK = hex("#1c0f24");
  const ink = (c) => mix(c, INK, 0.74);
  // レイヤーを重ね、下の絵との境目に輪郭を付ける
  function stamp(L, dx = 0, dy = 0, edge) {
    if (L.x1 < 0) return;
    const d = cur.d, s = L.d;
    const xa = Math.max(2, L.x0 + dx - 1), xb = Math.min(S - 3, L.x1 + dx + 1);
    const ya = Math.max(2, L.y0 + dy - 1), yb = Math.min(S - 3, L.y1 + dy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : s[y * S + x]);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, sx = x - dx, sy = y - dy, c = get(sx, sy);
      if (c) { d[i] = c; continue; }
      if (!d[i]) continue;
      const n = get(sx - 1, sy) || get(sx + 1, sy) || get(sx, sy - 1) || get(sx, sy + 1);
      if (n) d[i] = edge || ink(n);
    }
  }
  function bake(fn) {
    const L = newLayer(), prev = cur;
    cur = L; fn(); cur = prev;
    return L;
  }
  function part(fn, edge) {
    const L = pool[depth] || (pool[depth] = newLayer()), prev = cur;
    wipe(L);
    depth++; cur = L; fn(); cur = prev; depth--;
    stamp(L, 0, 0, edge);
  }
  // 輪郭を付けない光と粒
  function glint(x, y, c, sz = 2) { post.push([P(x), P(y), c, sz]); }
  function spark(x, y, r, c) {
    if (r <= 0) return;
    const px = P(x), py = P(y), n = Math.round(r * Z) + 1, W = hex("#ffffff");
    for (let k = 1; k <= n; k++) {
      const q = k <= n / 2 ? W : c;
      post.push([px - k, py, q, 1], [px + k, py, q, 1], [px, py - k, q, 1], [px, py + k, q, 1]);
    }
    post.push([px - 1, py - 1, c, 1], [px + 1, py - 1, c, 1], [px - 1, py + 1, c, 1], [px + 1, py + 1, c, 1], [px, py, W, 1]);
  }
  function finish() {
    const d = FRAME.d;
    data.fill(0);
    const xa = Math.max(1, FRAME.x0 - 1), xb = Math.min(S - 2, FRAME.x1 + 1);
    const ya = Math.max(1, FRAME.y0 - 1), yb = Math.min(S - 2, FRAME.y1 + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (d[i]) { data[i] = d[i]; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = ink(n);
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function play(N, scene) {
    return function(frame = 0) {
      wipe(FRAME);
      post.length = 0;
      cur = FRAME; depth = 0;
      scene(((Math.floor(frame) % N) + N) % N);
      finish();
      return canvas;
    };
  }
  const WH = hex("#ffffff"), K = hex("#251728");
  // (36,36) を原点にして描いた部品を (x,y) に置く
  const place = (L, x, y) => stamp(L, Math.round((x - 36) * Z), Math.round((y - 36) * Z));

  const BRS = ramp("3c1c04 6a3808 a86414 dc9c24 ffd04c ffee90 fffad8");
  const WD = ramp("1c0a08 32140e 582416 843a1e ac582a d08444 f0b070");
  const RD = ramp("3c0414 6e0a22 b4142c ea3038 ff7460 ffac98");
  const bodies = [0, 1].map((bob) => bake(() => {
    const G = (d, o = 0) => [8 + d * 0.67 - o * 0.63, 58 - d * 0.54 - o * 0.78 + bob];
    const local = (x, y) => [((x - 8) * 0.78 - (y - 58 - bob) * 0.63) / 0.86, -(x - 8) * 0.63 - (y - 58 - bob) * 0.78];
    const band = (d, r, col) => {
      const [ax, ay] = G(d, r), [bx, by] = G(d, -r);
      line(ax, ay, bx, by, col, 2);
    };
    part(() => {
      const [ax, ay] = G(0), [bx, by] = G(9);
      seg(ax, ay, bx, by, 1.3, 1.6, gloss(BRS));
      ell(G(4)[0], G(4)[1], 3, 3, gloss(BRS));
      ell(G(0)[0], G(0)[1], 1.6, 1.6, ramp("8a7458 c4ac84 fff0c8"));
    });
    part(() => {
      const [ax, ay] = G(9), [bx, by] = G(37);
      seg(ax, ay, bx, by, 3, 4.6, (v, x, y, px, py) => {
        const [d, o] = local(x, y);
        return tone(WD, v + (vn(d * 0.22, o * 1.7) - 0.5) * 0.45 + (Math.abs(o - 1.7) < 0.45 ? 0.2 : 0), px, py);
      });
    });
    for (const d of [12, 34]) {
      part(() => {
        band(d, 3.6 + d * 0.02, BRS[9]); band(d + 0.7, 3.7 + d * 0.02, BRS[7]); band(d + 1.4, 3.7 + d * 0.02, BRS[4]);
      }, WD[1]);
    }
    for (let d = 16; d <= 30; d += 4.5) {
      const [x, y] = G(d);
      ell(x + 0.4, y - 0.1, 1.25, 1.1, WD[0]);
      line(x - 0.4, y + 1.2, x + 1.2, y + 1, WD[10]);
    }
    part(() => {
      const q = [[37, 4.5], [40, 5], [43, 6], [46, 7.4], [48, 9], [50.5, 11.2], [53, 14]];
      const up = q.map(([d, r]) => G(d, r)), dn = q.map(([d, r]) => G(d, -r)).reverse();
      poly(up.concat(dn), (v, x, y, px, py) => {
        const [d, o] = local(x, y);
        const r = 4.5 + Math.pow(Math.max(0, d - 37) / 16, 1.7) * 9.5;
        const u = o / r;
        const shine = Math.max(0, 1 - Math.abs(u - 0.42) / 0.18) * 0.34 + Math.max(0, 1 - Math.abs(u + 0.5) / 0.09) * 0.16;
        return tone(BRS, 0.5 + u * 0.32 + shine - (Math.abs(d - 39.5) < 0.45 ? 0.24 : 0), px, py);
      });
    });
    part(() => {
      const [mx, my] = G(53);
      area(mx - 13, my - 13, mx + 13, my + 13, (x, y, px, py) => {
        const o = -(x - mx) * 0.63 - (y - my) * 0.78, d = (x - mx) * 0.78 - (y - my) * 0.63;
        const e = Math.pow(o / 14, 2) + Math.pow(d / 5, 2);
        if (e > 1) return 0;
        if (e > 0.72) return tone(BRS, 0.82 + o / 50, px, py);
        if (e > 0.56) return tone(BRS, 0.5 + o / 60, px, py);
        const depth = d > 0 ? 0.36 : 0.14;
        return tone(BRS, depth + e * 0.22 - o / 70, px, py);
      });
      glint(mx - 7, my - 9.4, WH, 3); glint(mx - 6, my - 10.2, BRS[11], 2);
    });
  }));
  const NOTES = [
    ramp("143c78 2c80d0 80d0ff e0f4ff"),
    ramp("70143c d02c70 ff90bc ffe0ec"),
    ramp("145028 2c9a50 88e880 e0ffd8")
  ];
  const notes = NOTES.map((C) => bake(() => {
    part(() => {
      ell(36, 41, 2.7, 2.1, C);
      rect(37.2, 33.6, 1.6, 7.4, C[7]);
      tube([[38.4, 34], [40.6, 35.6], [41, 38]], [1.1, 1, 0.5], C);
    });
    glint(34.6, 40, C[12], 2);
  }));
  const scene = (t) => {
    const bob = t % 12 < 6 ? 0 : 1;
    stamp(bodies[bob]);
    const G = (d, o = 0) => [8 + d * 0.67 - o * 0.63, 58 - d * 0.54 - o * 0.78 + bob];
    const [hx, hy] = G(21, -4);
    const sw = 3 * Math.sin(t * TAU / 24);
    part(() => {
      tube([[hx, hy], [hx + sw * 0.2 + 1.6, hy + 2.4], [hx + sw * 0.5 + 2, hy + 5]], [0.55, 0.55, 0.55], RD);
      const tx = hx + sw * 0.6 + 2, ty = hy + 6;
      poly([[tx - 2, ty + 2], [tx + 2, ty + 2], [tx + 5 + sw, ty + 9], [tx - 4 + sw, ty + 9]], (v, x, y, px, py) => {
        const k = (y - ty - 2) / 7;
        const hair = (((x - tx - sw * k) / (0.3 + k * 0.6)) % 2 + 2) % 2;
        return tone(RD, 0.64 - (hair < 0.7 ? 0.3 : 0) - (x - tx - sw * k) * 0.045 + (hair > 1.5 ? 0.12 : 0), px, py);
      });
      ell(tx, ty, 2.9, 2.9, weave(RD, 0.12));
      seg(tx - 2, ty + 2.2, tx + 2, ty + 2.2, 0.8, 0.8, gloss(BRS));
    });
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      const x = [44, 58, 30][i] - k * [6, 2, 12][i];
      const y = [13, 26, 22][i] - k * [6, 12, 10][i] + Math.sin(k * TAU * 2) * 1.5;
      place(notes[i], x, y + 5);
    }
  };
  return play(48, scene);
})();
return charumera_hi;
},
function(){
const cork_bark_hi = (() => {
  // はがしたコルク樹皮　12fps
  const S = 164, M = 2, Z = S / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  // 色と階調
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(s, n = 13) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function tone(r, v, px, py) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + B4[(py & 3) * 4 + (px & 3)] * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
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

  // 質感つきの材質
  const grain = (r, sx = 0.22, sy = 1.7, k = 0.34) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * sx, y * sy + vn(x * 0.3, y * 0.3) * 2.2) - 0.5) * k, px, py);
  const weave = (r, k = 0.09) => (v, x, y, px, py) =>
    tone(r, v + (((px + py) & 3) === 0 ? k : ((px - py) & 3) === 0 ? -k : 0), px, py);
  const rough = (r, k = 0.22, f = 0.7) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * f, y * f) - 0.5) * k + (h2(px, py) - 0.5) * k * 0.6, px, py);
  const gloss = (r, at = 0.78) => (v, x, y, px, py) => tone(r, v > at ? v + 0.18 : v * 0.96, px, py);

  // レイヤー
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const FRAME = newLayer(), pool = [], post = [];
  let cur = FRAME, depth = 0;
  const P = (v) => Math.floor((v + M) * Z);
  const D = (v) => Math.round(v * Z);
  function mat(m, v, x, y, px, py, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, x, y, px, py, a, b) : tone(m, v, px, py);
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, P(x0)), ya = Math.max(2, P(y0));
    const xb = Math.min(S - 3, P(x1) + 1), yb = Math.min(S - 3, P(y1) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = cur.d;
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - M;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px + 0.5) / Z - M, y, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let v = 0.1 - 0.4 * nx - 0.5 * ny + 0.66 * Math.sqrt(1 - q);
      if (q > 0.72 && nx + ny > 0.6) v += 0.13;
      return mat(m, v, x, y, px, py, nx, ny);
    });
  }
  function ring(cx, cy, rx, ry, th, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const ix = (x - cx) / (rx - th), iy = (y - cy) / (ry - th);
      if (e > 1 || ix * ix + iy * iy < 1) return 0;
      return mat(m, 0.55 - 0.3 * nx - 0.4 * ny, x, y, px, py, nx, ny);
    });
  }
  // 面取りつきの角丸四角
  function rr(x0, y0, w, h, r, m) {
    const cx = x0 + w / 2, cy = y0 + h / 2, b = Math.max(0.55, Math.min(1.3, r));
    r = Math.min(r, w / 2, h / 2);
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let v = 0.62 - (x - cx) / w * 0.3 - (y - cy) / h * 0.26;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        v -= ((x < cx ? -nx : nx) * 0.5 + (y < cy ? -ny : ny) * 0.7) * (1 + d / b) * 0.5;
      }
      return mat(m, v, x, y, px, py, (x - cx) / w * 2, (y - cy) / h * 2);
    });
  }
  const rect = (x, y, w, h, m) => rr(x, y, w, h, 0.25, m);
  // 縦向き円柱
  function cyl(x0, y0, w, h, m) {
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const u = (x - x0) / w * 2 - 1;
      let v = 0.95 - Math.abs(u + 0.4) / 1.4;
      if (Math.abs(u + 0.45) < 0.1) v += 0.22;
      return mat(m, v, x, y, px, py, u, (y - y0) / h);
    });
  }
  // 多角形（左上が明るい）
  function poly(p, m) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
    const w = bx - ax || 1, h = by - ay || 1;
    let row = 1e9;
    const cuts = [];
    area(ax, ay, bx, by, (x, y, px, py) => {
      if (y !== row) {
        row = y; cuts.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y)) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let inside = false;
      for (let i = 0; i < cuts.length; i++) if (x < cuts[i]) inside = !inside;
      if (!inside) return 0;
      return mat(m, 0.82 - (x - ax) / w * 0.32 - (y - ay) / h * 0.34, x, y, px, py, (x - ax) / w, (y - ay) / h);
    });
  }
  // 太さの変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t, q = ex * ex + ey * ey;
      if (q > r * r) return 0;
      const v = 0.45 - (ex * 0.45 + ey * 0.65) / (r + 0.15) * 0.62 + Math.sqrt(1 - q / (r * r)) * 0.2;
      return mat(m, v, x, y, px, py, t, (ex * -dy + ey * dx) / (Math.sqrt(L2) * r));
    });
  }
  // 画素幅の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    const d = cur.d;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        const u = x + k, v = y + j;
        if (u > 1 && v > 1 && u < S - 2 && v < S - 2) { d[v * S + u] = c; grow(u, v, u, v); }
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 曲線に沿う太い帯
  function tube(p, rad, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], rad[i - 1], rad[i], m);
  }
  function tint(fn) {
    const d = cur.d;
    for (let py = cur.y0; py <= cur.y1; py++) for (let px = cur.x0; px <= cur.x1; px++) {
      const i = py * S + px;
      if (!d[i]) continue;
      const c = fn((px + 0.5) / Z - M, (py + 0.5) / Z - M, d[i], px, py);
      if (c) d[i] = c;
    }
  }
  const INK = hex("#1c0f24");
  const ink = (c) => mix(c, INK, 0.74);
  // レイヤーを重ね、下の絵との境目に輪郭を付ける
  function stamp(L, dx = 0, dy = 0, edge) {
    if (L.x1 < 0) return;
    const d = cur.d, s = L.d;
    const xa = Math.max(2, L.x0 + dx - 1), xb = Math.min(S - 3, L.x1 + dx + 1);
    const ya = Math.max(2, L.y0 + dy - 1), yb = Math.min(S - 3, L.y1 + dy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : s[y * S + x]);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, sx = x - dx, sy = y - dy, c = get(sx, sy);
      if (c) { d[i] = c; continue; }
      if (!d[i]) continue;
      const n = get(sx - 1, sy) || get(sx + 1, sy) || get(sx, sy - 1) || get(sx, sy + 1);
      if (n) d[i] = edge || ink(n);
    }
  }
  function bake(fn) {
    const L = newLayer(), prev = cur;
    cur = L; fn(); cur = prev;
    return L;
  }
  function part(fn, edge) {
    const L = pool[depth] || (pool[depth] = newLayer()), prev = cur;
    wipe(L);
    depth++; cur = L; fn(); cur = prev; depth--;
    stamp(L, 0, 0, edge);
  }
  // 輪郭を付けない光と粒
  function glint(x, y, c, sz = 2) { post.push([P(x), P(y), c, sz]); }
  function spark(x, y, r, c) {
    if (r <= 0) return;
    const px = P(x), py = P(y), n = Math.round(r * Z) + 1, W = hex("#ffffff");
    for (let k = 1; k <= n; k++) {
      const q = k <= n / 2 ? W : c;
      post.push([px - k, py, q, 1], [px + k, py, q, 1], [px, py - k, q, 1], [px, py + k, q, 1]);
    }
    post.push([px - 1, py - 1, c, 1], [px + 1, py - 1, c, 1], [px - 1, py + 1, c, 1], [px + 1, py + 1, c, 1], [px, py, W, 1]);
  }
  function finish() {
    const d = FRAME.d;
    data.fill(0);
    const xa = Math.max(1, FRAME.x0 - 1), xb = Math.min(S - 2, FRAME.x1 + 1);
    const ya = Math.max(1, FRAME.y0 - 1), yb = Math.min(S - 2, FRAME.y1 + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (d[i]) { data[i] = d[i]; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = ink(n);
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function play(N, scene) {
    return function(frame = 0) {
      wipe(FRAME);
      post.length = 0;
      cur = FRAME; depth = 0;
      scene(((Math.floor(frame) % N) + N) % N);
      finish();
      return canvas;
    };
  }
  const WH = hex("#ffffff"), K = hex("#251728");
  // (36,36) を原点にして描いた部品を (x,y) に置く
  const place = (L, x, y) => stamp(L, Math.round((x - 36) * Z), Math.round((y - 36) * Z));

  const BARK = ramp("1c1018 32222a 4e3836 6c5248 8c7260 ac967c ccb89c e8d8bc");
  const INN = ramp("6c3c24 9c6434 c08a4c dcae6c f0cc8c fce6b4 fff6d8");
  // 縦に裂けたコルクの外皮
  const skin = (v, x, y, px, py) => {
    const wx = x + (vn(x * 0.3, y * 0.22) - 0.5) * 5;
    const lump = vn(wx * 0.55, y * 0.3) - 0.5;
    const crack = Math.abs(vn(wx * 0.42 + 7, y * 0.13) - 0.5);
    const pit = vn(x * 1.5, y * 1.1);
    let l = v + lump * 0.55 + (h2(px >> 1, py >> 1) - 0.5) * 0.16;
    if (crack < 0.035) l -= 0.42;
    else if (crack < 0.075 && vn(wx * 0.42 + 6.6, y * 0.13) < 0.5) l += 0.2;
    if (pit > 0.74) l -= 0.22;
    return tone(BARK, l, px, py);
  };
  const cork = (r, k = 0) => (v, x, y, px, py) => {
    const pore = vn(x * 1.4, y * 1.9);
    return tone(r, v + k + (vn(x * 0.5, y * 0.5) - 0.5) * 0.24 - (pore > 0.7 ? 0.24 : pore < 0.24 ? -0.1 : 0), px, py);
  };
  const roll = bake(() => {
    part(() => {
      poly([[14, 17], [19, 14], [26, 16], [34, 13], [42, 15], [50, 12], [55, 16], [59, 24], [60, 34], [57, 43], [51, 47], [44, 45], [36, 49], [28, 47], [20, 51], [14, 50]],
        (v, x, y, px, py) => {
          const k = (y - 13) / 38;
          return skin(0.78 - k * 0.74 - Math.max(0, x - 48) / 34 + (k < 0.16 ? 0.14 : 0), x, y, px, py);
        });
      for (const [x0, y0, n] of [[25, 20, 14], [36, 25, 18], [28, 33, 12], [45, 19, 16], [33, 39, 8], [50, 27, 12]]) {
        let prev = [x0, y0];
        for (let k = 3; k <= n; k += 3) {
          const p = [x0 + k / 3 + (h2(k, x0) - 0.5) * 2, Math.min(44, y0 + k)];
          line(prev[0] - 0.7, prev[1], p[0] - 0.7, p[1], BARK[9]);
          line(prev[0], prev[1], p[0], p[1], BARK[0], 2);
          prev = p;
        }
      }
    });
    part(() => {
      ell(14, 33.5, 10, 18, (v, x, y, px, py) => skin(v * 0.9 + 0.06, x, y, px, py));
    });
    part(() => {
      ell(14.5, 33.5, 8, 15.6, (v, x, y, px, py) => {
        const r = Math.hypot((x - 17) / 8, (y - 34) / 15.6);
        return cork(INN, Math.sin(r * 22 + vn(x, y * 0.4) * 2) > 0.7 ? -0.16 : 0)(0.62 - (x - 14.5) / 34 - (y - 33.5) / 70, x, y, px, py);
      });
    }, BARK[2]);
    part(() => {
      ell(16, 33.5, 4.8, 11, cork(INN, -0.2));
      ell(17.5, 34.5, 3.2, 9, (v, x, y, px, py) => tone(ramp("26120c 4a2614 6c3c24 9c6434"), 0.3 + (x - 16) / 8 + (y - 34) / 40 + (vn(x * 2, y * 0.4) - 0.5) * 0.4, px, py));
    }, INN[2]);
    for (const [x, y, r] of [[29, 17, 2.2], [53, 40.5, 2], [40.5, 44.5, 1.8], [33, 15.5, 1.3]]) {
      for (let i = 0; i < 12; i++) {
        const ax = x + (h2(i, x * 3) - 0.5) * r * 2.2, ay = y + (h2(i, y * 5) - 0.5) * r * 1.4;
        glint(ax, ay, hex(i % 3 === 0 ? "#b8d468" : i % 3 === 1 ? "#8cac48" : "#5c8038"), i % 4 ? 2 : 3);
      }
    }
  });
  const scene = (t) => {
    const peel = (1 - Math.cos(t * TAU / 48)) / 2;
    stamp(roll);
    const lx = 50 + peel * 8, ly = 6 - peel * 2;
    part(() => {
      poly([[38, 16], [44, 9 - peel * 3], [lx, ly], [lx + 5, ly + 3], [lx + 3, ly + 9], [51, 17], [46, 22]],
        cork(ramp("9c6434 c08a4c dcae6c f0cc8c fce6b4 fff6d8"), 0.02));
      path([[43, 16], [47, 11], [lx + 1, ly + 3]], INN[2], 2);
      path([[43.6, 17], [47.8, 12], [lx + 1.6, ly + 4]], INN[11]);
      path([[41, 14.6], [45, 9.6 - peel * 2], [lx - 1, ly + 1.6]], INN[5]);
    });
    part(() => {
      tube([[38, 15.4], [44, 8.4 - peel * 3], [lx, ly - 0.6], [lx + 5, ly + 2.4], [lx + 3.6, ly + 8.4]], [1, 1.3, 1.5, 1.5, 0.9], (v, x, y, px, py) => skin(v + 0.14, x, y, px, py));
    });
    for (let i = 0; i < 16; i++) {
      const k = ((t * 2 + i * 6) % 48) / 48;
      const x = 24 + (i * 13) % 32 + Math.sin(i + k * 5);
      const y = 50 + k * 11;
      glint(x, y, INN[5 + (i % 3) * 3], i % 3 ? 2 : 3);
      if (i % 3 === 0) { glint(x + 1.3, y - 0.8, INN[4], 1); glint(x - 0.8, y + 1.2, INN[2], 1); }
    }
    part(() => {
      poly([[25, 63], [30, 60], [33, 61], [37, 63]], cork(INN, -0.04));
      poly([[44, 63], [47, 61], [52, 63]], cork(INN, -0.04));
      for (const [x, y] of [[29, 61.2], [31, 62], [33.4, 62], [47, 62], [27.6, 62.2]]) glint(x, y, INN[10]);
    });
  };
  return play(48, scene);
})();
return cork_bark_hi;
},
function(){
const war_chariot_hi = (() => {
  // 古代の二頭立て戦車　12fps
  const S = 164, M = 2, Z = S / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  // 色と階調
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(s, n = 13) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function tone(r, v, px, py) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + B4[(py & 3) * 4 + (px & 3)] * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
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

  // 質感つきの材質
  const grain = (r, sx = 0.22, sy = 1.7, k = 0.34) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * sx, y * sy + vn(x * 0.3, y * 0.3) * 2.2) - 0.5) * k, px, py);
  const weave = (r, k = 0.09) => (v, x, y, px, py) =>
    tone(r, v + (((px + py) & 3) === 0 ? k : ((px - py) & 3) === 0 ? -k : 0), px, py);
  const rough = (r, k = 0.22, f = 0.7) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * f, y * f) - 0.5) * k + (h2(px, py) - 0.5) * k * 0.6, px, py);
  const gloss = (r, at = 0.78) => (v, x, y, px, py) => tone(r, v > at ? v + 0.18 : v * 0.96, px, py);

  // レイヤー
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const FRAME = newLayer(), pool = [], post = [];
  let cur = FRAME, depth = 0;
  const P = (v) => Math.floor((v + M) * Z);
  const D = (v) => Math.round(v * Z);
  function mat(m, v, x, y, px, py, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, x, y, px, py, a, b) : tone(m, v, px, py);
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, P(x0)), ya = Math.max(2, P(y0));
    const xb = Math.min(S - 3, P(x1) + 1), yb = Math.min(S - 3, P(y1) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = cur.d;
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - M;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px + 0.5) / Z - M, y, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let v = 0.1 - 0.4 * nx - 0.5 * ny + 0.66 * Math.sqrt(1 - q);
      if (q > 0.72 && nx + ny > 0.6) v += 0.13;
      return mat(m, v, x, y, px, py, nx, ny);
    });
  }
  function ring(cx, cy, rx, ry, th, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const ix = (x - cx) / (rx - th), iy = (y - cy) / (ry - th);
      if (e > 1 || ix * ix + iy * iy < 1) return 0;
      return mat(m, 0.55 - 0.3 * nx - 0.4 * ny, x, y, px, py, nx, ny);
    });
  }
  // 面取りつきの角丸四角
  function rr(x0, y0, w, h, r, m) {
    const cx = x0 + w / 2, cy = y0 + h / 2, b = Math.max(0.55, Math.min(1.3, r));
    r = Math.min(r, w / 2, h / 2);
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let v = 0.62 - (x - cx) / w * 0.3 - (y - cy) / h * 0.26;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        v -= ((x < cx ? -nx : nx) * 0.5 + (y < cy ? -ny : ny) * 0.7) * (1 + d / b) * 0.5;
      }
      return mat(m, v, x, y, px, py, (x - cx) / w * 2, (y - cy) / h * 2);
    });
  }
  const rect = (x, y, w, h, m) => rr(x, y, w, h, 0.25, m);
  // 縦向き円柱
  function cyl(x0, y0, w, h, m) {
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const u = (x - x0) / w * 2 - 1;
      let v = 0.95 - Math.abs(u + 0.4) / 1.4;
      if (Math.abs(u + 0.45) < 0.1) v += 0.22;
      return mat(m, v, x, y, px, py, u, (y - y0) / h);
    });
  }
  // 多角形（左上が明るい）
  function poly(p, m) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
    const w = bx - ax || 1, h = by - ay || 1;
    let row = 1e9;
    const cuts = [];
    area(ax, ay, bx, by, (x, y, px, py) => {
      if (y !== row) {
        row = y; cuts.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y)) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let inside = false;
      for (let i = 0; i < cuts.length; i++) if (x < cuts[i]) inside = !inside;
      if (!inside) return 0;
      return mat(m, 0.82 - (x - ax) / w * 0.32 - (y - ay) / h * 0.34, x, y, px, py, (x - ax) / w, (y - ay) / h);
    });
  }
  // 太さの変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t, q = ex * ex + ey * ey;
      if (q > r * r) return 0;
      const v = 0.45 - (ex * 0.45 + ey * 0.65) / (r + 0.15) * 0.62 + Math.sqrt(1 - q / (r * r)) * 0.2;
      return mat(m, v, x, y, px, py, t, (ex * -dy + ey * dx) / (Math.sqrt(L2) * r));
    });
  }
  // 画素幅の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    const d = cur.d;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        const u = x + k, v = y + j;
        if (u > 1 && v > 1 && u < S - 2 && v < S - 2) { d[v * S + u] = c; grow(u, v, u, v); }
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 曲線に沿う太い帯
  function tube(p, rad, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], rad[i - 1], rad[i], m);
  }
  function tint(fn) {
    const d = cur.d;
    for (let py = cur.y0; py <= cur.y1; py++) for (let px = cur.x0; px <= cur.x1; px++) {
      const i = py * S + px;
      if (!d[i]) continue;
      const c = fn((px + 0.5) / Z - M, (py + 0.5) / Z - M, d[i], px, py);
      if (c) d[i] = c;
    }
  }
  const INK = hex("#1c0f24");
  const ink = (c) => mix(c, INK, 0.74);
  // レイヤーを重ね、下の絵との境目に輪郭を付ける
  function stamp(L, dx = 0, dy = 0, edge) {
    if (L.x1 < 0) return;
    const d = cur.d, s = L.d;
    const xa = Math.max(2, L.x0 + dx - 1), xb = Math.min(S - 3, L.x1 + dx + 1);
    const ya = Math.max(2, L.y0 + dy - 1), yb = Math.min(S - 3, L.y1 + dy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : s[y * S + x]);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, sx = x - dx, sy = y - dy, c = get(sx, sy);
      if (c) { d[i] = c; continue; }
      if (!d[i]) continue;
      const n = get(sx - 1, sy) || get(sx + 1, sy) || get(sx, sy - 1) || get(sx, sy + 1);
      if (n) d[i] = edge || ink(n);
    }
  }
  function bake(fn) {
    const L = newLayer(), prev = cur;
    cur = L; fn(); cur = prev;
    return L;
  }
  function part(fn, edge) {
    const L = pool[depth] || (pool[depth] = newLayer()), prev = cur;
    wipe(L);
    depth++; cur = L; fn(); cur = prev; depth--;
    stamp(L, 0, 0, edge);
  }
  // 輪郭を付けない光と粒
  function glint(x, y, c, sz = 2) { post.push([P(x), P(y), c, sz]); }
  function spark(x, y, r, c) {
    if (r <= 0) return;
    const px = P(x), py = P(y), n = Math.round(r * Z) + 1, W = hex("#ffffff");
    for (let k = 1; k <= n; k++) {
      const q = k <= n / 2 ? W : c;
      post.push([px - k, py, q, 1], [px + k, py, q, 1], [px, py - k, q, 1], [px, py + k, q, 1]);
    }
    post.push([px - 1, py - 1, c, 1], [px + 1, py - 1, c, 1], [px - 1, py + 1, c, 1], [px + 1, py + 1, c, 1], [px, py, W, 1]);
  }
  function finish() {
    const d = FRAME.d;
    data.fill(0);
    const xa = Math.max(1, FRAME.x0 - 1), xb = Math.min(S - 2, FRAME.x1 + 1);
    const ya = Math.max(1, FRAME.y0 - 1), yb = Math.min(S - 2, FRAME.y1 + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (d[i]) { data[i] = d[i]; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = ink(n);
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function play(N, scene) {
    return function(frame = 0) {
      wipe(FRAME);
      post.length = 0;
      cur = FRAME; depth = 0;
      scene(((Math.floor(frame) % N) + N) % N);
      finish();
      return canvas;
    };
  }
  const WH = hex("#ffffff"), K = hex("#251728");
  // (36,36) を原点にして描いた部品を (x,y) に置く
  const place = (L, x, y) => stamp(L, Math.round((x - 36) * Z), Math.round((y - 36) * Z));

  const BAY = ramp("24080a 3c1810 662c18 944620 bc6830 e09450 ffc080");
  const CRM = ramp("5a4038 8a6c5c c0a488 e8d4b4 fff0d4 fffcf0");
  const GLD = ramp("4a2408 7a4410 b8761a eaac2c ffd85a fff5b0");
  const RD = ramp("3c0418 6e0f2a a31a30 d8303a f45a44 ff9474");
  const HOOF = ramp("140c14 2c1c24 5a4450");
  const DUST = ramp("8a6c48 b89868 dcc090 f4e0b4 fff4d8");
  const M1 = ramp("08040a 180c10 2c1418 4a2420 7a463a");
  const M2c = ramp("44281a 6c4428 a87840 e4b868 ffe4a0");
  const hair = (r) => (v, x, y, px, py) => tone(r, v + (vn((x - y) * 1.8, (x + y) * 0.35) - 0.5) * 0.55, px, py);
  function horse(ox, oy, coat, mane, ph, w) {
    const fur = (v, x, y, px, py) => tone(coat, v + (vn(x * 0.9, y * 2.2) - 0.5) * 0.14, px, py);
    const far = (v, x, y, px, py) => tone(coat, v * 0.55, px, py);
    const mn = hair(mane);
    const leg = (hx, hy, p, front, col) => {
      const sw = Math.sin(w + p);
      const lift = Math.max(0, Math.cos(w + p));
      const kx = hx + sw * 4 + (front ? 1 : -1), ky = hy + 7 - lift * 2;
      const fx = kx + sw * 2.5 - (front ? lift * 3 : lift * 1), fy = ky + 7 - lift * 3;
      seg(hx, hy, kx, ky, 2.6, 1.4, col);
      seg(kx, ky, fx, fy, 1.35, 1.1, col);
      ell(kx, ky, 1.5, 1.5, col);
      poly([[fx - 0.6, fy - 0.4], [fx + 1.8, fy - 0.4], [fx + 3, fy + 2], [fx - 1.4, fy + 2]], HOOF);
    };
    part(() => { leg(ox + 2, oy + 3, ph + 1.3, false, far); leg(ox + 16, oy + 3, ph + 4.2, true, far); });
    part(() => {
      const j = Math.sin(w + ph) * 2;
      seg(ox, oy - 2, ox - 6, oy + j, 2, 3.1, mn);
      seg(ox - 6, oy + j, ox - 9, oy + 7 + j, 3.1, 0.8, mn);
      seg(ox - 5, oy + j + 1, ox - 6, oy + 6 + j, 1.6, 0.4, mn);
    });
    part(() => {
      ell(ox + 9, oy, 11, 7, fur);
      seg(ox + 15, oy - 2, ox + 20, oy - 13, 5, 3.2, fur);
      path([[ox + 14, oy - 3], [ox + 16, oy + 1], [ox + 15.6, oy + 4]], coat[3]);
      path([[ox + 4, oy - 4], [ox + 6, oy], [ox + 5, oy + 4]], coat[4]);
    });
    part(() => { leg(ox + 4, oy + 3, ph + 0.4, false, fur); leg(ox + 17, oy + 3, ph + 3.3, true, fur); });
    part(() => {
      poly([[ox + 18, oy - 17], [ox + 18.8, oy - 23.2], [ox + 22.4, oy - 18]], fur);
      line(ox + 19.4, oy - 21, ox + 20.6, oy - 18.6, coat[2]);
      ell(ox + 21, oy - 15, 4.5, 4.5, fur);
      seg(ox + 22, oy - 14, ox + 27, oy - 9, 3.6, 2.2, fur);
      ell(ox + 23, oy - 15.2, 1.1, 1.15, K); glint(ox + 22.4, oy - 16, WH, 1);
      ell(ox + 27.4, oy - 8.8, 0.65, 0.65, K);
      line(ox + 25.4, oy - 7.4, ox + 27.6, oy - 7.6, coat[1]);
      path([[ox + 23, oy - 11.6], [ox + 26.4, oy - 13.6]], GLD[8], 2);
      path([[ox + 20, oy - 19], [ox + 21.4, oy - 15], [ox + 23, oy - 11.6], [ox + 22, oy - 10.4]], GLD[7], 2);
      ell(ox + 23.2, oy - 11.8, 0.9, 0.9, GLD);
    });
    part(() => {
      for (let i = 0; i < 5; i++) {
        const x = ox + 19 - i * 1.9, y = oy - 18 + i * 3;
        const j = Math.sin(w + i + ph) * 1.5;
        seg(x, y, x - 3.4, y - 1 + j, 1.5, 0.4, mn);
      }
    });
    path([[ox + 17, oy - 3], [ox + 20, oy - 12]], RD[8], 2); path([[ox + 16, oy - 3], [ox + 19, oy - 12]], RD[4], 2);
  }
  const car = bake(() => {
    part(() => {
      poly([[4, 27], [8, 26], [12, 31], [17, 29], [21, 24], [24, 27], [23, 46], [6, 46], [3, 36]], (v, x, y, px, py) => {
        return tone(RD, 0.82 - (x - 4) / 30 - (y - 26) / 62 + (vn(x * 0.3, y * 2.5) - 0.5) * 0.12, px, py);
      });
      path([[4.4, 27.4], [8, 26.4], [12, 31.2], [17, 29.4], [21, 24.4], [23.6, 27.2]], GLD[9], 2);
      path([[4.4, 28.6], [8, 27.6], [12, 32.4], [17, 30.6], [21, 25.6]], GLD[5], 2);
      rect(21.8, 26.6, 2, 18.6, GLD);
      rect(5.6, 42.8, 18.4, 3.4, GLD);
      for (let x = 7.4; x < 22; x += 2.8) glint(x, 44, GLD[2], 2);
      path([[6, 33], [9, 36], [8, 40], [11, 41]], GLD[7]);
      path([[20, 32], [19, 37], [21, 40]], GLD[7]);
      ell(15, 36, 3.8, 3.8, GLD);
      ell(15, 36, 2.2, 2.2, RD);
      for (let k = 0; k < 8; k++) glint(14.8 + Math.cos(k * TAU / 8) * 3, 35.8 + Math.sin(k * TAU / 8) * 3, GLD[11], 1);
    });
  });
  const scene = (t) => {
    const w = t * TAU / 12;
    const bob = Math.round(Math.sin(w));
    horse(31, 29 - bob, BAY, M1, 2, w);
    horse(32, 44 + bob, CRM, M2c, 0, w);
    part(() => { seg(22, 46, 46, 42 + bob, 1.3, 1.3, gloss(GLD)); });
    stamp(car);
    const cx = 15, cy = 49, rot = t * TAU / 48;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = rot + k * TAU / 8, ux = Math.cos(a), uy = Math.sin(a);
        seg(cx, cy, cx + ux * 10, cy + uy * 10, 1.05, 0.85, GLD);
        ell(cx + ux * 6.2, cy + uy * 6.2, 1.2, 1.2, GLD);
      }
      area(cx - 13, cy - 13, cx + 13, cy + 13, (x, y, px, py) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 12.4 || d < 9) return 0;
        const lit = -((x - cx) + (y - cy)) / (d * 1.41);
        if (d > 11) return tone(ramp("240e08 4a2414 7a4424"), 0.4 + lit * 0.4 + (vn(x * 2, y * 2) - 0.5) * 0.3, px, py);
        return tone(GLD, 0.58 + lit * 0.3 + (Math.abs(d - 10) < 0.3 ? 0.2 : d < 9.5 ? -0.24 : 0), px, py);
      });
      for (let k = 0; k < 8; k++) {
        const a = rot + (k + 0.5) * TAU / 8;
        glint(cx + Math.cos(a) * 10 - 0.4, cy + Math.sin(a) * 10 - 0.4, GLD[11], 2);
      }
      ell(cx, cy, 3.6, 3.6, gloss(GLD));
      ell(cx, cy, 1.4, 1.4, RD);
    });
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24;
      const x = 8 - k * 3, y = 59 - k * 6, r = 2 + Math.sin(k * Math.PI) * 2;
      part(() => {
        const puff = rough(DUST, 0.24, 1.3);
        ell(x, y, r, r * 0.8, puff);
        ell(x + r * 0.7, y + r * 0.2, r * 0.6, r * 0.55, puff);
      }, DUST[1]);
    }
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 8 / 3) % 24;
      glint(56 - k * 2, 61 - (i % 3), DUST[6 + (i % 3) * 2], i % 3 ? 1 : 2);
    }
  };
  return play(48, scene);
})();
return war_chariot_hi;
},
function(){
const ziggurat_hi = (() => {
  // 階段状の聖塔ジッグラト　12fps
  const S = 164, M = 2, Z = S / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  // 色と階調
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(s, n = 13) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function tone(r, v, px, py) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + B4[(py & 3) * 4 + (px & 3)] * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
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

  // 質感つきの材質
  const grain = (r, sx = 0.22, sy = 1.7, k = 0.34) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * sx, y * sy + vn(x * 0.3, y * 0.3) * 2.2) - 0.5) * k, px, py);
  const weave = (r, k = 0.09) => (v, x, y, px, py) =>
    tone(r, v + (((px + py) & 3) === 0 ? k : ((px - py) & 3) === 0 ? -k : 0), px, py);
  const rough = (r, k = 0.22, f = 0.7) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * f, y * f) - 0.5) * k + (h2(px, py) - 0.5) * k * 0.6, px, py);
  const gloss = (r, at = 0.78) => (v, x, y, px, py) => tone(r, v > at ? v + 0.18 : v * 0.96, px, py);

  // レイヤー
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const FRAME = newLayer(), pool = [], post = [];
  let cur = FRAME, depth = 0;
  const P = (v) => Math.floor((v + M) * Z);
  const D = (v) => Math.round(v * Z);
  function mat(m, v, x, y, px, py, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, x, y, px, py, a, b) : tone(m, v, px, py);
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, P(x0)), ya = Math.max(2, P(y0));
    const xb = Math.min(S - 3, P(x1) + 1), yb = Math.min(S - 3, P(y1) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = cur.d;
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - M;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px + 0.5) / Z - M, y, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let v = 0.1 - 0.4 * nx - 0.5 * ny + 0.66 * Math.sqrt(1 - q);
      if (q > 0.72 && nx + ny > 0.6) v += 0.13;
      return mat(m, v, x, y, px, py, nx, ny);
    });
  }
  function ring(cx, cy, rx, ry, th, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const ix = (x - cx) / (rx - th), iy = (y - cy) / (ry - th);
      if (e > 1 || ix * ix + iy * iy < 1) return 0;
      return mat(m, 0.55 - 0.3 * nx - 0.4 * ny, x, y, px, py, nx, ny);
    });
  }
  // 面取りつきの角丸四角
  function rr(x0, y0, w, h, r, m) {
    const cx = x0 + w / 2, cy = y0 + h / 2, b = Math.max(0.55, Math.min(1.3, r));
    r = Math.min(r, w / 2, h / 2);
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let v = 0.62 - (x - cx) / w * 0.3 - (y - cy) / h * 0.26;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        v -= ((x < cx ? -nx : nx) * 0.5 + (y < cy ? -ny : ny) * 0.7) * (1 + d / b) * 0.5;
      }
      return mat(m, v, x, y, px, py, (x - cx) / w * 2, (y - cy) / h * 2);
    });
  }
  const rect = (x, y, w, h, m) => rr(x, y, w, h, 0.25, m);
  // 縦向き円柱
  function cyl(x0, y0, w, h, m) {
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const u = (x - x0) / w * 2 - 1;
      let v = 0.95 - Math.abs(u + 0.4) / 1.4;
      if (Math.abs(u + 0.45) < 0.1) v += 0.22;
      return mat(m, v, x, y, px, py, u, (y - y0) / h);
    });
  }
  // 多角形（左上が明るい）
  function poly(p, m) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
    const w = bx - ax || 1, h = by - ay || 1;
    let row = 1e9;
    const cuts = [];
    area(ax, ay, bx, by, (x, y, px, py) => {
      if (y !== row) {
        row = y; cuts.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y)) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let inside = false;
      for (let i = 0; i < cuts.length; i++) if (x < cuts[i]) inside = !inside;
      if (!inside) return 0;
      return mat(m, 0.82 - (x - ax) / w * 0.32 - (y - ay) / h * 0.34, x, y, px, py, (x - ax) / w, (y - ay) / h);
    });
  }
  // 太さの変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t, q = ex * ex + ey * ey;
      if (q > r * r) return 0;
      const v = 0.45 - (ex * 0.45 + ey * 0.65) / (r + 0.15) * 0.62 + Math.sqrt(1 - q / (r * r)) * 0.2;
      return mat(m, v, x, y, px, py, t, (ex * -dy + ey * dx) / (Math.sqrt(L2) * r));
    });
  }
  // 画素幅の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    const d = cur.d;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        const u = x + k, v = y + j;
        if (u > 1 && v > 1 && u < S - 2 && v < S - 2) { d[v * S + u] = c; grow(u, v, u, v); }
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 曲線に沿う太い帯
  function tube(p, rad, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], rad[i - 1], rad[i], m);
  }
  function tint(fn) {
    const d = cur.d;
    for (let py = cur.y0; py <= cur.y1; py++) for (let px = cur.x0; px <= cur.x1; px++) {
      const i = py * S + px;
      if (!d[i]) continue;
      const c = fn((px + 0.5) / Z - M, (py + 0.5) / Z - M, d[i], px, py);
      if (c) d[i] = c;
    }
  }
  const INK = hex("#1c0f24");
  const ink = (c) => mix(c, INK, 0.74);
  // レイヤーを重ね、下の絵との境目に輪郭を付ける
  function stamp(L, dx = 0, dy = 0, edge) {
    if (L.x1 < 0) return;
    const d = cur.d, s = L.d;
    const xa = Math.max(2, L.x0 + dx - 1), xb = Math.min(S - 3, L.x1 + dx + 1);
    const ya = Math.max(2, L.y0 + dy - 1), yb = Math.min(S - 3, L.y1 + dy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : s[y * S + x]);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, sx = x - dx, sy = y - dy, c = get(sx, sy);
      if (c) { d[i] = c; continue; }
      if (!d[i]) continue;
      const n = get(sx - 1, sy) || get(sx + 1, sy) || get(sx, sy - 1) || get(sx, sy + 1);
      if (n) d[i] = edge || ink(n);
    }
  }
  function bake(fn) {
    const L = newLayer(), prev = cur;
    cur = L; fn(); cur = prev;
    return L;
  }
  function part(fn, edge) {
    const L = pool[depth] || (pool[depth] = newLayer()), prev = cur;
    wipe(L);
    depth++; cur = L; fn(); cur = prev; depth--;
    stamp(L, 0, 0, edge);
  }
  // 輪郭を付けない光と粒
  function glint(x, y, c, sz = 2) { post.push([P(x), P(y), c, sz]); }
  function spark(x, y, r, c) {
    if (r <= 0) return;
    const px = P(x), py = P(y), n = Math.round(r * Z) + 1, W = hex("#ffffff");
    for (let k = 1; k <= n; k++) {
      const q = k <= n / 2 ? W : c;
      post.push([px - k, py, q, 1], [px + k, py, q, 1], [px, py - k, q, 1], [px, py + k, q, 1]);
    }
    post.push([px - 1, py - 1, c, 1], [px + 1, py - 1, c, 1], [px - 1, py + 1, c, 1], [px + 1, py + 1, c, 1], [px, py, W, 1]);
  }
  function finish() {
    const d = FRAME.d;
    data.fill(0);
    const xa = Math.max(1, FRAME.x0 - 1), xb = Math.min(S - 2, FRAME.x1 + 1);
    const ya = Math.max(1, FRAME.y0 - 1), yb = Math.min(S - 2, FRAME.y1 + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (d[i]) { data[i] = d[i]; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = ink(n);
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function play(N, scene) {
    return function(frame = 0) {
      wipe(FRAME);
      post.length = 0;
      cur = FRAME; depth = 0;
      scene(((Math.floor(frame) % N) + N) % N);
      finish();
      return canvas;
    };
  }
  const WH = hex("#ffffff"), K = hex("#251728");
  // (36,36) を原点にして描いた部品を (x,y) に置く
  const place = (L, x, y) => stamp(L, Math.round((x - 36) * Z), Math.round((y - 36) * Z));

  const BR = ramp("3a1c14 5a3020 844828 ac6834 d08c48 e8b068 f8d494 fff0c4");
  const BLU = ramp("0a1440 14286c 2048a8 3070dc 58a4f8 a8dcff");
  const FIRE = ramp("8a1810 c8301c ff7a18 ffc028 fff0a0 fffce0");
  const GLD = ramp("6a3c0c 8a5412 eaac2c ffd85a fff5b0");
  const base = bake(() => {
    const tier = (x0, x1, top, bot) => part(() => {
      area(x0, top, x1 + 1, bot + 1, (x, y, px, py) => {
        const inset = (bot + 1 - y) * 0.18;
        if (x < x0 + inset || x > x1 + 1 - inset) return 0;
        const shade = x > x1 - 9;
        const dy = y - top;
        if (dy < 3) {
          const tile = (((x - x0) % 4.2) + 4.2) % 4.2 < 0.45;
          return tone(BR, (shade ? 0.56 : 0.78) + (dy < 0.6 ? 0.2 : 0) - (tile ? 0.24 : 0) + (vn(x * 1.3, y * 1.3) - 0.5) * 0.18, px, py);
        }
        if (dy < 4.1) return BR[1];
        const row = Math.floor((dy - 4.1) / 2.3);
        const jy = (dy - 4.1) - row * 2.3;
        const bx = x + (row % 2) * 2.6;
        const col = Math.floor(bx / 5.2);
        const jx = bx - col * 5.2;
        let l = (shade ? 0.34 : 0.6) + (h2(col, row + top) - 0.5) * 0.26 + (vn(x * 1.7, y * 1.7) - 0.5) * 0.2 - dy / 90;
        if (jy < 0.5 || jx < 0.45) l -= 0.3;
        else if (jy < 0.95) l += 0.13;
        return tone(BR, l, px, py);
      });
      for (let x = x0 + 5; x < x1 - 4; x += 7) {
        if (x > 26 && x < 42) continue;
        rect(x, top + 5.6, 2.2, bot - top - 4.6, BR[2]);
        line(x, top + 5.8, x, bot, BR[1]);
        line(x + 2.4, top + 5.8, x + 2.4, bot, BR[9]);
      }
    });
    tier(5, 62, 45, 61);
    tier(11, 56, 34, 45);
    tier(18, 49, 24, 34);
    part(() => {
      area(24, 24, 45, 63, (x, y, px, py) => {
        const hw = 4 + (y - 24) * 0.14;
        const u = x - 34.4;
        if (Math.abs(u) > hw + 0.6) return 0;
        const k = ((y - 24) % 1.9 + 1.9) % 1.9;
        if (Math.abs(u) > hw - 1.5) {
          return tone(BR, (u < 0 ? 0.74 : 0.4) + (Math.abs(u) > hw - 0.3 ? -0.2 : 0) + (vn(x * 1.5, y * 1.5) - 0.5) * 0.16, px, py);
        }
        return tone(BR, (k < 0.65 ? 0.9 : k < 1.25 ? 0.58 : 0.24) - (u > 2 ? 0.08 : 0) + (h2(px >> 1, Math.floor((y - 24) / 1.9)) - 0.5) * 0.1, px, py);
      });
    });
    part(() => {
      const glaze = (k) => (v, x, y, px, py) => {
        const jy = ((y - 13) % 2.6 + 2.6) % 2.6, row = Math.floor((y - 13) / 2.6);
        const jx = ((x + (row % 2) * 1.7) % 3.4 + 3.4) % 3.4;
        return tone(BLU, k + (jy < 0.5 || jx < 0.45 ? -0.2 : jy < 1 ? 0.2 : 0) - (y - 19) / 60, px, py);
      };
      rect(25, 13, 4.4, 12, glaze(0.76));
      rect(29, 13, 10.6, 12, glaze(0.6));
      rect(39.4, 13, 4.8, 12, glaze(0.36));
      poly([[31, 25], [31, 20], [32.4, 18], [34.4, 17], [36.4, 18], [38, 20], [38, 25]], ramp("08040e 1c1030 3a2450", 5));
      path([[30.6, 25], [30.6, 20], [32.2, 17.6], [34.4, 16.6], [36.6, 17.6], [38.4, 20], [38.4, 25]], GLD[9], 2);
    });
    part(() => {
      rect(23, 10, 23, 3.2, (v, x, y, px, py) => tone(BLU, 0.82 - (x - 23) / 40 - (y - 10) / 8, px, py));
      rect(23, 12.4, 23, 1.2, GLD);
      for (let x = 24; x < 45; x += 4) rr(x, 7.6, 2.4, 2.8, 0.5, BLU);
      ell(34.4, 7, 3, 3, gloss(GLD));
      glint(33, 5.6, WH);
    });
    for (const x of [20, 48]) {
      part(() => {
        seg(x, 19, x, 27, 1.1, 1.1, ramp("32140e 5a2c18 8a5030"));
        rr(x - 2.2, 17.6, 4.4, 2.4, 0.6, GLD);
        line(x - 1.2, 23, x + 1.2, 23, GLD[7]);
      });
    }
  });
  const flames = [0, 1, 2, 3].map((f) => bake(() => {
    const h = [8, 10, 7, 9][f], lean = [0, 1, 0, -1][f];
    part(() => {
      poly([[33, 35], [34.2, 37 - h * 0.6], [36 + lean, 37 - h], [37, 37 - h * 0.62], [39, 35], [37.4, 37.4], [34.6, 37.4]], FIRE[5]);
      poly([[34, 35.4], [36 + lean * 0.5, 39 - h], [38, 35.4], [36.6, 37], [35.4, 37]], FIRE[8]);
      ell(36, 35.6, 1.1, 1.7, FIRE[11]);
      glint(35.6, 35, WH);
    }, FIRE[2]);
  }));
  const scene = (t) => {
    stamp(base);
    part(() => {
      const g = (Math.floor(t / 3) % 2) ? 0.9 : 0.66;
      ell(34.5, 23, 2.2, 2.4, (v, x, y, px, py) => tone(FIRE, g - Math.hypot(x - 34.5, y - 23.6) / 4.4, px, py));
    }, BR[0]);
    for (const [x, ph] of [[20, 0], [48, 2]]) {
      place(flames[(Math.floor(t / 3) + ph) % 4], x, 15);
      glint(x + ((t + ph * 3) % 7) - 3, 9 - (t % 6) / 2, FIRE[9]);
      glint(x + ((t * 2 + ph * 5) % 9) - 4, 7 - ((t + 3) % 8) / 3, FIRE[6], 1);
    }
    const y = 60 - (t % 24) * 1.4;
    spark(34.2, y, 1, hex("#ffe070"));
  };
  return play(48, scene);
})();
return ziggurat_hi;
},
function(){
const suction_hook_hi = (() => {
  // 貼りつく吸盤フック　12fps
  const S = 164, M = 2, Z = S / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  // 色と階調
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function ramp(s, n = 13) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function tone(r, v, px, py) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + B4[(py & 3) * 4 + (px & 3)] * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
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

  // 質感つきの材質
  const grain = (r, sx = 0.22, sy = 1.7, k = 0.34) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * sx, y * sy + vn(x * 0.3, y * 0.3) * 2.2) - 0.5) * k, px, py);
  const weave = (r, k = 0.09) => (v, x, y, px, py) =>
    tone(r, v + (((px + py) & 3) === 0 ? k : ((px - py) & 3) === 0 ? -k : 0), px, py);
  const rough = (r, k = 0.22, f = 0.7) => (v, x, y, px, py) =>
    tone(r, v + (vn(x * f, y * f) - 0.5) * k + (h2(px, py) - 0.5) * k * 0.6, px, py);
  const gloss = (r, at = 0.78) => (v, x, y, px, py) => tone(r, v > at ? v + 0.18 : v * 0.96, px, py);

  // レイヤー
  function newLayer() { return { d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const FRAME = newLayer(), pool = [], post = [];
  let cur = FRAME, depth = 0;
  const P = (v) => Math.floor((v + M) * Z);
  const D = (v) => Math.round(v * Z);
  function mat(m, v, x, y, px, py, a, b) {
    return typeof m === "number" ? m : typeof m === "function" ? m(v, x, y, px, py, a, b) : tone(m, v, px, py);
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, P(x0)), ya = Math.max(2, P(y0));
    const xb = Math.min(S - 3, P(x1) + 1), yb = Math.min(S - 3, P(y1) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = cur.d;
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - M;
      for (let px = xa; px <= xb; px++) {
        const c = fn((px + 0.5) / Z - M, y, px, py);
        if (c) d[py * S + px] = c;
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      let v = 0.1 - 0.4 * nx - 0.5 * ny + 0.66 * Math.sqrt(1 - q);
      if (q > 0.72 && nx + ny > 0.6) v += 0.13;
      return mat(m, v, x, y, px, py, nx, ny);
    });
  }
  function ring(cx, cy, rx, ry, th, m) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const ix = (x - cx) / (rx - th), iy = (y - cy) / (ry - th);
      if (e > 1 || ix * ix + iy * iy < 1) return 0;
      return mat(m, 0.55 - 0.3 * nx - 0.4 * ny, x, y, px, py, nx, ny);
    });
  }
  // 面取りつきの角丸四角
  function rr(x0, y0, w, h, r, m) {
    const cx = x0 + w / 2, cy = y0 + h / 2, b = Math.max(0.55, Math.min(1.3, r));
    r = Math.min(r, w / 2, h / 2);
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      const qx = Math.abs(x - cx) - (w / 2 - r), qy = Math.abs(y - cy) - (h / 2 - r);
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, len = Math.sqrt(ox * ox + oy * oy);
      const d = len + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let v = 0.62 - (x - cx) / w * 0.3 - (y - cy) / h * 0.26;
      if (-d < b) {
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        v -= ((x < cx ? -nx : nx) * 0.5 + (y < cy ? -ny : ny) * 0.7) * (1 + d / b) * 0.5;
      }
      return mat(m, v, x, y, px, py, (x - cx) / w * 2, (y - cy) / h * 2);
    });
  }
  const rect = (x, y, w, h, m) => rr(x, y, w, h, 0.25, m);
  // 縦向き円柱
  function cyl(x0, y0, w, h, m) {
    area(x0, y0, x0 + w, y0 + h, (x, y, px, py) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const u = (x - x0) / w * 2 - 1;
      let v = 0.95 - Math.abs(u + 0.4) / 1.4;
      if (Math.abs(u + 0.45) < 0.1) v += 0.22;
      return mat(m, v, x, y, px, py, u, (y - y0) / h);
    });
  }
  // 多角形（左上が明るい）
  function poly(p, m) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); bx = Math.max(bx, q[0]); by = Math.max(by, q[1]); }
    const w = bx - ax || 1, h = by - ay || 1;
    let row = 1e9;
    const cuts = [];
    area(ax, ay, bx, by, (x, y, px, py) => {
      if (y !== row) {
        row = y; cuts.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y)) cuts.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]);
        }
      }
      let inside = false;
      for (let i = 0; i < cuts.length; i++) if (x < cuts[i]) inside = !inside;
      if (!inside) return 0;
      return mat(m, 0.82 - (x - ax) / w * 0.32 - (y - ay) / h * 0.34, x, y, px, py, (x - ax) / w, (y - ay) / h);
    });
  }
  // 太さの変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t, q = ex * ex + ey * ey;
      if (q > r * r) return 0;
      const v = 0.45 - (ex * 0.45 + ey * 0.65) / (r + 0.15) * 0.62 + Math.sqrt(1 - q / (r * r)) * 0.2;
      return mat(m, v, x, y, px, py, t, (ex * -dy + ey * dx) / (Math.sqrt(L2) * r));
    });
  }
  // 画素幅の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    const d = cur.d;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) {
        const u = x + k, v = y + j;
        if (u > 1 && v > 1 && u < S - 2 && v < S - 2) { d[v * S + u] = c; grow(u, v, u, v); }
      }
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 曲線に沿う太い帯
  function tube(p, rad, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], rad[i - 1], rad[i], m);
  }
  function tint(fn) {
    const d = cur.d;
    for (let py = cur.y0; py <= cur.y1; py++) for (let px = cur.x0; px <= cur.x1; px++) {
      const i = py * S + px;
      if (!d[i]) continue;
      const c = fn((px + 0.5) / Z - M, (py + 0.5) / Z - M, d[i], px, py);
      if (c) d[i] = c;
    }
  }
  const INK = hex("#1c0f24");
  const ink = (c) => mix(c, INK, 0.74);
  // レイヤーを重ね、下の絵との境目に輪郭を付ける
  function stamp(L, dx = 0, dy = 0, edge) {
    if (L.x1 < 0) return;
    const d = cur.d, s = L.d;
    const xa = Math.max(2, L.x0 + dx - 1), xb = Math.min(S - 3, L.x1 + dx + 1);
    const ya = Math.max(2, L.y0 + dy - 1), yb = Math.min(S - 3, L.y1 + dy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const get = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : s[y * S + x]);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, sx = x - dx, sy = y - dy, c = get(sx, sy);
      if (c) { d[i] = c; continue; }
      if (!d[i]) continue;
      const n = get(sx - 1, sy) || get(sx + 1, sy) || get(sx, sy - 1) || get(sx, sy + 1);
      if (n) d[i] = edge || ink(n);
    }
  }
  function bake(fn) {
    const L = newLayer(), prev = cur;
    cur = L; fn(); cur = prev;
    return L;
  }
  function part(fn, edge) {
    const L = pool[depth] || (pool[depth] = newLayer()), prev = cur;
    wipe(L);
    depth++; cur = L; fn(); cur = prev; depth--;
    stamp(L, 0, 0, edge);
  }
  // 輪郭を付けない光と粒
  function glint(x, y, c, sz = 2) { post.push([P(x), P(y), c, sz]); }
  function spark(x, y, r, c) {
    if (r <= 0) return;
    const px = P(x), py = P(y), n = Math.round(r * Z) + 1, W = hex("#ffffff");
    for (let k = 1; k <= n; k++) {
      const q = k <= n / 2 ? W : c;
      post.push([px - k, py, q, 1], [px + k, py, q, 1], [px, py - k, q, 1], [px, py + k, q, 1]);
    }
    post.push([px - 1, py - 1, c, 1], [px + 1, py - 1, c, 1], [px - 1, py + 1, c, 1], [px + 1, py + 1, c, 1], [px, py, W, 1]);
  }
  function finish() {
    const d = FRAME.d;
    data.fill(0);
    const xa = Math.max(1, FRAME.x0 - 1), xb = Math.min(S - 2, FRAME.x1 + 1);
    const ya = Math.max(1, FRAME.y0 - 1), yb = Math.min(S - 2, FRAME.y1 + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (d[i]) { data[i] = d[i]; continue; }
      const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
      if (n) data[i] = ink(n);
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function play(N, scene) {
    return function(frame = 0) {
      wipe(FRAME);
      post.length = 0;
      cur = FRAME; depth = 0;
      scene(((Math.floor(frame) % N) + N) % N);
      finish();
      return canvas;
    };
  }
  const WH = hex("#ffffff"), K = hex("#251728");
  // (36,36) を原点にして描いた部品を (x,y) に置く
  const place = (L, x, y) => stamp(L, Math.round((x - 36) * Z), Math.round((y - 36) * Z));

  const GLS = ramp("34609a 4c80b8 74acd8 9cd0ec c4ecfc eefcff");
  const SIL = ramp("2c3248 4c5470 7c86a4 b0bcd4 e0e8f4 ffffff");
  const RD = ramp("3a0418 5e0a22 92102a c81c30 ea3a3a ff7a5c ffb094");
  const GLD = ramp("5a3408 8a5412 cf8d1e ffc43a ffe878 fff8c8");
  const brocade = (v, x, y, px, py) => tone(RD, v + (((px + py * 3) % 7 === 0 || (px * 3 - py + 700) % 11 === 0) ? -0.08 : 0) + (vn(x * 0.6, y * 0.6) - 0.5) * 0.12, px, py);
  const cups = [0, 1, 2, 3, 4].map((n) => bake(() => {
    const press = n / 4, rx = 15 + press * 2, ry = rx, cy = 21;
    part(() => {
      ell(34, cy, rx, ry, (v, x, y, px, py) => {
        const d = Math.hypot((x - 34) / rx, (y - cy) / ry);
        const s = ((x - 34) + (y - cy)) / (d * rx * 1.41 + 0.001);
        if (d > 0.9) return tone(GLS, 0.54 - s * 0.46, px, py);
        if (d > 0.84) return tone(GLS, 0.8 - s * 0.2, px, py);
        if (d > 0.73) return tone(GLS, 0.46 + s * 0.4, px, py);
        return tone(GLS, 0.52 + ((x - 34) + (y - cy)) / 58 + (d < 0.5 && d > 0.45 ? 0.2 : 0), px, py);
      });
    });
    part(() => {
      ell(34, cy, 7, 7, GLS);
      ring(34, cy, 5.4, 5.4, 0.7, GLS[10]);
    }, GLS[2]);
    for (let a = Math.PI * 1.04; a < Math.PI * 1.46; a += 0.03) glint(34 + Math.cos(a) * (rx - 3.8), cy + Math.sin(a) * (ry - 3.8), WH);
    for (let a = Math.PI * 1.58; a < Math.PI * 1.66; a += 0.03) glint(34 + Math.cos(a) * (rx - 3.8), cy + Math.sin(a) * (ry - 3.8), WH);
    for (let a = Math.PI * 0.1; a < Math.PI * 0.38; a += 0.035) glint(34 + Math.cos(a) * (rx - 5), cy + Math.sin(a) * (ry - 5), GLS[11], 1);
    glint(43, 29, WH, 3); glint(44.4, 27.6, WH); glint(29, 12, WH);
  }));
  const hook = bake(() => {
    part(() => {
      const m = gloss(SIL, 0.66);
      ell(34, 21, 3.7, 3.7, m);
      tube([[34, 22], [34, 33], [35, 35.6], [37, 37], [42, 37], [44, 35.4], [45, 33], [44.6, 30.6], [44, 29]], [2, 2, 2, 2, 2, 2, 2, 1.7, 1.3], m);
    });
    line(33.2, 24, 33.2, 32.6, WH);
    glint(32.6, 19.6, WH, 3);
  });
  const scene = (t) => {
    const press = t < 4 ? t / 4 : t < 10 ? 1 : t < 14 ? (14 - t) / 4 : 0;
    const sw = t < 8 ? 0 : Math.sin((t - 8) * TAU / 20) * 0.22 * (1 - (t - 8) / 40);
    const rx = 15 + press * 2, ry = rx, cy = 21;
    stamp(cups[Math.round(press * 4)]);
    stamp(hook);
    const hx = 37, hy = 38, C = Math.cos(sw), Sn = Math.sin(sw);
    const R = (dx, dy) => [hx + dx * C - dy * Sn, hy + dx * Sn + dy * C];
    part(() => {
      const a = R(0, 0), b = R(-6, 10), c = R(6, 10);
      seg(a[0], a[1], b[0], b[1], 0.6, 0.6, GLD); seg(a[0], a[1], c[0], c[1], 0.6, 0.6, GLD);
    });
    part(() => {
      const c = R(0, 18);
      poly([R(-7.4, 5.6), R(-5, 7.4), R(-3, 8), R(0, 5.8), R(3, 8), R(5, 7.4), R(7.4, 5.6), R(5, 12), R(-5, 12)], (v, x, y, px, py) => {
        const u = (x - c[0]) * C + (y - c[1]) * Sn;
        return tone(RD, 0.68 - u / 30 + Math.sin(u * 1.6) * 0.16, px, py);
      });
      ell(c[0], c[1], 12, 8.5, (v, x, y, px, py) => {
        const u = (x - c[0]) * C + (y - c[1]) * Sn, w = -(x - c[0]) * Sn + (y - c[1]) * C;
        const fold = w < -2 ? Math.sin(u * 1.35) * 0.13 * cl((-2 - w) / 4) : 0;
        return brocade(v * 0.9 + 0.04 + fold, x, y, px, py);
      });
    });
    part(() => {
      const a = R(-6, 11), b = R(6, 11);
      seg(a[0], a[1], b[0], b[1], 1.4, 1.4, (v, x, y, px, py, k) => tone(GLD, v + (Math.sin(k * 46) > 0.2 ? 0.12 : -0.18), px, py));
      const k = R(1, 12);
      const e1 = [k[0] - 2, k[1] + 5], e2 = [k[0] + 3, k[1] + 4];
      seg(k[0], k[1], e1[0], e1[1], 0.6, 0.6, GLD); seg(k[0] + 1, k[1], e2[0], e2[1], 0.6, 0.6, GLD);
      ell(e1[0], e1[1] + 0.6, 0.9, 1.4, GLD); ell(e2[0], e2[1] + 0.6, 0.9, 1.4, GLD);
      ell(k[0], k[1], 2.1, 2.1, gloss(GLD));
    });
    const m = R(0.4, 20);
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - Math.PI / 2 + sw;
        ell(m[0] + Math.cos(a) * 2, m[1] + Math.sin(a) * 2, 1.4, 1.4, GLD);
      }
      ell(m[0], m[1], 1.1, 1.1, GLD[3]);
    }, RD[2]);
    if (t >= 4 && t < 20) {
      const k = (t - 4) / 16;
      const r = 18 + k * 9;
      for (let i = 0; i < 220; i++) {
        const a = i * TAU / 220;
        if (Math.abs(Math.sin(a * 4)) < 0.35) continue;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (x >= 3 && x <= 64 && y >= 3 && y <= 62) glint(x, y, hex(k < 0.5 ? "#5ca8e8" : "#a8dcff"), k < 0.4 ? 2 : 1);
      }
    }
    if (t >= 24) {
      spark(13, 12, t % 12 < 6 ? 2 : 1, hex("#9cd4ff"));
      spark(54, 36, t % 12 < 6 ? 1 : 2, hex("#9cd4ff"));
    }
  };
  return play(48, scene);
})();
return suction_hook_hi;
},
function(){
const angel_halo_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.307,-2.295,-0.758];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const gold = mat("#4a2408 #8a4f14 #c9841c #f4b52e #ffe066 #fff8c4 #ffffff", "metal", 0.16, 0.2);
  const quill = mat("#5a648c #8d9ac4 #c9d6f2 #eef3ff #ffffff", null, 0.1);
  const barb = mat("#6d79a8 #9aa8d2 #c9d6f2", null, 0);
  const glint = mat("#c9841c #ffe066 #ffffff", null, 0);
  function halo(cx, cy, rx, ry, tilt, th, glow) {
    const co = Math.cos(tilt), si = Math.sin(tilt), ix = rx - th, iy = Math.max(0.8, ry - th * 0.8);
    part(() => {
      A(cx - rx - 1, cy - rx - 1, cx + rx + 1, cy + rx + 1, (x, y) => {
        const u = (x - cx) * co + (y - cy) * si, v = (y - cy) * co - (x - cx) * si;
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1) return 0;
        const di = Math.hypot(u / ix, v / iy);
        if (di < 1) return 0;
        const k = Math.min(1, Math.max(0, (di - 1) / (di - 1 + (1 - d) + 1e-4)));
        const a = Math.atan2(v / ry, u / rx);
        const hi = Math.max(0, Math.cos(a - glow));
        let val = 0.3 + Math.sin(k * Math.PI) * 0.3 + (v > 0 ? 0.08 : -0.05) - (u / rx) * 0.1;
        val += Math.pow(hi, 7) * 0.45 + Math.sin(a * 14) * 0.025;
        if (Math.abs(k - 0.62) < 0.08) val += 0.14;
        return enc(gold, val);
      });
    });
    const g = glow;
    const lx = Math.cos(g) * (rx - th * 0.45), ly = Math.sin(g) * (ry - th * 0.4);
    spark(cx + lx * co - ly * si, cy + lx * si + ly * co, 1.3, "#ffe066");
  }
  function feather(x, y, a) {
    const co = Math.cos(a), si = Math.sin(a);
    const at = (u, v) => [x + u * co - v * si, y + u * si + v * co];
    part(() => {
      P(quill, [at(-4, 0), at(-2.6, -2.2), at(0, -3), at(3, -2.6), at(6.4, -0.8), at(4.6, 0.2), at(5, 0.9), at(3, 1.9), at(1.6, 1.1), at(0.4, 2.3), at(-1.4, 2.5), at(-2.6, 1.2)], 0.18);
      for (let i = 0; i < 6; i++) {
        const [a0, a1] = at(-3 + i * 1.4, 0.2), [b0, b1] = at(-1.4 + i * 1.4, -2.3), [c0, c1] = at(-1.8 + i * 1.3, 1.9);
        L(barb, a0, a1, b0, b1, 0.45, 0.55);
        L(barb, a0, a1, c0, c1, 0.45, 0.3);
      }
      const [p0, p1] = at(-6.4, 0.9), [q0, q1] = at(3.6, -0.5);
      L(barb, p0, p1, q0, q1, 0.8, 0.05);
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph) * 3;
    halo(34, 13 + Math.sin(ph + 2) * 2, 12, 4.5, -0.3 * Math.cos(ph), 2.6, -ph * 2);
    halo(34, 34 + bob, 25, 10.5 + Math.cos(ph) * 2.5, 0.22 * Math.sin(ph), 5, ph * 2);
    halo(33, 53 - Math.sin(ph + 1) * 2, 15, 5.5, 0.3 * Math.sin(ph + 1.5), 3, ph * 2 + 2);
    const fs = [[13, 0, 0.3], [53, 24, 2.6], [49, 38, 0.9]];
    for (const [x0, off, a0] of fs) {
      const t = ((f + off) % N) / N;
      feather(x0 + Math.sin(t * TAU * 2) * 3, 9 + t * 48, a0 + Math.sin(t * TAU * 2) * 0.6);
    }
    const sp = [[10, 30, 0], [57, 16, 9], [20, 7, 18], [57, 50, 27], [11, 52, 36], [48, 7, 42], [34, 34, 5], [23, 62, 30]];
    for (const [x, y, off] of sp) {
      const k = (f + off) % 16;
      const py = y + k / 4;
      if (k < 4) spark(x, py, 0.6 + k * 0.2, "#ffd040", "#fff8c4");
      else if (k < 8) spark(x, py, 1.7 - (k - 4) * 0.2, "#f4b52e", "#fff8c4");
      else if (k < 12) dot(x, py, "#ffe066", 1.2);
    }
    for (let i = 0; i < 14; i++) {
      const t = ((f + i * 7) % 24) / 24;
      dot(12 + (i * 17) % 46 + Math.sin(ph + i) * 1.5, 8 + (i * 13) % 44 + t * 9, t < 0.5 ? "#f4b52e" : "#ffe066", 0.6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return angel_halo_hi;
},
function(){
const earthstar_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.344,-0.979,1.771];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const skinOut = mat("#2a140e #4a2a24 #77442c #a86a3a #cf9556 #e9bd7e #fbe0ac", "grain", 0.14);
  const skinIn = mat("#6a3a20 #a86a3a #cf9556 #e9bd7e #fbe0ac #fff0cc", "soft", 0.1);
  const crack = mat("#3a1c14 #6b3f22 #a0692f #fbe0ac", null, 0);
  const sac = mat("#4a342c #8a6a55 #b4957a #d8bfa0 #efdfc4 #fff5e2 #ffffff", "stone", 0.08);
  const hole = mat("#1c0c08 #3a1c14 #6b3f22 #a0692f", null, 0.1);
  const spore = mat("#4a2a14 #6b3f22 #a0692f #c99a55 #e8c478", "stone", 0.1);
  const leaf = mat("#16301a #3f6b34 #65974a #9cc85c", null, 0.12);
  const soil = mat("#2a140e #4a2a1c #73452a #a0663c #c98a58", "stone", 0.14);
  function arm(ang, lift) {
    const cx = 34, cy = 48;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const back = sa < -0.3;
    const up = back ? 7 : 0;
    const mx = cx + ca * 19, my = cy + sa * 9 - 5 - lift - up;
    const tx = cx + ca * 28, ty = cy + sa * 14 + 1 - lift - up;
    const nx = -sa * 7, ny = ca * 5;
    const d = back ? -0.12 : 0;
    part(() => {
      P(skinOut, [[cx + nx, cy + ny], [mx + nx * 0.72, my + ny * 0.72], [tx, ty], [mx - nx * 0.72, my - ny * 0.72], [cx - nx, cy - ny]], d + (ca < 0 ? 0.06 : -0.05));
      C(skinIn, cx, cy - 1, mx, my, 3.4, 2.6, d - 0.06);
      C(skinIn, mx, my, tx - ca * 3, ty - 2, 2.6, 0.7, d - 0.04);
      C(skinOut, mx + ca * 3, my + 3.4, tx, ty, 1.8, 0.6, d - 0.14);
      for (let k = 0; k < 4; k++) {
        const u = 0.3 + k * 0.17;
        const px = cx + (mx - cx) * u, py = cy - 1 + (my - cy + 1) * u;
        L(crack, px - nx * 0.18, py - ny * 0.18, px + nx * 0.14 + ca * 1.6, py + ny * 0.14 + 0.4, 0.45, 0.45);
      }
      L(crack, cx + ca * 9 + nx * 0.3, cy + sa * 4 + ny * 0.3, mx + nx * 0.34, my + ny * 0.34 + 1, 0.6, 0.3);
      L(crack, cx + ca * 8, cy + sa * 4 - 3.4, mx, my - 2, 0.6, 0.98);
    });
  }
  function scene(f) {
    const t = (f + 13) % 24;
    const sq = t >= 18 ? (t - 17) / 6 : t < 4 ? -(4 - t) / 4 : 0;
    const lift = sq > 0 ? sq : 0;
    still("soil", () => {
      E(soil, 34, 60.5, 27, 3.6, -0.14);
      for (let i = 0; i < 16; i++) E(soil, 9 + (i * 29) % 51, 59.4 + (i % 4) * 0.9, 1.3 + (i % 3) * 0.3, 0.9, 0.08);
    });
    for (const a of [-2.55, -0.59]) arm(a, lift);
    const rx = 15 + sq * 1.6, ry = 14.5 - sq * 1.6, cy = 50 - ry;
    part(() => {
      E(sac, 34, cy, rx, ry, 0.02);
      for (const [x, y] of [[26, 2], [29, 8], [41, -3], [44, 5], [36, 9], [25, -4], [33, -1], [38, 3], [30, -6], [42, -7], [22, 1], [33, 6]]) {
        Ef(crack, x, cy + y, 1, 0.75, 0.55);
        Ef(sac, x - 0.5, cy + y - 0.5, 0.7, 0.45, 0.98);
      }
      for (let i = -2; i <= 2; i++) L(sac, 34 + i * 2, cy - ry + 3, 34 + i * 6.4, cy - 3, 0.5, 0.45);
    });
    const top = cy - ry;
    part(() => {
      P(sac, [[29, top + 3], [30.5, top - 1], [32.5, top + 0.4], [34, top - 2.4], [35.6, top + 0.2], [37.8, top - 1.2], [39, top + 3], [34, top + 5]], 0.14);
      E(hole, 34, top + 1.5, 3, 1.8, -0.1);
      Ef(hole, 34, top + 1.3, 2, 1, 0.05);
    });
    for (const a of [3.12, 0.02, 2.2, 0.94]) arm(a, lift * 0.5);
    still("grass", () => {
      C(leaf, 7, 60, 9, 54, 1.1, 0.3); C(leaf, 8, 60, 12, 56, 1.1, 0.3, 0.1); C(leaf, 6, 60, 4.4, 57, 1, 0.3);
      C(leaf, 61, 60, 59, 54, 1.1, 0.3, 0.1); C(leaf, 60, 60, 56, 57.5, 1.1, 0.3); C(leaf, 62, 60, 64, 57, 1, 0.3);
    });
    const k = (f + 13) % 24;
    const q = k / 24;
    const spread = [[-1, 0], [-0.5, -0.6], [0, -1], [0.55, -0.7], [1, -0.1], [-0.2, -0.45], [0.3, -0.4]];
    part(() => {
      spread.forEach(([dx, dy], i) => {
        const r = 3 + q * 15;
        const x = 34 + dx * r + Math.sin(q * 7 + i) * 1.5, y = top - 2 + dy * r * 0.8 + q * q * 8;
        if (q < 0.45) {
          E(spore, x, y, 3.2 - q * 3 + (i % 2), 2.8 - q * 2.5 + (i % 2), 0.12);
          E(spore, x + 1.6, y - 1.4, 1.6 - q, 1.4 - q, 0.2);
        }
      });
    });
    spread.forEach(([dx, dy], i) => {
      const r = 3 + q * 15;
      const x = 34 + dx * r + Math.sin(q * 7 + i) * 1.5, y = top - 2 + dy * r * 0.8 + q * q * 8;
      for (let j = 0; j < 5; j++) {
        if (q > 0.85 && (j % 2 || !(i % 2))) continue;
        dot(x + Math.cos(j * 2.4 + i) * (1 + q * 4), y + Math.sin(j * 2.4 + i) * (1 + q * 3), ["#6b3f22", "#a0692f", "#c99a55"][j % 3], j === 0 && q < 0.65 ? 1.2 : 0.6);
      }
    });
    if (k >= 20) spark(34, top - 5, 1.2, "#c99a55", "#fff5e2");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earthstar_hi;
},
function(){
const dialog_choices_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.444,1.205,-0.545];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const paper = mat("#8f98bc #b9c3e0 #d4daf0 #eaefff #f6f8ff #ffffff", null, 0.12);
  const ink = mat("#2f3a78 #4a5aa8 #8f98bc #b9c8f4", null, 0);
  const redm = mat("#8e1424 #e6495c #ff9aa4", null, 0.1);
  const frameB = mat("#101434 #1d2350 #2f3a78 #4a5aa8 #7d93d8 #b9c8f4", "grain", 0.2);
  const frameG = mat("#6a3a04 #9a5a10 #d8901c #ffc83c #ffe878 #fff8c8 #ffffff", "metal", 0.22);
  const fillB = mat("#141a3e #1d2350 #2f3a78 #4a5aa8 #6a7ec4", "grain", 0.06);
  const fillG = mat("#b06c10 #d8901c #f4ac28 #ffc83c #ffe878 #fff8c8 #ffffff", "grain", 0.06);
  const iconB = mat("#7d93d8 #b9c8f4 #ffffff", null, 0.12);
  const iconG = mat("#5a3006 #9a5a10 #d8901c", null, 0.12);
  function scene(f) {
    const sel = [0, 1, 2, 1][Math.floor(f / 12) % 4];
    const k = f % 12;
    still("bubble", () => {
      RB(paper, 9, 6, 50, 18, 5, 0.22);
      P(paper, [[16, 22], [28, 22], [17, 30.5]], 0.1);
      Bf(paper, 12, 8, 34, 0.8, 0.99);
      Bf(paper, 11, 22, 46, 1, 0.35);
      const word = (x, y, w, v) => {
        for (let i = 0; i < w; i += 3) {
          const h = hash(x + i, y);
          Bf(ink, x + i, y + (h > 0.6 ? 0 : 0.5), 2.2, h > 0.6 ? 2.2 : 1.6, v);
          Bf(ink, x + i, y + 1.4, 2.6, 0.8, v + 0.12);
        }
      };
      word(14, 11, 6, 0.2); word(22, 11, 12, 0.45); word(36, 11, 8, 0.45);
      word(14, 16, 10, 0.45); word(26, 16, 6, 0.45);
    });
    for (let i = 0; i < 3; i++) {
      const up = (Math.floor(f / 4) % 4) === i ? 1 : 0;
      part(() => E(up ? redm : ink, 42 + i * 5, 18 - up, 1.4, 1.4, up ? 0.1 : -0.1));
    }
    for (let i = 0; i < 3; i++) {
      const on = i === sel;
      const x = on ? 17 : 19, y = 29 + i * 11, w = on ? 45 : 41;
      part(() => {
        RB(on ? frameG : frameB, x, y, w, 9.4, 2.4, 0.02);
        RB(on ? frameG : frameB, x + 1, y + 1, w - 2, 7.4, 1.8, on ? 0.32 : 0.26);
        RB(on ? fillG : fillB, x + 2, y + 2, w - 4, 5.4, 1.2, on ? 0.02 : 0.04);
        Bf(on ? fillG : fillB, x + 3, y + 2, w - 6, 0.6, on ? 0.9 : 0.05);
        if (on) {
          const gx = x + 4 + k * 4.2;
          A(x + 2, y + 2, x + w - 3, y + 6.8, (px, py) => {
            const d = px - (gx - (py - y - 2));
            return d > 0 && d < 3.4 ? enc(fillG, d < 2 ? 0.92 : 0.74) : 0;
          });
        }
        for (const cx of [x + 2.4, x + w - 3.4]) Ef(on ? frameG : frameB, cx, y + 4.2, 0.8, 0.8, 0.95);
        const ic = on ? iconG : iconB;
        const ox = x + 7, oy = y + 4.2;
        if (i === 0) P(ic, [[ox, oy - 2.6], [ox + 2.6, oy], [ox, oy + 2.6], [ox - 2.6, oy]]);
        if (i === 1) E(ic, ox, oy, 2.4, 2.4);
        if (i === 2) P(ic, [[ox, oy - 2.8], [ox + 0.9, oy - 0.8], [ox + 3, oy - 0.6], [ox + 1.4, oy + 0.8], [ox + 2, oy + 2.8], [ox, oy + 1.7], [ox - 2, oy + 2.8], [ox - 1.4, oy + 0.8], [ox - 3, oy - 0.6], [ox - 0.9, oy - 0.8]]);
        const tx = x + 13, len = [[15, 8], [20, 5], [11, 10]][i];
        const bar = (bx, n) => {
          for (let j = 0; j < n; j += 2.6) Bf(on ? iconG : iconB, bx + j, y + 3.4 + (hash(bx + j, y) > 0.55 ? 0 : 0.6), 1.9, hash(j, y) > 0.4 ? 2 : 1.4, on ? 0.25 : 0.45);
        };
        bar(tx, len[0]); bar(tx + len[0] + 2, len[1]);
      });
    }
    const py = 33 + sel * 11;
    const px = 6 + [0, 1, 2, 2, 1, 0][Math.floor(f / 2) % 6];
    part(() => {
      P(frameG, [[px, py - 5.4], [px + 9.6, py], [px, py + 5.4]], 0.14);
      L(frameG, px + 0.8, py - 3.8, px + 6.6, py - 0.6, 0.9, 0.95);
      L(frameG, px + 0.8, py + 3.8, px + 7, py + 0.6, 0.9, 0.25);
    });
    if (k < 6) spark(61, 29 + sel * 11, k < 3 ? 1 : 2, "#ffe878", "#ffffff");
    if (k >= 4 && k < 10) spark(17, 36 + sel * 11, k < 7 ? 1 : 0.5, "#ffc83c", "#fff8c8");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dialog_choices_hi;
},
function(){
const khopesh_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.466,1.241,0.241];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const bronze = mat("#3a2008 #5a3414 #8c551d #bd7e2a #e0a943 #f6d477 #fff3bc", "metal", 0.18, 0.12);
  const groove = mat("#3a2008 #5a3414 #8c551d #bd7e2a", "grain", 0);
  const edge = mat("#bd7e2a #f6d477 #fff3bc #ffffff", "grain", 0);
  const leather = mat("#1c0c14 #3a2030 #6c3540 #a3554c #d0806a", "grain", 0.14);
  const gem = mat("#0c3a38 #2f8a80 #6fd0bd #d8fff4", null, 0.16, 0.2);
  const verd = mat("#24584c #3f8a74 #6fb89a", "stone", 0);
  const path = [[27, 41], [23.5, 34], [23, 26], [25.5, 19], [31, 14], [38, 11], [46, 12], [52, 16], [56, 22]];
  const wid = [3, 3.5, 4.4, 5, 5.4, 5, 4.1, 2.7, 0.7];
  function at(s) {
    const i = Math.min(path.length - 2, Math.floor(s)), k = s - i;
    const p0 = path[Math.max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[Math.min(path.length - 1, i + 2)];
    const cr = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * k + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * k * k + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * k * k * k);
    return [cr(0), cr(1), wid[i] + (wid[i + 1] - wid[i]) * k];
  }
  const outer = [], inner = [];
  for (let s = 0; s <= 8.001; s += 0.2) {
    const [x, y, w] = at(s), [ax, ay] = at(Math.max(0, s - 0.15)), [bx, by] = at(Math.min(8, s + 0.15));
    const l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, ny = -(bx - ax) / l;
    outer.push([x + nx * w, y + ny * w, nx, ny, x, y, w]);
    inner.push([x - nx * w, y - ny * w]);
  }
  const blade = outer.map((p) => [p[0], p[1]]).concat(inner.slice().reverse());
  function scene(f) {
    const bob = Math.round(Math.sin(f * TAU / N) * 2) / 2;
    still("sword", () => {
      A(17, 4, 63, 46, (x, y) => {
        if (!inPoly(blade, x, y)) return 0;
        let best = 1e9, b = 0;
        for (let i = 0; i < outer.length; i++) {
          const p = outer[i], d = (x - p[4]) * (x - p[4]) + (y - p[5]) * (y - p[5]);
          if (d < best) { best = d; b = i; }
        }
        const p = outer[b];
        const c = ((x - p[4]) * p[2] + (y - p[5]) * p[3]) / p[6];
        const lit = -(p[2] * 0.5 + p[3] * 0.6);
        let v;
        if (c > 0.52) v = 0.74 + lit * 0.22 + (c - 0.52) * 0.3;
        else if (c > 0.3) v = 0.3 + lit * 0.1;
        else if (c < -0.66) v = 0.34 - lit * 0.15;
        else v = 0.54 + lit * 0.14 + c * 0.14;
        v += Math.sin(b * 0.45) * 0.04 + (noise(x * 1.8, y * 1.8) - 0.5) * 0.09;
        return enc(bronze, v);
      });
      for (let i = 2; i < 34; i++) {
        const a = outer[i], b = outer[i + 1];
        L(groove, a[4] - a[2] * a[6] * 0.15, a[5] - a[3] * a[6] * 0.15, b[4] - b[2] * b[6] * 0.15, b[5] - b[3] * b[6] * 0.15, 0.8, 0.2);
      }
      for (let i = 1; i < outer.length - 1; i++) {
        L(edge, outer[i - 1][0] - outer[i - 1][2] * 0.6, outer[i - 1][1] - outer[i - 1][3] * 0.6, outer[i][0] - outer[i][2] * 0.6, outer[i][1] - outer[i][3] * 0.6, 0.5, 0.62);
      }
      for (const [x, y] of [[24.5, 31], [26, 21], [33, 14.4], [45, 14], [51, 18]]) Ef(verd, x, y, 0.9, 0.7, 0.45);
    }, 0, bob);
    still("neck", () => {
      C(bronze, 21, 49, 27, 40, 2.8, 2.5, -0.04);
      L(edge, 20, 47.6, 25.8, 39, 0.6, 0.5);
      L(groove, 22.4, 50, 28.2, 41.4, 0.7, 0.2);
      for (let i = 0; i < 3; i++) L(groove, 21.6 + i * 2, 45.6 - i * 3, 25 + i * 2, 48 - i * 3, 0.6, 0.35);
    }, 0, bob);
    still("grip", () => {
      C(leather, 13.4, 56.6, 20, 50, 3.5, 3.5, -0.02);
      for (let i = 0; i < 4; i++) {
        L(leather, 11.6 + i * 2.1, 53.6 - i * 2.2, 16.6 + i * 2.1, 58.6 - i * 2.2, 0.9, 0.06);
        L(leather, 12.4 + i * 2.1, 52.8 - i * 2.2, 16 + i * 2.1, 56.4 - i * 2.2, 0.5, 0.72);
      }
    }, 0, bob);
    still("guard", () => {
      C(bronze, 16.6, 46.6, 25.4, 53.4, 2, 2, 0.02);
      E(bronze, 16.8, 46.8, 2.3, 2.3, 0.1); E(bronze, 25.2, 53.2, 2.3, 2.3);
      Ef(groove, 21, 50, 2.6, 2.6, 0.1);
      E(gem, 21, 50, 2, 2, 0.05);
      Ef(edge, 20.3, 49.3, 0.6, 0.6, 1);
    }, 0, bob);
    still("pommel", () => {
      E(bronze, 13, 57, 4.4, 3.9, 0.02);
      Ef(groove, 13, 57, 2.4, 2.1, 0.3);
      E(bronze, 13, 57, 1.6, 1.4, 0.15);
    }, 0, bob);
    const t = f % 24;
    if (t < 18) {
      const s = t / 17 * 7.8;
      for (let k = 0; k < 14; k++) {
        const sk = s - k * 0.13;
        if (sk < 0) continue;
        const [x, y, w] = at(sk);
        dot(x - w * 0.45, y - w * 0.45 + bob, k < 4 ? "#ffffff" : k < 8 ? "#fff3bc" : "#ffcf3d", k < 5 ? 1.5 : k < 10 ? 1 : 0.6);
      }
      const [hx, hy] = at(s);
      spark(hx - 2, hy - 2 + bob, 1.4, "#fff3bc");
    } else {
      const r = t - 17;
      if (r < 5) spark(55, 23 + bob, 4 - Math.abs(r - 2), "#ffcf3d");
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10 + 0.3;
        const x = 54 + Math.cos(a) * r * (i % 2 ? 1.3 : 0.9), y = 24 + Math.sin(a) * r * (i % 2 ? 1.3 : 0.9);
        if (x < 66) dot(x, y + bob, i % 2 ? "#ffcf3d" : "#fff3bc", r < 4 ? 1.1 : 0.6);
      }
    }
    if (f % 16 < 6) spark(46, 34, f % 16 < 3 ? 1 : 1.8, "#ffcf3d", "#fff3bc");
    if (f % 24 >= 8 && f % 24 < 13) spark(9, 46, f % 24 < 10 ? 0.8 : 1.3, "#e0a943", "#fff3bc");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return khopesh_hi;
},
function(){
const apple_peeler_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.364,-0.942,1.058];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const iron = mat("#161a28 #2e3346 #4a5268 #6d778e #9aa5b8 #cbd4e0 #ffffff", "metal", 0.17, 0.15);
  const ironD = mat("#10121e #2e3346 #4a5268 #6d778e", "stone", 0.1);
  const flesh = mat("#a8742c #d9a84e #f3d27e #fde9ac #fff7d6 #ffffff", "soft", 0.08);
  const skin = mat("#4a0814 #8e1424 #c4222f #e8413a #ff7a5c #ffc0a0", "grain", 0.11);
  const wood = mat("#3a1c10 #6b3b22 #9c5c30 #c98945 #e9b56a #fbd998", "wood", 0.18);
  const stem = mat("#2a140e #6b3b22 #9c5c30", null, 0.1);
  const leaf = mat("#1f5a2a #3f8a3a #8fd06a", null, 0.1);
  function scene(f) {
    const ph = f * TAU / N;
    still("board", () => {
      B(wood, 5, 57, 58, 6.4, -0.02);
      Bf(wood, 5, 57, 58, 0.8, 0.85);
      Bf(wood, 5, 61.6, 58, 1.4, 0.18);
      L(wood, 12, 59.6, 26, 60, 0.5, 0.2); L(wood, 40, 59, 53, 59.4, 0.5, 0.2);
      for (const x of [8, 60]) { Ef(ironD, x, 60, 1.2, 1.2, 0.3); Ef(iron, x - 0.3, 59.7, 0.6, 0.6, 0.85); }
    });
    still("base", () => {
      P(ironD, [[12.6, 57], [17, 47.6], [31, 47.6], [36.4, 57]], 0.04);
      L(iron, 17.4, 48.6, 30.4, 48.6, 0.8, 0.7);
      L(iron, 15.4, 55, 19.2, 49.6, 0.9, 0.5);
      Bf(ironD, 13, 55, 23, 2, 0.1);
      for (const x of [17, 31]) { E(iron, x, 53, 1.5, 1.5, 0.1); Ef(ironD, x, 53, 0.5, 0.5, 0.05); }
    });
    still("post", () => {
      CY(iron, 20, 30, 7, 19, -0.04);
      for (const y of [33, 45]) { CY(iron, 19, y, 9, 2, 0.14); }
    });
    const ax = 44, ay = 26;
    still("axle", () => {
      B(iron, 24, 24, 14, 4, -0.04);
      for (let x = 25; x < 37; x += 2) L(ironD, x, 24.4, x + 1, 26.8, 0.45, 0.35);
    });
    part(() => {
      const a0 = ph * 2;
      A(12, 15, 36, 39, (x, y) => {
        const dx = x - 23, dy = y - 27, d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tooth = Math.cos((ang - a0) * 8) > 0 ? 11 : 8.8;
        if (d > tooth) return 0;
        if (d > 4 && d < 6.8 && Math.cos((ang - a0) * 4) > 0.2) return 0;
        let v = 0.52 - (dx + dy) * 0.02 + Math.sin(d * 2.6) * 0.035 + (noise(x * 1.4, y * 1.4) - 0.5) * 0.08;
        if (d > 7.4 && d < 8.3) v -= 0.2;
        if (d < 3.6) v += 0.08;
        return enc(iron, v);
      });
      Ef(ironD, 23, 27, 3, 3, 0.3);
    });
    const hx = 23 + Math.cos(ph * 2) * 10, hy = 27 + Math.sin(ph * 2) * 10;
    part(() => { C(iron, 23, 27, hx, hy, 1.7, 1.4, 0.06); E(iron, 23, 27, 2.5, 2.5, 0.05); Ef(ironD, 23, 27, 0.8, 0.8, 0.1); });
    part(() => {
      C(wood, hx - 6.4, hy, hx - 1.4, hy, 2.7, 2.7);
      for (let i = 0; i < 3; i++) L(wood, hx - 5.6 + i * 1.8, hy - 2.2, hx - 5.6 + i * 1.8, hy + 2.2, 0.5, 0.18);
      E(iron, hx, hy, 1.8, 1.8, 0.1);
    });
    part(() => {
      const off = (f * 2) % 12;
      A(ax - 14, ay - 14, ax + 14, ay + 14, (x, y) => {
        const nx = (x - ax) / 14, ny = (y - ay) / 13.5, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        const lon = Math.asin(Math.max(-1, Math.min(1, ny))) * 9;
        const lit = light(nx, ny, nz);
        const edgeX = ax - 1 + Math.sin((y + off) * TAU / 12) * 2;
        const strip = (((x + lon - off) % 12) + 12) % 12 < 1.6;
        if (x < edgeX || strip) {
          let v = lit * 0.78 + 0.04 + (noise(x * 0.9, y * 0.35) - 0.5) * 0.22;
          if (hash(Math.floor(x * 1.6), Math.floor(y * 1.6)) > 0.94) v += 0.18;
          return enc(skin, v);
        }
        let v = lit * 0.8 + 0.14 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.1 + Math.sin((y + x * 0.2) * 2.2) * 0.025;
        if (x < edgeX + 0.9) v -= 0.24;
        return enc(flesh, v);
      });
      E(skin, ax - 7, ay - 7, 1.9, 1.3, 0.45);
      Ef(flesh, ax - 7.4, ay - 7.4, 0.8, 0.7, 1);
    });
    part(() => {
      C(stem, ax + 1, ay - 12.6, ax + 2.4, ay - 17, 0.9, 0.7);
      P(leaf, [[ax + 2.6, ay - 14.6], [ax + 6, ay - 17.6], [ax + 9.6, ay - 16.4], [ax + 6.6, ay - 14]], 0.1);
      L(leaf, ax + 2.6, ay - 14.6, ax + 8.4, ay - 16.4, 0.45, 0.2);
    });
    part(() => { C(iron, ax + 13, ay, ax + 17.4, ay, 1.3, 1.3, 0.05); E(iron, ax + 18, ay, 1.6, 2.4); });
    part(() => { C(iron, 30, 52, 40, 47, 1.9, 1.9, -0.05); C(iron, 40, 47, 46, 41, 1.7, 1.7, 0.02); E(iron, 40, 47, 2.1, 2.1, 0.08); Ef(ironD, 40, 47, 0.7, 0.7, 0.1); });
    part(() => { P(iron, [[41, 39], [53.4, 36.6], [52, 41], [43, 43.4]], 0.14); L(iron, 42, 39, 53, 37, 0.7, 0.98); Ef(ironD, 46, 41, 0.9, 0.9, 0.15); });
    part(() => {
      let px = 51, py = 39;
      for (let i = 1; i <= 36; i++) {
        const k = i / 36;
        const a = k * TAU * 2.6 - ph * 4;
        const nx = 51 + Math.sin(a) * 6 * Math.min(1, k * 2.5) - k * 2, ny = 39 + k * 17 + Math.cos(a) * 1.8 * k;
        const front = Math.cos(a) > 0;
        C(front ? skin : flesh, px, py, nx, ny, 1.55, 1.55, front ? 0.02 : -0.22);
        if (front) L(skin, px, py - 0.8, nx, ny - 0.8, 0.45, 0.82);
        else L(skin, px, py + 1.1, nx, ny + 1.1, 0.5, 0.3);
        px = nx; py = ny;
      }
    });
    if (f % 12 < 5) spark(49, 35, f % 12 < 2 ? 1 : 1.8, "#cbd4e0");
    if (f % 24 >= 12 && f % 24 < 18) spark(14, 18, f % 24 < 15 ? 0.8 : 1.3, "#cbd4e0");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apple_peeler_hi;
}
]);
