window.pixelBatch("5501-hi",[
function(){
const numbat_hi = (() => {
  // しま模様のフクロアリクイ　12fps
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

  const FUR = ramp("46160f 6a2616 93391c bd5524 dc7a34 f2a455 ffd090");
  const BARK = ramp("2c1712 46261c 65382a 8a5234 ab7044 c89058 e4b47c");
  const CRM = ramp("8a6250 b98a68 dcb590 f4dcb8 fff2d8 fffcf2");
  const fur = (v, x, y, px, py) => tone(FUR, v + (vn((x + y * 0.5) * 2.1, (y - x * 0.35) * 0.75) - 0.5) * 0.36, px, py);
  const cream = (v, x, y, px, py) => tone(CRM, v + (vn(x * 1.9, y * 0.8) - 0.5) * 0.3, px, py);
  const logBack = bake(() => {
    part(() => {
      rr(6, 51, 52, 11, 1.5, (v, x, y, px, py) => {
        const k = (y - 51) / 11;
        const ridge = vn(x * 0.35, y * 1.5 + vn(x * 0.2, y * 0.4) * 2);
        return tone(BARK, 0.9 - k * 0.8 + (ridge - 0.5) * 0.55 + (k < 0.12 ? 0.1 : 0), px, py);
      });
      for (let x = 9; x < 54; x += 7) {
        path([[x, 54], [x + 1.5, 54.6], [x + 3.5, 54]], BARK[2]);
        path([[x + 3, 58.4], [x + 5, 57.8], [x + 6.5, 58.4]], BARK[0]);
        line(x + 1, 53.4, x + 3, 53.4, BARK[9]);
      }
      ell(16, 57.5, 2.2, 1.5, BARK); ell(16, 57.5, 1, 0.6, BARK[1]);
      for (let i = 0; i < 26; i++) {
        const x = 8 + h2(i, 3) * 22, y = 51.3 + h2(i, 7) * 1.6;
        ell(x, y, 0.8 + h2(i, 9) * 0.7, 0.6, ramp("22401c 3c6a28 64923a 9cc055", 8));
      }
    });
    part(() => {
      ell(58, 56.5, 4.8, 6.1, BARK);
      ell(58, 56.5, 3.9, 5.1, (v, x, y, px, py) => {
        const r = Math.hypot((x - 58) * 1.3, y - 56.5);
        return tone(CRM, 0.68 - (x - 58) * 0.05 - (y - 56.5) * 0.04 + (Math.sin(r * 4.6) > 0.55 ? -0.3 : 0), px, py);
      });
      line(58, 56.5, 60.5, 53, CRM[2]); line(58, 56.5, 55.8, 59, CRM[2]);
    });
  });
  const body = bake(() => {
    part(() => {
      seg(22, 44, 20, 50, 3, 2.2, (v, x, y, px, py) => tone(FUR, v * 0.6, px, py));
      seg(38, 44, 41, 50, 3, 2.2, (v, x, y, px, py) => tone(FUR, v * 0.6, px, py));
    });
    part(() => {
      ell(29, 40, 15, 9.5, fur);
      tint((x, y, c, px, py) => {
        const s = x + (y - 40) * (y - 40) / 30 + (vn(x * 1.6, y * 1.6) - 0.5) * 0.7;
        const m = ((s % 6) + 6) % 6;
        const v = 0.95 - (y - 31) / 24 + (vn(x * 2, y * 0.8) - 0.5) * 0.3;
        if (x < 34.5 && y < 46 && m > 0.7 && m < 2.7) return tone(CRM, v + 0.1, px, py);
        if (y > 45 + vn(x * 1.3, 2) * 1.2) return tone(CRM, v + 0.05, px, py);
        return 0;
      });
    });
    part(() => {
      seg(27, 45, 26, 51, 3.2, 2.4, fur); seg(42, 43, 46, 50, 3.2, 2.4, fur);
      seg(25, 51.5, 29, 51.5, 1.1, 1.1, cream); seg(45, 50.7, 49, 50.7, 1.1, 1.1, cream);
      for (const x of [27, 28.4]) line(x, 51.4, x, 52.3, CRM[1]);
      for (const x of [47, 48.4]) line(x, 50.6, x, 51.5, CRM[1]);
    });
    part(() => {
      poly([[38, 29], [37, 19.5], [43.5, 27]], fur);
      poly([[45, 27], [50.5, 18.5], [50, 29]], fur);
      poly([[38.8, 27], [38.4, 22], [41.6, 26.6]], ramp("a84858 f09a9a ffc4c0", 6));
      poly([[46.6, 26], [49.4, 21.4], [49, 27]], ramp("a84858 f09a9a ffc4c0", 6));
      ell(44, 34, 9, 8, fur);
      poly([[46, 29], [52, 32], [60.3, 38], [59.5, 41], [50, 42], [44, 40]], fur);
      poly([[43, 38], [50, 39], [59.5, 40], [52, 43], [44, 42]], cream);
      path([[37.5, 31.5], [44, 34], [50, 36], [56.5, 38.2]], K, 3);
      path([[39, 33.5], [45, 36], [52, 37.2]], K, 2);
      path([[40, 29.6], [45, 31], [50.5, 33]], CRM[8], 2);
      path([[39, 35.6], [44, 37.6], [50, 39]], CRM[9], 2);
      ell(48, 34, 2.4, 2.4, K);
      ring(48, 34, 2.4, 2.4, 0.6, hex("#5a2a20"));
      glint(47, 33, WH, 3); glint(48.8, 35, hex("#c89880"), 1);
      ell(60, 39, 1.5, 1.4, ramp("140a10 3a2430 7a5a68", 6));
      for (let i = 0; i < 3; i++) glint(55 + i * 1.2, 40.2 + (i & 1) * 0.6, hex("#8a6250"), 1);
      line(54, 40, 57, 44.5, CRM[6]); line(52, 40.5, 53, 45, CRM[6]);
    });
  });
  const tails = {};
  function tail(sway) {
    return tails[sway] || (tails[sway] = bake(() => {
      part(() => {
        const s = sway / 4;
        const pts = [[19, 40], [12, 34], [10 + s, 25], [13 + s, 16], [20 + s * 2, 11]];
        const rad = [4, 6, 7, 7, 4];
        const bush = (v, x, y, px, py) => {
          const f = vn((x - y) * 1.5, (x + y) * 0.45);
          if (vn(x * 0.55 + 9, (y - x * 0.6) * 0.55) > 0.7) return tone(CRM, v * 0.8 + 0.2 + (f - 0.5) * 0.5, px, py);
          return tone(FUR, v + (f - 0.5) * 0.55, px, py);
        };
        tube(pts, rad, bush);
        for (let i = 0; i < 22; i++) {
          const k = i / 21 * 3.999, j = k | 0, f = k - j;
          const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
          const r = rad[j] + (rad[j + 1] - rad[j]) * f;
          seg(x - r * 0.6, y, x - r - 1.8, y - 1.2 - h2(i, 1), 1.1, 0.1, i % 3 ? FUR : CRM);
          if (i % 2) seg(x + r * 0.5, y - r * 0.4, x + r + 1, y - r * 0.6 - 1.2, 1, 0.1, FUR);
        }
      });
    }));
  }
  function ant(x, y, f) {
    const A = hex("#140a10");
    ell(x, y, 0.8, 0.7, A); ell(x + 1.4, y - 0.1, 0.6, 0.55, A); ell(x + 2.9, y - 0.1, 0.85, 0.75, A);
    line(x + 0.6, y + 0.3, x + 0.2 + f, y + 1.5, A); line(x + 1.6, y + 0.3, x + 1.6 - f * 0.6, y + 1.5, A);
    line(x + 2.4, y + 0.3, x + 3.2 - f, y + 1.5, A);
    line(x + 3.2, y - 0.6, x + 4.2, y - 1.6 + f * 0.4, A);
    glint(x + 2.8, y - 0.5, hex("#c88060"), 1);
  }
  const scene = (t) => {
    const sway = Math.round(8 * Math.sin(t * TAU / 48));
    const u = (t % 16) / 16;
    const lick = u < 0.7 ? Math.sin(u / 0.7 * Math.PI) : 0;
    stamp(tail(sway));
    stamp(logBack);
    stamp(body);
    if (lick > 0.05) {
      const x = 57 + 3 * lick, y = 41 + 9 * lick;
      part(() => {
        tube([[57, 41], [58 + 2.4 * lick, 41 + 4 * lick], [x, y]], [0.9, 0.9, 1.15], ramp("a82a50 e04870 ff6f8f ffb0c0", 8));
      });
      glint(x - 0.4, y - 0.6, hex("#ffd8e0"), 2);
    }
    for (const [ax, ay, i] of [[10, 53, 0], [17, 57, 1], [34, 56, 2], [46, 55, 3], [51, 59.6, 4]]) {
      ant(ax + (((t >> 2) + i) % 4 < 2 ? 0 : 0.5), ay, ((t >> 1) + i) % 2 * 0.6);
    }
  };
  return play(48, scene);
})();
return numbat_hi;
},
function(){
const hyperbaric_chamber_hi = (() => {
  // 高気圧酸素カプセル　12fps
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

  const MET = ramp("3c4262 5d6684 8a96b4 b9c5da dfe8f4 ffffff");
  const BLU = ramp("0c2250 17386e 2462a8 3b91d8 6cc4f4 b8ecff");
  const SKIN = ramp("8a4434 b86a4a e79a72 ffc79c ffe0c0");
  const DRK = ramp("22283e 333a54 4c5674 6c789a 98a4c0");
  const brush = (r, k = 0) => (v, x, y, px, py) => tone(r, v + k + (vn(x * 0.25, y * 3.1) - 0.5) * 0.11, px, py);
  function rivet(x, y) {
    ell(x, y, 0.75, 0.75, MET[2]);
    glint(x - 0.45, y - 0.45, MET[12], 1);
  }
  const stand = bake(() => {
    part(() => {
      rr(13, 48, 6, 11, 0.8, DRK); rr(49, 48, 6, 11, 0.8, DRK);
      rr(9, 57, 14, 4.5, 1.6, DRK); rr(45, 57, 14, 4.5, 1.6, DRK);
      rr(18, 51, 32, 3.2, 1.2, brush(DRK));
      for (const x of [11, 19.5, 47, 55.5]) { ell(x + 0.7, 59.4, 0.8, 0.8, DRK[11]); }
      line(15, 50, 15, 56, DRK[10]); line(51, 50, 51, 56, DRK[10]);
    });
  });
  const shell = bake(() => {
    part(() => {
      area(5, 20, 62, 50, (x, y, px, py) => {
        const ex = x < 17 ? (17 - x) / 12 : x > 50 ? (x - 50) / 12 : 0;
        const v = (y - 35) / 15;
        if (ex * ex + v * v > 1) return 0;
        let l = 0.6 - v * 0.46 - (x > 50 ? ex * 0.24 : ex * 0.04);
        if (v < -0.48 && v > -0.72) l += 0.3;
        if (v > 0.7 && v < 0.84) l += 0.2;
        l += (vn(x * 0.2, y * 2.6) - 0.5) * 0.1;
        return tone(MET, l, px, py);
      });
      for (const x of [13, 52]) {
        rect(x, 21, 2.6, 28, (v, a, b, px, py) => tone(MET, 0.85 - Math.abs(b - 29) / 24 - (a > x + 1.6 ? 0.25 : 0), px, py));
        line(x - 0.3, 22, x - 0.3, 48, MET[1]);
        for (let y = 24; y < 48; y += 4.6) rivet(x + 3.8, y);
      }
      rr(55.6, 31, 3, 8, 1.2, MET); line(57, 33, 57, 37, MET[2]);
    });
    part(() => { ell(33, 35, 17.4, 11.4, brush(MET, -0.1)); ell(33, 35, 16, 10.2, MET[3]); });
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + 0.3;
      rivet(33 + Math.cos(a) * 16.7, 35 + Math.sin(a) * 10.8);
    }
  });
  const windows = [0, 1, 2, 3].map((lv) => bake(() => {
    const b = lv / 3;
    part(() => {
      ell(33, 35, 15, 9.2, (v, x, y, px, py) => {
        const d = Math.hypot((x - 30) / 16, (y - 33) / 10);
        return tone(BLU, 0.68 + b * 0.26 - d * 0.42 + (y > 40.5 ? -0.3 : 0), px, py);
      });
    }, MET[1]);
    part(() => {
      ell(24.5, 39, 6, 2.2, ramp("aebcd4 e8f0fa ffffff", 6));
      poly([[28, 35], [35, 33.6], [43, 37], [46.5, 36.8], [46.5, 40.3], [28, 40.5]], weave(ramp("1e5c56 2f8478 4fb8a4 8ee0c8 c8f8e4"), 0.07));
      path([[29, 38], [35, 37], [42, 38.6]], hex("#2f8478"));
      seg(29, 36.5, 36, 38.4, 1.1, 0.9, SKIN);
      ell(24, 35.2, 3.7, 3.7, SKIN);
      poly([[20.4, 35], [20.6, 32.4], [23, 30.8], [26.4, 30.8], [28.3, 32.6], [25.4, 32.9], [23, 33.6], [22, 36.4]], grain(ramp("2c150e 5a3020 8a5030"), 0.6, 2, 0.5));
      path([[24, 35.2], [24.8, 35.7], [25.8, 35.2]], K);
      glint(26.4, 36.6, hex("#ff9a8a"), 2);
    });
    path([[21, 31.5], [24, 29], [29, 27.6], [33, 27.4]], BLU[12], 2);
    path([[35, 27.6], [37.5, 28]], WH, 2);
    path([[42.5, 30], [45, 33], [45.8, 35]], BLU[10], 1);
  }));
  const gauge = bake(() => {
    part(() => {
      rr(44, 18, 4.4, 5.5, 0.6, MET);
      ell(46, 13, 8.3, 8.3, gloss(MET));
      ell(46, 13, 6.4, 6.4, MET[2]);
      ell(46, 13, 5.8, 5.8, (v, x, y, px, py) => tone(ramp("d8c8b0 fff8e8 ffffff", 6), 0.6 - (x - 46) / 24 - (y - 13) / 20, px, py));
    });
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (0.8 + k * 0.1165), r = k % 2 ? 4.9 : 4.2;
      line(46 + Math.cos(a) * r, 13 + Math.sin(a) * r, 46 + Math.cos(a) * 5.4, 13 + Math.sin(a) * 5.4, hex(k > 8 ? "#e0343c" : "#5a6484"), k % 2 ? 1 : 2);
    }
    for (const [dx, dy] of [[-4.6, -4.6], [4.6, -4.6]]) rivet(46 + dx * 1.15, 13 + dy * 1.15);
  });
  const pipe = bake(() => {
    part(() => {
      const m = gloss(DRK);
      seg(16, 21.5, 16, 15, 1.6, 1.6, m); seg(16, 14.6, 28, 14.6, 1.6, 1.6, m); seg(28, 15, 28, 20.5, 1.6, 1.6, m);
      for (const [x, y] of [[16, 19], [28, 18]]) rr(x - 2.2, y - 0.9, 4.4, 1.8, 0.4, MET);
    });
  });
  const lampOn = ramp("1c6a3a 2f8a4a 54d070 b8ffb0 f4fff0"), lampOff = ramp("12382a 1f5a3a 2f8a4a 54d070");
  const scene = (t) => {
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    stamp(stand);
    stamp(shell);
    stamp(windows[Math.round(p * 3)]);
    stamp(gauge);
    const a = Math.PI * (0.85 + 1.2 * p);
    line(46, 13, 46 + Math.cos(a) * 4.7, 13 + Math.sin(a) * 4.7, hex("#c8202c"), 2);
    line(46, 13, 46 - Math.cos(a) * 1.6, 13 - Math.sin(a) * 1.6, K, 2);
    ell(46, 13, 1.1, 1.1, DRK);
    stamp(pipe);
    const on = t % 12 < 6;
    part(() => {
      ell(22, 14.4, 3.6, 3.6, MET);
      ell(22, 14.4, 2.7, 2.7, on ? lampOn : lampOff);
    });
    glint(21, 13.2, on ? WH : hex("#8ae8a0"));
    if (on) for (const [dx, dy] of [[-4.8, -2], [0, -5], [4.8, -2]]) glint(22 + dx, 14 + dy, hex("#b8ffb0"));
    if (p > 0.75) spark(40, 30, (p - 0.75) * 7, BLU[11]);
  };
  return play(48, scene);
})();
return hyperbaric_chamber_hi;
},
function(){
const foucault_pendulum_hi = (() => {
  // フーコーの大振り子　12fps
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

  const STN = ramp("322e48 4a4660 6c6886 9692ac c2bfd2 e6e4ee");
  const GLD = ramp("4a2808 7a4410 b8761a eaac2c ffd85a fff5b0");
  const WOOD = ramp("2c140e 4a2418 6e3820 96542c bc7a40 dca060");
  const marble = (k) => (v, x, y, px, py) => {
    const vein = Math.abs(vn(x * 0.16 + vn(x * 0.3, y * 0.5) * 2, y * 0.35) - 0.5);
    return tone(STN, v + k + (vein < 0.035 ? -0.2 : 0) + (h2(px, py) - 0.5) * 0.1, px, py);
  };
  const base = bake(() => {
    part(() => {
      ell(34, 55, 29, 8.5, marble(-0.18));
      rect(5, 50, 58, 5, marble(-0.2));
      for (let x = 8; x < 62; x += 8) { line(x, 54, x, 62, STN[1], 2); line(x + 1, 55, x + 1, 61, STN[6]); }
    });
    part(() => {
      ell(34, 50, 29, 10, marble(0.14));
      ell(34, 50, 26.4, 8.7, (v, x, y, px, py) => tone(GLD, v + 0.05 + Math.sin((x + y) * 1.1) * 0.12, px, py));
      ell(34, 50, 24.6, 7.8, STN[3]);
      ell(34, 50, 24, 7.5, marble(0.02));
      ell(33.6, 49.6, 19, 5.6, marble(0.1));
      for (let k = 0; k < 16; k++) {
        const q = k * TAU / 16, r0 = k % 2 ? 0.7 : 0.2;
        line(34 + Math.cos(q) * 18 * r0, 50 + Math.sin(q) * 5.5 * r0, 34 + Math.cos(q) * 18, 50 + Math.sin(q) * 5.5, STN[k % 2 ? 5 : 3], k % 2 ? 1 : 2);
      }
      for (let k = 0; k < 56; k++) {
        const q = k * TAU / 56;
        glint(34 + Math.cos(q) * 21.6, 50 + Math.sin(q) * 6.6, k % 4 ? STN[3] : GLD[7], k % 4 ? 1 : 2);
      }
      ell(34, 50, 4.4, 2, GLD); ell(34, 50, 2, 0.9, GLD[4]);
    });
  });
  const frameL = bake(() => {
    part(() => {
      const post2 = (v, x, y, px, py) => tone(WOOD, v + (vn(x * 2.6, y * 0.2) - 0.5) * 0.4, px, py);
      cyl(14.6, 7, 3.8, 39, post2); cyl(49.6, 7, 3.8, 39, post2);
      for (const x of [14, 49]) {
        rr(x, 44, 5, 3, 0.6, GLD); rr(x, 9, 5, 2, 0.5, GLD);
      }
      rr(12, 3.4, 44, 5, 1.2, grain(WOOD, 0.2, 2.4, 0.45));
      for (const x of [16.5, 51.5]) { ell(x, 5.9, 1.2, 1.2, GLD); glint(x - 0.5, 5.3, WH, 1); }
      ell(34, 7.6, 4.2, 3, GLD);
      ell(34, 9.4, 1.2, 1.2, GLD[2]);
    });
  });
  const up = bake(() => {
    part(() => {
      seg(36, 32.4, 36, 36.2, 0.95, 0.95, ramp("b89868 f4e2b8 fffaf0", 7));
      ell(36, 31.8, 1.35, 1.25, ramp("8a1420 e0343c ff9080", 7));
    });
  });
  const down = [-1, 1].map((d) => bake(() => {
    part(() => {
      seg(36, 36, 36 + d * 4, 37, 0.95, 0.95, ramp("a88858 e8d0a0 fff4dc", 7));
      ell(36 + d * 4.3, 37.1, 1.3, 1.1, ramp("8a1420 e0343c ff9080", 7));
    });
  }));
  const bob = bake(() => {
    part(() => {
      rr(34.5, 28.6, 3, 2.6, 0.6, GLD);
      poly([[33.6, 40], [38.4, 40], [36, 45.6]], (v, x, y, px, py) => tone(GLD, 0.75 - (x - 36) * 0.2, px, py));
      ell(36, 36, 5.7, 5.7, (v, x, y, px, py) => {
        const dx = x - 36, dy = y - 36;
        let l = v * 0.95;
        if (dy > 1.8 && dy < 3.6 && dx > -3) l += 0.22;
        if (Math.abs(dy + 0.2 - dx * dx * 0.035) < 0.45) l -= 0.28;
        return tone(GLD, l, px, py);
      });
    });
    line(33.4, 33.4, 34.2, 32.8, WH, 3); line(33, 34.4, 33.2, 35, GLD[12], 2);
  });
  const scene = (t) => {
    const a = t / 48 * Math.PI;
    const u = Math.cos(t * TAU / 12);
    const bx = 34 + Math.cos(a) * 17 * u, by = 46 + Math.sin(a) * 6 * u - u * u * 3;
    stamp(base);
    const peg = (k) => {
      const q = k * TAU / 14 + 0.11;
      const x = 34 + Math.cos(q) * 24, y = 50 + Math.sin(q) * 7.5;
      const since = ((a - q) % Math.PI + Math.PI * 2) % Math.PI;
      place(since < 1.5 ? down[Math.cos(q) < 0 ? 0 : 1] : up, x, y);
    };
    stamp(frameL);
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) < 0) peg(k);
    for (let k = 3; k >= 1; k--) {
      const uu = Math.cos((t - k) * TAU / 12);
      const x = 34 + Math.cos(a) * 17 * uu, y = 46 + Math.sin(a) * 6 * uu - uu * uu * 3 + 5;
      glint(x, y, GLD[12 - k * 2], 4 - k);
    }
    line(34, 9.5, bx, by - 6, hex("#8a84a8"), 2);
    line(34, 9.5, bx, by - 6, hex("#e8e4f8"), 1);
    for (let k = 0; k < 14; k++) if (Math.sin(k * TAU / 14 + 0.11) >= 0) peg(k);
    place(bob, bx, by);
  };
  return play(48, scene);
})();
return foucault_pendulum_hi;
},
function(){
const flamenco_dress_hi = (() => {
  // フラメンコの水玉ドレス　12fps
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

  const RD = ramp("3a0418 5e0a22 92102a c81c30 ea3a3a ff7258 ffb094");
  const LACE = ramp("8a78a8 b4a4c8 cfc0dc eee4f4 ffffff");
  const cloth = (v, x, y, px, py) => tone(RD, v + (((px + py * 2) % 5 === 0) ? -0.05 : 0) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.08, px, py);
  function dot(x, y, r, lv) {
    const d = cur.d;
    area(x - r, y - r, x + r, y + r, (u, v, px, py) => {
      const q = (u - x) * (u - x) + (v - y) * (v - y);
      if (q > r * r || !d[py * S + px]) return 0;
      return lv < 0.32 ? LACE[3] : lv < 0.5 ? LACE[7] : q < r * r * 0.4 && u < x && v < y ? WH : LACE[11];
    });
  }
  const scene = (t) => {
    const w = t * TAU / 24;
    const sw = Math.sin(t * TAU / 48);
    const tier = (top, bot, tw, bw, ph) => part(() => {
      const off = sw * (bot - 36) * 0.14;
      const geo = (x, y) => {
        const k = cl((y - top) / (bot - top));
        const cx = 34 + off * k;
        return [cx, tw + (bw - tw) * k];
      };
      area(34 - bw - 6, top - 3, 34 + bw + 6, bot + 4, (x, y, px, py) => {
        const [cx, half] = geo(x, y);
        const hem = bot + 2.4 * Math.sin((x - cx) * 0.55 - w + ph);
        if (y < top || y > hem || Math.abs(x - cx) > half) return 0;
        const nx = (x - cx) / half;
        const fold = Math.sin(nx * 9 + ph - w * 0.5 + (y - top) * 0.05);
        const v = 0.5 + fold * 0.26 - nx * 0.18 - (y < top + 2.4 ? 0.3 - (y - top) * 0.1 : 0);
        if (y >= hem - 1.7) {
          if (y > hem - 0.55 && Math.sin((x - cx) * 3.9) < -0.2) return 0;
          if (y < hem - 1.25) return RD[2];
          const lv = 0.68 + fold * 0.3 - nx * 0.15;
          return ((px & 3) === 1 && (py & 1)) ? tone(LACE, lv - 0.35, px, py) : tone(LACE, lv, px, py);
        }
        return cloth(v, x, y, px, py);
      });
      for (let row = 0; row < 14; row++) {
        const y = top + 2.2 + row * 3.9;
        if (y > bot + 2) continue;
        const [cx, half] = geo(34, y);
        for (let i = -6; i <= 6; i++) {
          const rx = i * 5.6 + (row % 2) * 2.8;
          const x = cx + rx;
          if (Math.abs(rx) > half - 1 || y > bot + 2.4 * Math.sin(rx * 0.55 - w + ph) - 2.8) continue;
          dot(x, y, 1.05, 0.55 + Math.sin(rx / half * 9 + ph - w * 0.5) * 0.3 - rx / half * 0.18);
        }
      }
    });
    tier(47, 58, 14, 27, 0);
    tier(41, 49, 11, 21, 2.1);
    tier(36, 42, 9, 15, 4.2);
    part(() => {
      const prof = [[13, 9], [18, 10], [23, 6], [26, 5.5], [32, 10], [38, 9]];
      const left = [], right = [];
      for (const [y, hw] of prof) { const o = y > 26 ? sw * (y - 26) * 0.08 : 0; left.push([34 - hw + o, y]); right.unshift([34 + hw + o, y]); }
      poly(left.concat(right), (v, x, y, px, py) => {
        let l = 0.66 - (x - 30) / 22;
        l += Math.sin((x - 34) * 1.3 + (y > 26 ? (y - 26) * 0.3 * Math.sign(34 - x) : 0)) * 0.09;
        if (y > 22.5 && y < 27) l -= 0.2;
        return cloth(l, x, y, px, py);
      });
      for (let row = 0; row < 5; row++) {
        const y = 17 + row * 4.4;
        if (y > 23 && y < 28) continue;
        for (let i = -2; i <= 2; i++) {
          const x = 34 + i * 4.8 + (row % 2) * 2.4;
          dot(x, y, 0.9, 0.66 - (x - 30) / 22);
        }
      }
      path([[30, 14], [29.5, 20], [30.5, 24]], RD[2]);
      path([[38, 14], [38.5, 20], [37.5, 24]], RD[1]);
    });
    part(() => {
      rr(28.4, 23.6, 11.6, 2.8, 0.6, ramp("140c1e 2a1a30 453050 6a5070"));
      rr(32.4, 23.4, 3.2, 3.2, 0.8, ramp("8a5412 cf8d1e ffd85a fff5b0"));
      line(33.6, 24.6, 34.4, 25.2, hex("#8a5412"), 2);
    });
    for (const s of [-1, 1]) {
      part(() => {
        const cx = 34 + s * 12, o = Math.sin(w + s);
        const sleeve = (v, x, y, px, py) => cloth(v + Math.sin(Math.atan2(y - 12, x - cx + s * 3) * 11) * 0.16, x, y, px, py);
        ell(cx + s, 19 + o, 5.6, 3, sleeve);
        for (let i = -4; i <= 4; i++) ell(cx + s + i * 1.25, 21.2 + o - Math.abs(i) * 0.18, 0.75, 0.75, LACE[9 + (i < 0 ? 3 : 0)]);
        ell(cx, 16 + o, 5.6, 4.5, sleeve);
        dot(cx - 2, 14.6 + o, 0.85, 0.8); dot(cx + 2.2, 17 + o, 0.85, 0.45);
      });
    }
    part(() => {
      for (let x = 24; x <= 44; x += 2) {
        const y = 12.4 + 3 * (1 - Math.pow((x - 34) / 10, 2));
        ell(x, y + 1.2, 1.8, 2, x < 34 ? RD : (v, a, b, px, py) => tone(RD, v - 0.12, px, py));
        ell(x, y + 3.2, 0.7, 0.7, LACE[11]);
      }
    });
    part(() => { seg(29, 7, 27, 12, 0.8, 0.8, RD); seg(39, 7, 41, 12, 0.8, 0.8, RD); });
    part(() => {
      seg(45, 16, 47.5, 19, 1.4, 0.3, ramp("1c5a30 3a9a4a 8ad870"));
      seg(44, 17, 43, 20.4, 1.1, 0.3, ramp("1c5a30 3a9a4a 8ad870"));
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + 0.3;
        ell(42 + Math.cos(a) * 2.2, 14 + Math.sin(a) * 2.2, 1.8, 1.8, ramp("8a0e24 c81c30 ff5a5a ffb0a0"));
      }
      ell(42, 14, 1.5, 1.5, ramp("cf8d1e ffd85a fff5b0"));
    });
    spark(12, 30, t % 24 < 12 ? 1 : 0, hex("#ffd85a"));
    spark(56, 10, t % 24 < 12 ? 0 : 2, hex("#ffd85a"));
  };
  return play(48, scene);
})();
return flamenco_dress_hi;
},
function(){
const diaphragm_muscle_hi = (() => {
  // 呼吸を支える横隔膜　12fps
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

  const LNG = ramp("6e1e40 9a3a5a c8607c ee8c9c ffb4b8 ffdcd8");
  const MUS = ramp("3a0410 5a0c1a 8c1824 bc2c30 e04a40 ff8468 ffb498");
  const BONE = ramp("7a6450 a89478 d8c8a8 f6ecd0 fffcee");
  const TR = ramp("6a4a62 8a6a80 b898a8 dcc4cc f8ece8");
  const bone = rough(BONE, 0.2, 1.1);
  const lungTex = (v, x, y, px, py) => {
    const a = vn(x * 0.75, y * 0.75);
    return tone(LNG, v + (a > 0.66 ? 0.09 : a < 0.3 ? -0.07 : 0) + (h2(px, py) - 0.5) * 0.08, px, py);
  };
  const trachea = bake(() => {
    part(() => {
      cyl(31, 11, 7, 17, (v, x, y, px, py) => {
        const k = ((y - 12.2) % 3 + 3) % 3;
        return tone(TR, v + (k < 0.6 ? -0.34 : k < 1.3 ? 0.14 : 0), px, py);
      });
      ell(34.5, 11.3, 3.5, 1.2, TR[8]); ell(34.5, 11.4, 2.3, 0.7, TR[1]);
      seg(33, 27, 28, 31, 2, 1.6, TR); seg(35.6, 27, 40, 31, 2, 1.6, TR);
    });
  });
  const scene = (t) => {
    const br = (1 - Math.cos(t * TAU / 48)) / 2;
    const drop = br * 7;
    for (let i = 0; i < 4; i++) {
      const y = 22 + i * 8, e = br * 2;
      part(() => {
        seg(11 - e, y + 5, 14 - e, y, 1.4, 1.5, bone); seg(14 - e, y, 20, y - 3, 1.5, 1.2, bone);
        seg(57 + e, y + 5, 54 + e, y, 1.4, 1.5, bone); seg(54 + e, y, 48, y - 3, 1.5, 1.2, bone);
      });
    }
    stamp(trachea);
    for (const s of [-1, 1]) {
      part(() => {
        const sx = (x) => 34 + s * x;
        const h = 41 + drop * 0.85, wd = br * 2.5;
        poly([[sx(4), 21], [sx(6), 19], [sx(9), 17.8], [sx(12), 18.8], [sx(14.5), 21], [sx(17 + wd * 0.7), 25], [sx(19 + wd), 30], [sx(20 + wd), 36], [sx(20 + wd), h], [sx(17), h - 3], [sx(14), h - 4.4], [sx(8), h - 5.2], [sx(3), h - 2], [sx(2.6), 30]],
          (v, x, y, px, py) => {
            const nx = (x - sx(11)) / (10 + wd), ny = (y - (20 + h) / 2) / ((h - 16) / 2);
            return lungTex(0.72 - nx * 0.26 - ny * 0.28 - (nx * nx + ny * ny) * 0.2, x, y, px, py);
          });
        const vein = (p, w) => path(p.map((q) => [sx(q[0]), q[1]]), LNG[2], w);
        vein([[3, 30], [6, 31], [9, 32], [12, 30 + drop * 0.3]], 2);
        vein([[9, 32], [11, 36 + drop * 0.5], [15, 37 + drop * 0.6]], 2);
        vein([[9, 32], [6, 36 + drop * 0.5]], 1);
        vein([[12, 30 + drop * 0.3], [13, 26], [12.5, 23]], 1);
        vein([[12, 30 + drop * 0.3], [17, 31 + drop * 0.3]], 1);
        vein([[11, 36 + drop * 0.5], [10, 39 + drop * 0.6]], 1);
        path([[sx(17), 27], [sx(5), 37 + drop * 0.4]], LNG[4]);
        line(sx(7), 20.5, sx(10), 19.8, LNG[11], 2);
      });
    }
    part(() => {
      const apex = 40 + drop, base = 56 + br;
      const top = (x) => { const n = (x - 34) / (25 + br); return apex + (base - apex) * n * n; };
      area(8, apex - 2, 60, base + 9, (x, y, px, py) => {
        const n = (x - 34) / (25 + br);
        if (Math.abs(n) > 1) return 0;
        const a = top(x), th = 8 - Math.abs(n) * 2.5;
        if (y < a || y > a + th) return 0;
        const k = (y - a) / th;
        if (k < 0.2) return tone(ramp("c08880 f0c8c0 fff0e0"), 0.8 - n * 0.3 - k * 1.4 + (vn(x * 1.8, y) - 0.5) * 0.3, px, py);
        const ang = Math.atan2(y - base - 6, x - 34);
        const fib = Math.sin(ang * 46 + vn(x * 0.6, y * 0.6) * 1.6);
        const central = Math.abs(n) < 0.3 ? (0.3 - Math.abs(n)) / 0.3 : 0;
        if (k < 0.2 + central * 0.34) return tone(ramp("b07880 e0b0b0 fff0e0"), 0.7 - n * 0.5 + fib * 0.16, px, py);
        return tone(MUS, 0.86 - k * 0.7 + fib * 0.15 - Math.max(0, n) * 0.18, px, py);
      });
    });
    if (t >= 24) {
      const q = (t - 24) / 24;
      for (let i = 0; i < 2; i++) {
        const k = q * 1.6 - i * 0.5;
        if (k < 0 || k > 1) continue;
        const y = 9 - k * 5, rx = 2.5 + k * 6, ry = 1 + k * 1.5;
        for (let j = 0; j < 72; j++) {
          const a = j * TAU / 72;
          if (k > 0.7 && j % 4 > 1) continue;
          glint(34 + Math.cos(a) * rx, y + Math.sin(a) * ry, Math.sin(a) < 0 ? WH : hex("#8ac8f0"), k < 0.4 ? 2 : 1);
        }
      }
    } else {
      const k = t / 24;
      for (const s of [-1, 1]) {
        const x = 34 + s * (13 - k * 9), y = 5 + k * 4;
        spark(x, y, 1, hex("#9ad4ff"));
        glint(x + s * 2.4, y - 0.8, hex("#c8e8ff"));
      }
    }
    const dir = t < 24 ? 1 : -1;
    for (const x of [8, 60]) {
      const y = 60 + (t % 8 < 4 ? 0 : dir);
      part(() => {
        poly([[x - 3, y - dir * 0.2], [x, y - dir * 3.4], [x + 3, y - dir * 0.2], [x + 1.2, y - dir * 0.2], [x + 1.2, y + dir * 2], [x - 1.2, y + dir * 2], [x - 1.2, y - dir * 0.2]], ramp("b86a10 ffb42c ffe070 fff8c0"));
      });
    }
  };
  return play(48, scene);
})();
return diaphragm_muscle_hi;
},
function(){
const yut_sticks_hi = (() => {
  // 棒投げ遊びのユンノリ　12fps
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

  const WD = ramp("3c1a0e 5a2c18 844624 ac6a34 cc9050 e8b878 ffdca0");
  const FL = ramp("80542e a87848 d0a870 efd098 fdeac0 fff8e0");
  const BD = ramp("8a6440 b08858 d4b078 ecd09c f8e4b8 fff4d4");
  const RED = ramp("5a100c 8a2820 b0302c e86a50 ffb090");
  const board = bake(() => {
    const G = (u, v) => [34 + (u - 0.5) * (44 + v * 12), 38 + v * 20];
    part(() => {
      poly([[11, 37], [57, 37], [63, 59], [5, 59]], grain(BD, 0.14, 1.3, 0.3));
      rect(5, 59, 59, 4.4, grain(ramp("5a3c24 8a6440 b08858 d4b078"), 0.14, 1.6, 0.4));
      line(5.5, 59.2, 62.5, 59.2, BD[11]);
    });
    poly([[13, 39], [55, 39], [59, 57], [9, 57]], (v, x, y, px, py) => {
      const g = Math.sin(y * 2.2 + vn(x * 0.11, y * 0.3) * 9);
      return tone(BD, 0.72 - (x - 9) / 190 - (y - 39) / 140 + (g > 0.82 ? -0.2 : g < -0.9 ? 0.1 : 0) + (h2(px, py) - 0.5) * 0.08, px, py);
    });
    path([[13, 39], [55, 39], [59, 57], [9, 57], [13, 39]], BD[2]);
    const dot = (u, v, big) => {
      const [x, y] = G(u, v);
      part(() => {
        ell(x, y, big ? 2.7 : 1.7, big ? 1.9 : 1.2, big ? RED : ramp("3a1c10 7a4a2c b07848"));
        if (big) ring(x, y, 1.7, 1.15, 0.45, BD[9]);
      }, BD[3]);
    };
    for (let i = 0; i <= 5; i++) {
      const k = 0.08 + i * 0.168;
      dot(k, 0.1, i % 5 === 0); dot(k, 0.92, i % 5 === 0);
      if (i > 0 && i < 5) { dot(0.08, 0.1 + i * 0.164, false); dot(0.92, 0.1 + i * 0.164, false); }
    }
    for (const i of [1, 2, 3, 4]) { dot(0.08 + i * 0.168, 0.1 + i * 0.164, false); dot(0.92 - i * 0.168, 0.1 + i * 0.164, false); }
    dot(0.5, 0.51, true);
  });
  const piece = bake(() => {
    part(() => {
      const C = ramp("08364e 12506a 1c86a8 34bcd4 8ae8f0 e0ffff");
      ell(36, 35, 4.6, 2.6, C);
      poly([[33, 34], [35, 30.6], [37, 30.6], [39, 34]], C);
      ell(36, 34.2, 2.6, 1, C[3]);
      ell(36, 30, 3.1, 3.1, C);
    });
    glint(34.4, 28.6, WH);
  });
  const scene = (t) => {
    stamp(board);
    const G = (u, v) => [34 + (u - 0.5) * (44 + v * 12), 38 + v * 20];
    const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 42 ? 1 : 0;
    const k = t < 6 ? 1 - t / 6 : hop;
    const [ax, ay] = G(0.248, 0.92), [bx, by] = G(0.752, 0.92);
    place(piece, ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * 11);
    const u = t < 30 ? t / 30 : 1;
    const land = [[18, 32, 1.35, 1], [30, 27, -1.15, 0], [42, 33, 0.95, 1], [51, 25, -1.45, 1]];
    land.forEach(([lx, ly, la, face], i) => {
      const h = 4 * u * (1 - u);
      const x = lx + Math.sin(u * Math.PI) * (i - 1.5) * 2;
      const y = ly - h * (17 - (i % 2) * 4);
      const a = la + (u < 1 ? u * TAU * (i % 2 ? -1 : 1) * (1 + (i > 1)) : 0);
      const flat = u < 1 && u > 0 ? (Math.floor(u * 10 + i) % 2 === 0) : face === 1;
      const c = Math.cos(a), s = Math.sin(a), dx = c * 9, dy = s * 9;
      part(() => {
        const r = flat ? FL : WD;
        seg(x - dx, y - dy, x + dx, y + dy, 3, 3, (v, px1, py1, px, py) => {
          const al = (px1 - x) * c + (py1 - y) * s, ac = -(px1 - x) * s + (py1 - y) * c;
          const g = vn(al * 0.28 + i * 7, ac * 1.9) - 0.5;
          let l = v + g * (flat ? 0.24 : 0.5);
          if (Math.abs(al) > 9.6) l -= 0.18;
          return tone(r, l, px, py);
        });
        if (flat) {
          for (const q of [-0.5, 0, 0.5]) {
            const cx = x + dx * q, cy = y + dy * q;
            line(cx - 1.2, cy - 1.2, cx + 1.2, cy + 1.2, RED[2], 2);
            line(cx - 1.2, cy + 1.2, cx + 1.2, cy - 1.2, RED[3], 2);
          }
        } else {
          line(x - dx * 0.65 - 1, y - dy * 0.65 - 1, x + dx * 0.65 - 1, y + dy * 0.65 - 1, WD[11]);
          line(x - dx * 0.3, y - dy * 0.3, x + dx * 0.1, y + dy * 0.1, WD[12]);
        }
      });
    });
    if (t >= 30 && t < 36) {
      spark(10, 38, 36 - t > 3 ? 2 : 1, hex("#ffe070"));
      spark(60, 34, 36 - t > 3 ? 2 : 1, hex("#ffe070"));
    }
  };
  return play(48, scene);
})();
return yut_sticks_hi;
},
function(){
const booth_seat_hi = (() => {
  // 喫茶店のボックス席　12fps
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

  const LEA = ramp("2e0414 4a0a1e 781228 a81e30 d43a38 f47058 ffa486");
  const WD = ramp("2a120e 3e1e18 622e1e 8a4828 b46c38 d89858 f4c080");
  const SHD = ramp("a84812 c8601c f49428 ffc040 ffe478 fff8c0");
  const GLD = ramp("8a5412 cf8d1e ffcb3d fff09a");
  const leather = (v, x, y, px, py) => tone(LEA, v + (vn(x * 1.4, y * 1.4) - 0.5) * 0.14 + (h2(px >> 1, py >> 1) - 0.5) * 0.06, px, py);
  const wood = (v, x, y, px, py) => tone(WD, v + (vn(x * 1.6 + vn(x * 0.4, y * 0.2) * 3, y * 0.14) - 0.5) * 0.42, px, py);
  const backs = bake(() => {
    for (const s of [-1, 1]) {
      const X = (x) => (s < 0 ? x : 67 - x);
      const R = (x, y, w, h, r, c) => rr(s < 0 ? x : 68 - x - w, y, w, h, r, c);
      part(() => {
        seg(X(10), 17, X(10), 48, 6, 6, leather);
        for (let y = 24; y <= 40; y += 8) {
          path([[X(5), y - 0.6], [X(10), y + 0.4], [X(15), y - 0.6]], LEA[2], 2);
          path([[X(5), y + 0.4], [X(10), y + 1.4], [X(15), y + 0.4]], LEA[8]);
          ell(X(10), y + 0.4, 1.3, 1.3, GLD);
        }
        line(X(10), 12.5, X(10), 23, LEA[2]); line(X(10), 26, X(10), 31, LEA[2]); line(X(10), 34, X(10), 39, LEA[2]);
        line(X(6.4), 16, X(6.4), 45, LEA[10], 2);
        for (let y = 14; y < 46; y += 2.2) glint(X(14.4), y, LEA[9], 1);
      });
      part(() => {
        R(3, 47, 22, 14, 1, wood);
        R(6, 51.5, 16, 7, 0.6, (v, x, y, px, py) => wood(v - 0.2, x, y, px, py));
        R(7.5, 53, 13, 4, 0.6, wood);
        R(2.6, 46.6, 22.8, 2.6, 0.9, (v, x, y, px, py) => wood(v + 0.16, x, y, px, py));
        R(3, 59.4, 22, 2.2, 0.4, (v, x, y, px, py) => wood(v - 0.3, x, y, px, py));
      });
    }
  });
  const cushion = [0, 1, 2, 3, 4].map((sink) => [-1, 1].map((s) => bake(() => {
    const X = (x) => (s < 0 ? x : 67 - x);
    part(() => {
      const sk = s < 0 ? sink : 0;
      const top = (x) => 40 + sk * 0.6 * Math.sin(cl((x - 11) / 13) * Math.PI);
      area(s < 0 ? 11 : 43, 39, s < 0 ? 25 : 57, 48, (x, y, px, py) => {
        const u = s < 0 ? x : 67 - x, y0 = top(u);
        if (u < 11 || u > 24.6 || y < y0 || y > 47.6 || (u > 23 && y - y0 < 24.6 - u)) return 0;
        const k = (y - y0) / (47.6 - y0);
        const tuft = Math.abs((u % 4.6) - 2.3) < 0.3 ? -0.14 : 0;
        return leather((k < 0.22 ? 0.82 : 0.66 - k * 0.45) + (u > 23 ? -0.12 : 0) + (k > 0.3 ? tuft : 0), x, y, px, py);
      });
      for (let x = 12; x < 23.4; x += 1.6) glint(X(x), top(x) + 1.9, LEA[10], 1);
    });
  })));
  const table = bake(() => {
    part(() => {
      cyl(32, 40, 4, 19, wood);
      ell(34, 59, 7.2, 2.6, gloss(WD));
      ell(34, 57.6, 3, 1, WD);
    });
    part(() => {
      rr(25, 39, 18, 3.2, 0.8, grain(WD, 0.2, 2.2, 0.4));
      line(26, 39.3, 41.5, 39.3, WD[11]);
      rect(26, 42, 16, 1.2, WD[1]);
    });
    part(() => {
      cyl(33, 27, 2, 10.4, GLD);
      ell(34, 37.6, 4.2, 1.8, gloss(GLD));
      ell(34, 33, 1.7, 1.1, GLD);
    });
    part(() => {
      rr(26.6, 36, 4.6, 3.2, 1, ramp("a8a4c4 d8d4ec f4f0ff ffffff"));
      ring(31.4, 37.4, 1.4, 1.2, 0.5, hex("#d8d4ec"));
      ell(28.9, 36.2, 2.1, 0.55, hex("#8a4828"));
    });
  });
  const shade = [0, 1].map((on) => bake(() => {
    part(() => {
      poly([[30, 19], [38, 19], [42, 29], [26, 29]], (v, x, y, px, py) => {
        const u = (x - 34) / (4 + (y - 19) * 0.42);
        const pleat = Math.sin(u * 11) * 0.11;
        return tone(SHD, (on ? 0.86 : 0.48) - u * 0.24 + (y - 19) / 44 + pleat, px, py);
      });
      rect(29.6, 18.6, 8.8, 1.4, SHD[on ? 4 : 1]);
      rect(25.8, 28.2, 16.4, 1.3, GLD[on ? 8 : 3]);
      for (let x = 27; x < 42; x += 2) ell(x, 30, 0.55, 0.9, SHD[on ? 9 : 4]);
    });
    part(() => { rr(33, 16.4, 2, 3, 0.6, GLD); ell(34, 15.6, 1.2, 1.2, GLD); });
  }));
  const scene = (t) => {
    const sink = Math.round(1.6 * (1 - Math.cos(t * TAU / 24)));
    const lit = t % 48 >= 4;
    stamp(backs);
    stamp(cushion[sink][0]);
    stamp(cushion[sink][1]);
    stamp(table);
    stamp(shade[lit ? 1 : 0]);
    for (let k = 0; k < 7; k++) {
      glint(28.4 + Math.sin((k * 0.6 + t / 4) * 1.5708) * 0.9, 34.4 - k * 0.7, k < 4 ? hex("#f4f2ff") : hex("#c8c4e0"), k < 5 ? 2 : 1);
    }
    if (lit) {
      for (let y = 30.5; y < 38; y += 1.3) {
        const c = hex(Math.floor(y * 1.6 - t / 2) % 3 ? "#ffe478" : "#fff8c0");
        glint(26.6 - (y - 31) / 2, y, c, 1); glint(41.6 + (y - 31) / 2, y, c, 1);
      }
      spark(34, 10, t % 16 < 8 ? 2 : 1, hex("#ffd040"));
    }
  };
  return play(48, scene);
})();
return booth_seat_hi;
},
function(){
const egg_cream_soda_hi = (() => {
  // 泡立つエッグクリーム　12fps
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

  const GLS = ramp("41618e 6a8cb8 9cc0e4 c8e4f8 eefaff ffffff");
  const COC = ramp("260e0a 3a1a14 5c2c1c 86462a ac6838 cc8c50 f0b878");
  const CRM = ramp("8a5034 a86c48 c89468 e4bc90 f4dcb4 fff2da");
  const FOM = ramp("9486a0 b4a4b8 d8ccd8 f2ecf0 ffffff");
  const SIL = ramp("3c4262 5d6684 98a4c0 d0dcec ffffff");
  const foam = (v, x, y, px, py) => {
    const b = vn(x * 1.25, y * 1.25);
    return tone(FOM, v + (b > 0.68 ? -0.17 : b < 0.28 ? 0.1 : 0) + (h2(px, py) - 0.5) * 0.08, px, py);
  };
  const foot = bake(() => {
    part(() => {
      ell(34, 61.4, 13.4, 2.9, GLS);
      ell(34, 60.6, 10.5, 1.6, GLS[9]);
    });
  });
  const scene = (t) => {
    const a = t * TAU / 24;
    const rise = (1 - Math.cos(t * TAU / 48)) / 2;
    const sx = Math.sin(a) * 4;
    stamp(foot);
    part(() => {
      poly([[19, 18], [49, 18], [45, 59], [43, 60.4], [25, 60.4], [23, 59]], (v, x, y, px, py) => {
        const hw = 15 - (y - 18) * 0.098, u = (x - 34) / hw;
        const f = (((u * 5.2) % 1) + 1) % 1;
        const rib = f < 0.2 ? 0.2 : f > 0.82 ? -0.13 : 0;
        const edge = Math.abs(u) > 0.9 ? 0.12 : 0;
        if (y < 25) return tone(GLS, 0.66 - u * 0.24 + rib + edge, px, py);
        if (y > 57) return tone(GLS, 0.6 - u * 0.3 + rib + (y > 58.6 ? -0.3 : 0.1), px, py);
        const mixY = 33 + 2 * Math.sin(x * 0.35 - a);
        const sw = vn(x * 0.45 + Math.sin(a + y * 0.2), y * 0.3 - t / 8) - 0.5;
        if (y < mixY) return tone(CRM, 0.62 - u * 0.36 + rib + sw * 0.24 + edge, px, py);
        const near = y < mixY + 2.4 ? (mixY + 2.4 - y) * 0.11 : 0;
        return tone(COC, 0.52 - u * 0.34 + rib - (y - 33) / 90 + near + sw * 0.14 + edge, px, py);
      });
    });
    for (let y = 26; y < 56; y += 0.45) {
      if (y % 13 < 10.5) { glint(23.4 + (y - 18) / 11, y, y % 13 < 8 ? GLS[10] : GLS[8], 2); }
      if (y > 33 && y % 17 < 9) glint(42.6 - (y - 18) / 12, y, CRM[5], 1);
    }
    for (let i = 0; i < 12; i++) {
      const y = 55 - ((t * 0.5 + i * 7) % 24);
      const x = 28 + (i * 11) % 14 + Math.sin(a + i);
      const c = i % 2 ? hex("#e4bc90") : hex("#fff0d8");
      if (i % 3 === 0) { glint(x, y - 0.45, c, 1); glint(x - 0.45, y, c, 1); glint(x + 0.45, y, c, 1); glint(x, y + 0.45, c, 1); }
      else glint(x, y, c, i % 2 ? 1 : 2);
    }
    part(() => {
      seg(34 - sx * 0.6, 48, 47 + sx, 5, 1.2, 1.4, SIL);
      ell(47 + sx, 5.5, 2.6, 2.6, gloss(SIL));
      ring(47 + sx, 5.5, 1.5, 1.5, 0.45, SIL[3]);
    });
    part(() => { ell(34 - sx * 0.6, 49.5, 3, 4.2, SIL); ell(34.4 - sx * 0.6, 49.8, 1.8, 2.9, SIL[5]); }, COC[3]);
    line(34 - sx * 0.6, 45.4, 37.5 - sx * 0.4, 37, SIL[10]);
    part(() => {
      const h = rise * 4;
      rr(19, 18, 30.6, 6.4, 2, foam);
      ell(25, 18 - h * 0.4, 7, 5.5, foam);
      ell(43, 18 - h * 0.5, 7, 5.5, foam);
      ell(34, 15 - h, 9, 7, foam);
      ell(29 + sx * 0.5, 20 - h * 0.3, 5, 3.5, foam);
      ell(40 - sx * 0.5, 21, 5, 3, foam);
      area(19.6, 22, 48.6, 28, (x, y, px, py) => {
        const d = 24.2 + Math.abs(Math.sin(x * 0.7)) * 2.2;
        return y > d ? 0 : foam((y > d - 0.8 ? 0.28 : 0.82) - (x - 34) / 60, x, y, px, py);
      });
    });
    for (const [bx, by, r] of [[27, 17, 1], [37, 12, 1.3], [41, 19, 0.9], [32, 21, 0.8], [23, 20, 0.7], [44, 15, 0.8], [33, 9.5, 0.7]]) {
      const y = by - rise * 2.6;
      ring(bx, y, r, r, 0.45, FOM[3]);
      glint(bx - r * 0.5, y - r * 0.5, WH, 1);
    }
    part(() => {
      seg(43 + sx * 0.75, 17, 47 + sx, 5, 0.9, 0.95, SIL);
    });
    for (let x = 19.6; x < 48.6; x += 0.45) glint(x, 26.4 + Math.sin((x - 19) / 30 * Math.PI) * 0.9, x % 9 < 6 ? GLS[11] : GLS[6], 1);
    if (t % 24 < 12) spark(13, 13, t % 24 < 6 ? 2 : 1, hex("#9cd4ff"));
    else spark(56, 36, t % 24 < 18 ? 2 : 1, hex("#9cd4ff"));
  };
  return play(48, scene);
})();
return egg_cream_soda_hi;
},
function(){
const jumping_jack_puppet_hi = (() => {
  // 紐引き手足人形　12fps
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

  const RD = ramp("4a0820 6e0f2a a31a30 d8303a f45a44 ff9070");
  const BL = ramp("101c4a 1a2c6e 2448a8 3470d8 58a0f4 a8d4ff");
  const YL = ramp("5e3408 8a5412 cf8d1e ffc43a ffe878 fff8c8");
  const SK = ramp("8a4a3a b86a4a e79a72 ffc79c ffe4c8 fff4e4");
  const SHOE = ramp("24100c 3a1c18 5c2c1c 86462a ac6838 d89860");
  const wood = (r) => (v, x, y, px, py) => tone(r, v + (vn(x * 1.7 + vn(x * 0.3, y * 0.3) * 3, y * 0.2) - 0.5) * 0.22, px, py);
  const R = wood(RD), B = wood(BL), F = wood(SK);
  const cordC = hex("#c89058"), cordD = hex("#8a5a30");
  function rope(x, y0, y1) {
    for (let y = y0; y < y1; y += 0.45) glint(x - 0.2, y, Math.floor(y * 1.6) % 2 ? cordC : cordD, 2);
  }
  function pin(x, y, r) {
    ell(x, y, r, r, YL);
    line(x - r * 0.5, y, x + r * 0.5, y, YL[2]);
  }
  const torso = bake(() => {
    part(() => {
      poly([[27, 24], [41, 24], [43, 42], [25, 42]], (v, x, y, px, py) => {
        const left = x < 34;
        return (left ? R : B)(0.68 - Math.abs(x - 30) / 30 - (y - 24) / 70, x, y, px, py);
      });
      line(34, 27, 34, 40, K);
      for (const [x, y] of [[29.5, 32], [38.5, 36], [30, 37.5], [38, 30]]) {
        poly([[x, y - 1.8], [x + 1.6, y], [x, y + 1.8], [x - 1.6, y]], YL);
      }
      for (let y = 30; y <= 38; y += 4) pin(34, y, 1.25);
      rr(25, 39.6, 18.4, 2.6, 0.8, YL);
      for (let x = 27; x < 42; x += 3) glint(x, 40.6, YL[2], 2);
    });
  });
  const head = bake(() => {
    part(() => {
      for (let i = -2; i <= 2; i++) {
        poly([[34 + i * 4 - 3, 22], [34 + i * 4 + 3, 22], [34 + i * 4, 28.4]], i % 2 ? YL : ramp("b8a888 e8d8bc fff4dc ffffff"));
        ell(34 + i * 4, 28.4, 0.9, 0.9, YL);
      }
    });
    part(() => {
      ell(34, 17, 8.6, 7.6, F);
      for (const x of [31.4, 37.6]) {
        ell(x, 16.6, 1.1, 1.6, K); glint(x - 0.6, 15.6, WH, 1);
      }
      path([[29.8, 15], [30.6, 14], [31.8, 13.8], [33, 14.8]], hex("#6a3020"), 2);
      path([[36, 14.8], [37.2, 13.8], [38.4, 14], [39.2, 15]], hex("#6a3020"), 2);
      ell(34.4, 18.8, 1.8, 1.7, ramp("8a0e20 c81c30 ff5a5a ffb0a0"));
      ell(29, 19.8, 1.8, 1.2, ramp("e8706a ff8a80 ffac9a", 5)); ell(39.8, 19.8, 1.8, 1.2, ramp("e8706a ff8a80 ffac9a", 5));
      path([[30.6, 20.8], [32.4, 22.4], [34.4, 23], [36.4, 22.4], [38.2, 20.8]], hex("#a31a30"), 2);
      path([[32.6, 22], [34.4, 22.2], [36.2, 22]], WH, 1);
    });
  });
  const cap = bake(() => {
    part(() => {
      ell(34, 10, 7.2, 4.2, wood(YL));
      rr(26.8, 10.8, 15, 2.4, 0.8, YL);
      for (let x = 28; x < 41; x += 2.6) glint(x, 11.6, RD[6], 2);
    });
  });
  const scene = (t) => {
    const u = (t % 24) / 24;
    const o = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : u < 0.85 ? 1 - (u - 0.55) / 0.3 : 0;
    const e = o * o * (3 - 2 * o);
    rope(34, 2.4, 8);
    part(() => { ring(34, 3, 2, 2, 0.8, YL[7]); });
    rope(34, 42, 55 + e * 5);
    part(() => { ell(34, 57 + e * 5, 2.4, 2.4, RD); rect(33.2, 54.2 + e * 5, 1.6, 1.2, YL); });
    const limb = (sx, sy, ang, l1, l2, r, c1, c2, tip) => {
      const mx = sx + Math.cos(ang) * l1, my = sy + Math.sin(ang) * l1;
      const ex = mx + Math.cos(ang) * l2, ey = my + Math.sin(ang) * l2;
      part(() => seg(sx, sy, mx, my, r, r, c1));
      part(() => {
        seg(mx, my, ex, ey, r, r - 0.3, c2);
        const cx = mx + Math.cos(ang) * (l2 - 2.4), cy = my + Math.sin(ang) * (l2 - 2.4);
        seg(cx - Math.sin(ang) * r, cy + Math.cos(ang) * r, cx + Math.sin(ang) * r, cy - Math.cos(ang) * r, 0.7, 0.7, YL);
      });
      part(() => ell(ex, ey, r + 0.9, r + 0.9, tip));
      part(() => { pin(sx, sy, 1.7); pin(mx, my, 1.1); });
    };
    for (const s of [-1, 1]) {
      const la = Math.PI / 2 - s * (0.08 + 0.82 * e);
      limb(34 + s * 4, 40, la, 8, 8, 2.8, s < 0 ? R : B, s < 0 ? B : R, SHOE);
    }
    stamp(torso);
    for (const s of [-1, 1]) {
      const aa = Math.PI / 2 - s * (0.3 + 1.75 * e);
      limb(34 + s * 8, 27, aa, 8, 7, 2.5, s < 0 ? B : R, s < 0 ? R : B, F);
    }
    stamp(head);
    const bob = e * 2 * Math.sin(t * TAU / 8);
    for (const s of [-1, 1]) {
      part(() => {
        const c = s < 0 ? R : B;
        seg(34 + s * 4, 10, 34 + s * 11, 7, 4, 2.5, c);
        seg(34 + s * 11, 7, 34 + s * 14, 13 + bob, 2.5, 1.2, c);
        line(34 + s * 5, 9, 34 + s * 11, 7, YL[9]);
      });
      part(() => {
        const bx = 34 + s * 14, by = 15.2 + bob;
        ell(bx, by, 2.7, 2.7, gloss(YL));
        line(bx - 1.6, by + 0.6, bx + 1.6, by + 0.6, K);
        ell(bx, by + 1.5, 0.6, 0.6, K);
        glint(bx - 1.3, by - 1.4, WH, 2);
      });
    }
    stamp(cap);
    if (e > 0.9) { spark(8, 48, 2, hex("#ffd040")); spark(60, 48, 2, hex("#ffd040")); }
  };
  return play(48, scene);
})();
return jumping_jack_puppet_hi;
},
function(){
const kabaddi_raid_hi = (() => {
  // カバディの攻め込み　12fps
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

  const SK1 = ramp("4a1e14 7a3c24 aa5c34 d4834c f0aa72 ffd0a0");
  const SK2 = ramp("5a2a1a 8a4a2c bc6e42 e49a64 fcc490 ffe2bc");
  const OR = ramp("5a1808 8a2c10 c04818 ee6c20 ff9a38 ffc46a");
  const BL = ramp("0a1436 14245a 1e3c8c 2c5cc4 4c88ec 90c0ff");
  const MAT = ramp("5a361e 8a5434 b87848 d89c60 ecbc80 fcd8a0");
  const court = bake(() => {
    part(() => {
      poly([[11, 46], [57, 46], [64, 62], [4, 62]], rough(MAT, 0.16, 0.5));
      rect(4, 62, 61, 1.4, MAT[1]);
    });
    poly([[12, 47], [56, 47], [59, 53], [9, 53]], rough(ramp("b87848 d89c60 ecbc80 fcd8a0 ffe8c0"), 0.14, 0.5));
    for (const x of [18, 50]) line(x, 46.4, x + (x < 34 ? -5 : 5), 61.6, MAT[2]);
    poly([[33, 46], [36, 46], [38, 62], [34, 62]], rough(ramp("c8c0b8 f4f0e8 ffffff"), 0.2));
    line(9, 53, 59, 53, MAT[11]);
  });
  function fighter(X, y, f, shirt, skin, hand, lean, hair) {
    const hx = X + f * (4 + lean * 3), hy = y - 25 + lean * 4;
    const cl2 = weave(shirt, 0.06);
    part(() => {
      const far = (v, a, b, px, py) => tone(skin, v * 0.72, px, py);
      seg(X - f * 1, y - 11, X - f * 8, y - 6, 3, 2.5, far);
      seg(X - f * 8, y - 6, X - f * 10, y - 1, 2.6, 1.8, far);
      seg(X - f * 10, y - 0.6, X - f * 7.6, y, 1.1, 1, far);
      seg(X + f * 2, y - 17, X - f * 4, y - 14, 2.2, 1.7, far);
      ell(X - f * 4.6, y - 13.6, 1.7, 1.7, far);
    });
    part(() => {
      seg(X + f * 1, y - 11, X + f * 7, y - 8, 3.2, 2.7, skin);
      seg(X + f * 7, y - 8, X + f * 7, y - 1, 2.7, 1.8, skin);
      seg(X + f * 6.6, y - 0.4, X + f * 10, y - 0.2, 1.3, 1, skin);
      line(X + f * 9, y - 0.6, X + f * 9, y + 0.6, skin[3]);
    });
    part(() => {
      seg(X, y - 11, X + f * (2 + lean * 2), y - 18 + lean * 2, 4.5, 5.1, cl2);
      ell(X - f * 1, y - 11, 5.1, 3.3, weave(ramp("0c0812 1c1424 342844 50406c 76649a"), 0.08));
      seg(X - f * 5, y - 12.6, X + f * 3.4, y - 12.8, 0.6, 0.6, shirt[11]);
      const nx = X + f * 1.6 + lean * f;
      path([[nx - 0.8, y - 16.4], [nx + 0.4, y - 17.2], [nx + 0.4, y - 13.8]], WH, 2);
    });
    part(() => {
      ell(hx, hy, 6, 6, skin);
      ell(hx - f * 5.2, hy + 0.6, 1.4, 1.7, skin);
      ell(hx - f * 1.5, hy - 3, 6, 4, grain(hair, 1.4, 0.5, 0.5));
      rect(hx - 4.4, hy - 3.4, 9.6, 1.5, shirt[9]);
      seg(hx - f * 5, hy - 3, hx - f * 8.4, hy - 1.2, 0.9, 0.35, shirt);
      ell(hx + f * 3.1, hy + 0.3, 0.75, 1.15, K); glint(hx + f * 2.9, hy - 0.3, WH, 1);
      line(hx + f * 1.2, hy - 1.2, hx + f * 4.2, hy - (lean > 0.3 ? 0.4 : 1.3), hair[0], 2);
      line(hx + f * 2.4, hy + 3.2, hx + f * 4.4, hy + 2.9, hex("#7a2020"), 2);
      glint(hx + f * 2, hy + 1.8, hex("#e87860"), 2);
      glint(hx + f * 5.6, hy + 1, skin[10], 2);
    });
    part(() => {
      const ex = X + f * (10 + hand * 3), ey = y - 17 + hand;
      seg(X + f * 2, y - 17, ex, ey, 2.5, 1.9, skin);
      seg(ex, ey, ex + f * (3 + hand * 3), ey - 1, 2, 1.4, skin);
      const px = ex + f * (4 + hand * 3), py = ey - 1;
      ell(px, py, 1.9, 2, skin);
      for (const k of [-1.6, -0.2, 1.2]) seg(px, py + k * 0.4, px + f * 2.2, py + k * 1.1, 0.65, 0.5, skin);
      seg(px - f * 0.4, py - 1, px + f * 0.4, py - 2.8, 0.7, 0.5, skin);
      seg(X + f * 2, y - 17, X + f * 4.2, y - 17 + hand * 0.2, 2.9, 2.6, cl2);
    });
  }
  const scene = (t) => {
    const step = (a, b) => cl((t - a) / (b - a));
    const reach = step(0, 16) * (1 - step(24, 30));
    const jump = t >= 24 && t < 38 ? Math.sin((t - 24) / 14 * Math.PI) : 0;
    const back = step(24, 33) * (1 - step(38, 48));
    const grab = step(10, 26) * (1 - step(32, 46));
    stamp(court);
    const ry = 59 - jump * 8;
    const rx = 18 - back * 3 + reach * 2, dx = 52 - grab * 2;
    area(rx - 9, 58.4, rx + 11, 61.4, (x, y) => ((x - rx - 1) ** 2 / (81 - jump * 40) + (y - 59.8) ** 2 / 1.8 < 1 ? MAT[3] : 0));
    area(dx - 11, 54.4, dx + 9, 57.4, (x, y) => ((x - dx + 1) ** 2 / 81 + (y - 55.8) ** 2 / 1.8 < 1 ? MAT[4] : 0));
    fighter(rx, ry, 1, OR, SK1, reach, reach, ramp("08040a 140c14 2c1c24 48303a 6a4a54"));
    fighter(dx, 55, -1, BL, SK2, grab, grab * 0.6, ramp("140804 241008 442014 6a3820 90542c"));
    if (jump > 0.2) {
      for (let i = 0; i < 3; i++) {
        line(22 + i * 2, ry - 2 - i * 5, 26 + i * 2, ry - 2 - i * 5, WH, 2);
        line(20 + i * 2, ry - 2 - i * 5, 22 + i * 2, ry - 2 - i * 5, hex("#c8d8f0"), 1);
      }
    }
    if (t >= 16 && t < 28) spark(34, 30, t % 4 < 2 ? 3 : 2, hex("#ffd040"));
  };
  return play(48, scene);
})();
return kabaddi_raid_hi;
}
]);
