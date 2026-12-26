window.pixelBatch("5511-hi",[
function(){
const dolma_hi = (() => {
  // ぶどう葉の包み煮ドルマ　12fps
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

  const LF = ramp("08200e 14301c 1e4a26 2f6a2e 4a8c38 82bc50 c4e87c");
  const PL = ramp("5c648c 8a90b0 b8c0d8 dce4f0 f8fbff ffffff");
  const LM = ramp("9a6a0c c89414 f0c420 ffe048 fff598");
  const SAU = ramp("a49ca8 c4bcc8 e4dee4 fbf8f4 ffffff");
  const RICE = ramp("a89058 c8b878 e8dcac fff4d0 fffcf0");
  function lemon(cx, cy) {
    part(() => {
      ell(cx, cy, 8, 5.5, rough(LM, 0.18, 1.6));
      ell(cx, cy, 6.4, 4.1, hex("#fff8c8"));
      ell(cx, cy, 5.4, 3.3, (v, x, y, px, py) => {
        const a = Math.atan2((y - cy) * 1.65, x - cx);
        const k = ((a / TAU * 8) % 1 + 1) % 1;
        if (k < 0.1) return hex("#fff8c8");
        return tone(LM, 0.62 + v * 0.2 + (vn(x * 2.4, y * 2.4) - 0.5) * 0.45, px, py);
      });
      ell(cx, cy, 1, 0.7, hex("#fff8c8"));
      glint(cx - 3.6, cy - 2, WH, 2);
    });
  }
  const dish = bake(() => {
    part(() => { ell(34, 45, 29.6, 17.2, gloss(PL, 0.8)); });
    part(() => {
      ell(34, 43.6, 25.4, 13.2, PL[6]);
      ell(34, 44.3, 24.4, 12.2, (v, x, y, px, py) => tone(PL, 0.76 + (y - 44) / 70 + (x - 34) / 160, px, py));
    }, PL[2]);
    tint((x, y, c, px, py) => {
      const d = Math.pow((x - 34) / 27.4, 2) + Math.pow((y - 44.4) / 15.1, 2);
      if (d > 0.945 && d < 1.075) return hex(x < 30 ? "#5c90dc" : "#3c6cc0");
      if (d > 0.885 && d < 0.91) return hex("#8cb0e4");
      return 0;
    });
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      glint(34 + Math.cos(a) * 28.4, 44.6 + Math.sin(a) * 15.9, hex("#3c6cc0"), 1);
    }
  });
  const rolls = bake(() => {
    const roll = (cx, cy, n) => {
      ell(cx + 0.6, cy + 4.4, 7, 2.6, PL[4]);
      part(() => {
        seg(cx + 3, cy - 5, cx - 2, cy + 3, 4.3, 4.3, (v, x, y, px, py) => tone(LF, v * 0.94 + (vn(x * 1.3 + n, y * 1.3) - 0.5) * 0.26 + (v > 0.76 ? 0.14 : 0), px, py));
        path([[cx + 5.6, cy - 6], [cx + 2, cy - 2], [cx + 0.4, cy + 1.6]], LF[2], 2);
        path([[cx + 5.2, cy - 6.2], [cx + 1.6, cy - 2.2]], LF[9]);
        path([[cx + 2, cy - 2], [cx - 1.6, cy - 3.6]], LF[8]);
        path([[cx + 2, cy - 2], [cx + 4.6, cy - 1]], LF[3]);
        path([[cx + 0.8, cy], [cx - 2.8, cy - 0.6]], LF[7]);
        path([[cx + 3.8, cy - 4], [cx + 2, cy - 6.6]], LF[8]);
        path([[cx - 4.6, cy - 2], [cx - 0.6, cy - 0.4], [cx + 2.6, cy + 1.6]], LF[1], 2);
        ell(cx - 2, cy + 3, 3.7, 3.1, LF);
        ell(cx - 2, cy + 3, 2.6, 2.2, (v, x, y, px, py) => {
          const g = vn(x * 2.2 + n, y * 2.2);
          return tone(RICE, 0.7 + (g - 0.5) * 0.9 - (y - cy - 3) * 0.08, px, py);
        });
        glint(cx - 2.6, cy + 2.4, hex("#88b050"), 2); glint(cx - 1, cy + 3.8, hex("#d87830"), 1);
        glint(cx + 2.4, cy - 7.2, WH, 2);
      });
    };
    roll(17, 37, 0); roll(29, 34, 1); roll(41, 34, 2); roll(53, 37, 3);
    roll(24, 45, 4); roll(37, 43, 5);
    part(() => {
      ell(49, 45, 10.2, 7.2, gloss(ramp("102c58 1c4478 2c64a8 4c90d4 90c4f4 e0f4ff")));
      for (let k = -3; k <= 3; k++) glint(49 + k * 2.4, 49.4 - k * k * 0.18, hex("#e0f4ff"), 2);
    });
    part(() => {
      ell(49, 43, 8.2, 4.3, SAU);
      path([[45.6, 43.4], [47.6, 41.8], [50, 42.2], [51, 43.4], [49.4, 44.2]], SAU[1], 2);
      for (const [x, y] of [[51, 42], [47, 44.4], [52.6, 43.6], [48.4, 41]]) glint(x, y, hex("#4a8c38"), 2);
      glint(46, 41.6, WH, 2);
    });
    lemon(17, 50);
    lemon(29, 53);
  });
  const scene = (t) => {
    const p = (1 - Math.cos(t * TAU / 48)) / 2;
    stamp(dish);
    stamp(rolls);
    const pos = [[17, 37], [29, 34], [41, 34], [53, 37], [24, 45], [37, 43]];
    pos.forEach(([cx, cy], n) => {
      const k = (t + n * 7) % 24;
      if (k >= 8) return;
      glint(cx + 3 - k * 0.5, cy - 6 + k * 0.8, WH, k > 1 && k < 6 ? 3 : 2);
      glint(cx + 1.8 - k * 0.5, cy - 5.4 + k * 0.8, hex("#d4f8a0"), 2);
    });
    const dy = p * 5;
    line(40, 45.6 + dy * 0.4, 40, 46 + dy, hex("#a0c838"), 2);
    part(() => { ell(40.3, 46.8 + dy, 1, 1.3, ramp("709020 a0c838 d8f070 f8ffc0")); });
    spark(12, 27, t % 24 < 12 ? 2 : 0, hex("#ffe070"));
    spark(54, 25, t % 24 < 12 ? 0 : 2, hex("#ffe070"));
    for (let k = 0; k < 18; k++) {
      const h = k * 0.45, c = k < 12 ? hex("#e8e4f8") : hex("#c4c0dc"), sz = k < 6 || k > 13 ? 1 : 2;
      glint(20 + Math.sin(h * 0.9 + t * TAU / 24) * 1.5, 25 - h - (t % 4) / 2, c, sz);
      glint(40 + Math.sin(h * 0.9 + 2 + t * TAU / 24) * 1.5, 23 - h - (t % 4) / 3, c, sz);
    }
  };
  return play(48, scene);
})();
return dolma_hi;
},
function(){
const soymilk_maker_hi = (() => {
  // 家庭用の豆乳メーカー　12fps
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

  const WT = ramp("626888 8a90ae b4bcd4 dae0ee f6f8fc ffffff");
  const BEAN = ramp("70420e a86c20 d49a38 f0c864 ffe8a0 fff8d0");
  const DK = ramp("161a2c 2c3048 444a68 646c8c 949cbc");
  const AIR = ramp("80a4cc a0bcdc c0d8f0 e0f0fc");
  const WATER = ramp("34689c 4c88bc 6cacd8 94ccec bce4f8 e8faff");
  const MILK = ramp("a89878 c8b898 e4d8bc f8f0da fffbee ffffff");
  const lower = bake(() => {
    part(() => {
      const m = gloss(WT);
      seg(48, 27, 56, 29, 2.6, 2.6, m); seg(56, 29, 56, 43, 2.6, 2.6, m); seg(56, 43, 47, 47, 2.6, 2.6, m);
    });
    part(() => {
      cyl(17, 50, 34, 9, WT);
      ell(34, 58.4, 17, 3.6, (v, x, y, px, py) => tone(WT, 0.72 - Math.abs(x - 26) / 40, px, py));
      rect(17, 50, 34, 2.2, WT[3]);
      line(17.4, 52.4, 50.6, 52.4, WT[10]);
      rr(26.6, 53, 14.8, 5.4, 1.2, DK);
      rect(28.4, 54, 5.4, 3.2, DK[2]);
    });
  });
  const lid = bake(() => {
    part(() => {
      cyl(17, 18, 34, 8, WT);
      ell(34, 18, 17, 5, gloss(WT, 0.72));
      ring(34, 18, 14.4, 3.9, 0.55, WT[5]);
      rect(17, 25, 34, 1.3, WT[1]);
      rect(20, 21.8, 28, 1.3, hex("#4ac890")); line(21, 21.9, 34, 21.9, hex("#a8f8d0"));
    });
    part(() => {
      ell(34, 15.2, 7.2, 3.1, gloss(DK));
      ell(34, 14, 5, 1.5, DK[7]);
    });
    part(() => { ell(43, 17, 2.6, 1.7, WT); glint(42, 16.2, WH, 2); });
  });
  const scene = (t) => {
    const a = t * TAU / 16;
    const milk = t < 28 ? t / 28 : t < 40 ? 1 : 1 - (t - 40) / 8;
    stamp(lower);
    const on = t % 8 < 4;
    for (const x of [29.2, 30.4, 31.6]) glint(x, 55, hex(on ? "#60ff90" : "#30a860"), 2);
    glint(36, 55, hex("#ffb040"), 3); glint(38.4, 55, hex("#ffb040"), 3);
    part(() => {
      poly([[18, 25], [50, 25], [48, 50], [20, 50]], (v, x, y, px, py) => {
        const u = (x - 34) / 16;
        const edge = Math.abs(u) > 0.86 ? 0.2 : 0;
        const swirl = 30 + Math.sin(x * 0.32 - a) * 1.5 + u * u * 3 - 2;
        if (y < swirl) return tone(AIR, 0.7 - u * 0.4 + edge, px, py);
        const spiral = Math.sin(Math.hypot(x - 34, (y - 40) * 1.5) * 0.75 - a * 2 + Math.atan2(y - 40, x - 34) * 2);
        const foam = y < swirl + 1.3 ? 0.24 : 0;
        if (vn(x * 0.33 + Math.cos(a) * 2, y * 0.33 + Math.sin(a) * 2) * 0.8 + 0.1 < milk) return tone(MILK, 0.66 - u * 0.34 + spiral * 0.2 + foam + edge, px, py);
        return tone(WATER, 0.54 - u * 0.32 + spiral * 0.26 + foam + edge, px, py);
      });
    });
    const count = Math.round(14 * (1 - milk));
    for (let i = 0; i < count; i++) {
      const q = a * 1.5 + i * 2.4, r = 3 + (i * 5) % 11;
      const x = 34 + Math.cos(q) * r, y = 40 + Math.sin(q) * r * 0.5 + (i % 3) - 1;
      part(() => {
        ell(x, y, 1.9, 1.5, BEAN);
        line(x - 0.6, y + 0.4, x + 0.8, y - 0.1, BEAN[3]);
      }, BEAN[1]);
    }
    part(() => {
      cyl(33, 25, 2, 20, DK);
      const w = Math.abs(Math.cos(t * TAU / 8)) * 6 + 2;
      seg(34 - w, 44.4, 34, 45.4, 0.7, 1.1, gloss(WT, 0.6)); seg(34, 45.4, 34 + w, 46.4, 1.1, 0.7, WT);
      ell(34, 45.3, 1.6, 1.3, DK);
    });
    for (let y = 27.5; y < 48; y += 0.45) {
      const g = y % 13;
      if (g < 10) glint(21.4 + (y - 25) / 16, y, hex(g < 7 ? "#ffffff" : "#d8f0ff"), 2);
      if (g < 5) glint(23.4 + (y - 25) / 16, y, hex("#d8f0ff"), 1);
    }
    for (let y = 31; y < 45; y += 2.5) {
      const w = (y - 31) % 5 === 0 ? 2.6 : 1.4;
      line(46.6 - w - (y - 25) / 14, y, 46.6 - (y - 25) / 14, y, WT[3]);
    }
    stamp(lid);
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 7 + Math.sin(k * TAU + i) * 3, y = 12 - k * 8;
      const r = 2.7 - k * 1.7;
      area(x - r, y - r, x + r, y + r, (u, v, px, py) => {
        const d = Math.hypot(u - x, v - y) / r;
        if (d > 1 || (d > 0.7 && k > 0.55 && ((px + py) & 1))) return 0;
        return (v - y) + (u - x) > r * 0.45 ? hex("#c8d0e8") : WH;
      });
    }
  };
  return play(48, scene);
})();
return soymilk_maker_hi;
},
function(){
const pencil_cap_hi = (() => {
  // 金属の鉛筆キャップ　12fps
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

  const SIL = ramp("333a54 4c5470 747e9c a4aec8 d0daea f4f8ff ffffff");
  const GRN = ramp("062a22 0e3c30 18603c 28884a 48b05c 90e080 d0ffb8");
  const WOOD = ramp("84502a a86c3c d89c60 f4c488 ffe4b8 fff4dc");
  const LEAD = ramp("14121e 262436 443e58 6c6684 a49eb8");
  const metal = (v, x, y, px, py) => tone(SIL, v + (vn(x * 4.5, y * 0.18) - 0.5) * 0.16, px, py);
  const pencil = bake(() => {
    part(() => {
      poly([[26, 39.6], [33, 26.6], [34, 25.4], [35, 25.4], [36, 26.6], [42.8, 39.6]], (v, x, y, px, py) => {
        return tone(WOOD, 0.82 - (x - 27) / 22 + (vn(x * 1.8, y * 0.3 + Math.abs(x - 34) * 0.2) - 0.5) * 0.34, px, py);
      });
      poly([[31.8, 29], [33.6, 25.6], [35.4, 25.6], [37.2, 29], [35.6, 29.8], [34.4, 29], [33.2, 30]], (v, x, y, px, py) => tone(LEAD, x < 34 ? 0.66 : 0.3, px, py));
      glint(33.6, 26.4, LEAD[12], 2);
    });
    part(() => {
      for (let i = 0; i < 3; i++) {
        const x = 26 + i * 6 - (i ? 0.4 : 0), w = 5.8 + (i === 1 ? 0.6 : 0);
        const lv = [0.72, 0.56, 0.34][i];
        rect(x, 39, w, 22, (v, a, b, px, py) => tone(GRN, lv - (a - x - w / 2) * 0.035 + (vn(a * 3, b * 0.2) - 0.5) * 0.12, px, py));
        ell(x + w / 2, 39.2, w / 2, 2.4, GRN[[8, 7, 4][i]]);
      }
      line(31.6, 40.6, 31.6, 56.6, GRN[11], 2); line(37.8, 40.6, 37.8, 56.6, GRN[3]);
      line(28, 42, 28, 54, GRN[10]);
      rect(26, 57, 17, 2.2, ramp("8a5a10 c89020 ffd85a fff5b0"));
      for (let y = 45; y < 53; y += 2) line(33.4, y, 36, y, hex("#e8d070"), 1);
    });
    part(() => {
      ell(34.4, 61, 8.6, 2.2, GRN[1]);
      ell(34.4, 61, 2.2, 1.1, LEAD[6]);
    });
  });
  const caps = [0, 1, 2].map((mode) => bake(() => {
    const flex = mode === 1 ? 1 : 0, w = 11 + flex, top = 22;
    part(() => {
      cyl(34 - w, top + 4, w * 2 + 1, 21, metal);
      ell(34.5, top + 5, w + 0.5, 5, (v, x, y, px, py) => metal(v + 0.1, x, y, px, py));
      ell(32, top + 2.6, 4.2, 1.3, SIL[11]);
      rr(34 - w - 1.2, top + 22.6, w * 2 + 3.4, 3.8, 1.2, metal);
      line(34 - w, top + 23, 34 + w + 1, top + 23, SIL[12]);
      for (const y of [9, 12]) {
        line(34 - w, top + y, 34 + w + 1, top + y, SIL[2], 2);
        line(34 - w, top + y + 1, 34 + w + 1, top + y + 1, SIL[10]);
      }
      const g2 = mode ? 2.4 : 1.2;
      poly([[34, top + 14.4], [34.7, top + 14.4], [34.4 + g2, top + 26.4], [34.4 - g2 * 0.5, top + 26.4]], K);
      line(33.2 - (mode ? 0.3 : 0), top + 16, 32.8 - (mode ? 0.8 : 0), top + 22, SIL[11], 2);
      ell(34.4, top + 14.6, 1.2, 1.2, SIL[2]);
      for (let x = 34 - w + 2; x < 34 + w; x += 2.4) glint(x, top + 20.6, SIL[x < 30 ? 9 : 4], 1);
    });
  }));
  const scene = (t) => {
    const ease = (k) => k * k * (3 - 2 * k);
    let off;
    if (t < 8) off = -19;
    else if (t < 16) off = -19 * (1 - ease((t - 8) / 8));
    else if (t < 36) off = 0;
    else off = -19 * ease((t - 36) / 12);
    stamp(pencil);
    const mode = t >= 14 && t < 24 ? (t < 19 ? 1 : 2) : 0;
    stamp(caps[mode], 0, D(off));
    if (t >= 18 && t < 34) {
      const x = 24 + (t - 18) * 1.4;
      for (let y = 4; y < 22; y += 0.45) {
        const xx = x - (y - 4) * 0.35;
        if (xx >= 24 && xx <= 44) {
          glint(xx, 23 + off + y, WH, 3);
          glint(xx + 1.3, 23 + off + y, hex("#d8f4ff"), 1);
        }
      }
    }
    if (t >= 15 && t < 22) {
      const d = (t - 15) / 2, c = hex("#ffc030");
      for (const s of [-1, 1]) {
        line(34 + s * (16 + d), 47, 34 + s * (20 + d), 47, c, 2);
        line(34 + s * (15 + d), 42, 34 + s * (18 + d), 39, c, 2);
        line(34 + s * (15 + d), 52, 34 + s * (18 + d), 55, c, 2);
      }
    }
    spark(13, 16, t % 24 < 12 ? 2 : 1, hex("#ffd85a"));
    spark(55, 30, t % 24 < 12 ? 1 : 2, hex("#ffd85a"));
  };
  return play(48, scene);
})();
return pencil_cap_hi;
},
function(){
const bike_share_dock_hi = (() => {
  // 共有自転車の貸出ポート　12fps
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

  const TL = ramp("04303c 0c4a58 12788a 1cacb4 48dcd0 b0fff0");
  const PST = ramp("23283e 3c4260 5c6486 8a94b4 c0cade eef4ff");
  const OR = ramp("8a4a10 b86818 f4a030 ffd070 fff0b0");
  const TIRE = hex("#2c2438"), TIRE2 = hex("#4c4460"), RIM = hex("#c8d0e0"), SPOKE = hex("#8a94b4");
  function wheel(cx, cy, rot) {
    part(() => {
      ring(cx, cy, 7.3, 7.3, 1.9, (v, x, y, px, py) => (v > 0.72 ? TIRE2 : TIRE));
      ring(cx, cy, 5.4, 5.4, 1, (v) => (v > 0.6 ? WH : v > 0.4 ? RIM : SPOKE));
    });
    for (let k = 0; k < 10; k++) {
      const a = rot + k * TAU / 10;
      line(cx, cy, cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4, k % 5 ? SPOKE : RIM);
    }
    glint(cx + Math.cos(rot) * 4.2 - 0.4, cy + Math.sin(rot) * 4.2 - 0.4, OR[9], 2);
    ell(cx, cy, 1.4, 1.4, PST);
  }
  function bike(x, y, rot) {
    wheel(x, y, rot); wheel(x + 21, y, rot);
    part(() => {
      const m = gloss(TL, 0.7);
      seg(x, y, x + 8, y - 8, 0.95, 0.95, m);
      seg(x, y, x + 10, y, 0.9, 0.9, m);
      seg(x + 10, y, x + 8, y - 8, 1.2, 1.2, m);
      seg(x + 10, y, x + 18, y - 8, 1.6, 1.6, m);
      seg(x + 8, y - 7, x + 17, y - 8, 1.15, 1.15, m);
      seg(x + 17, y - 10, x + 21, y, 1.15, 1.15, m);
      seg(x + 8, y - 8, x + 7.2, y - 10, 0.8, 0.8, PST);
    });
    part(() => {
      seg(x + 5, y - 11, x + 9.6, y - 10.8, 1.05, 0.8, ramp("14101c 2c2438 5a4a70 8a7aa0"));
      seg(x + 17, y - 10.4, x + 17, y - 13, 0.6, 0.6, PST);
      seg(x + 14.4, y - 13.2, x + 17.8, y - 13, 0.75, 0.75, TIRE);
      ell(x + 14.6, y - 13.2, 1, 0.9, TL);
      rr(x + 19, y - 11.2, 6.2, 4.4, 0.8, (v, a, b, px, py) => tone(OR, v * 0.85 + ((px % 3 === 0 || py % 3 === 0) ? -0.18 : 0.06), px, py));
      line(x + 19, y - 11, x + 25, y - 11, OR[11]);
      ell(x + 10, y, 2.3, 2.3, PST);
      ring(x + 10, y, 1.3, 1.3, 0.5, TIRE);
      line(x + 10, y, x + 10 + Math.cos(rot) * 3, y + Math.sin(rot) * 3, TIRE, 2);
      line(x + 9 + Math.cos(rot) * 3, y + Math.sin(rot) * 3, x + 11 + Math.cos(rot) * 3, y + Math.sin(rot) * 3, TIRE, 2);
    });
  }
  function dock(x, y, lit) {
    part(() => {
      cyl(x, y - 13, 4, 19, PST);
      rr(x - 0.3, y - 15.4, 4.6, 4.2, 1.2, PST);
      rr(x - 1.4, y + 4.6, 6.8, 2.6, 0.8, PST);
      rr(x + 3.6, y - 3.4, 3.8, 3.8, 0.8, PST);
      line(x + 1, y - 7, x + 1, y + 2, PST[10]);
      for (const k of [0, 2, 4]) glint(x + 0.4, y - 5 + k, PST[2], 2);
    });
    ell(x + 2, y - 10, 1.4, 1.8, hex(lit ? "#48ff78" : "#ff4a48"));
    glint(x + 1, y - 11.2, hex(lit ? "#e0ffe8" : "#ffd0c8"), 2);
  }
  const rail = bake(() => {
    part(() => { seg(20, 27, 7, 60, 1.7, 1.7, gloss(PST)); });
    dock(17, 21, false);
    bike(31, 20, 0.4);
    dock(11, 37, false);
    bike(24, 37, 0.4);
  });
  const scene = (t) => {
    const ease = (k) => k * k * (3 - 2 * k);
    let dx = 0;
    if (t >= 12 && t < 26) dx = 10 * ease((t - 12) / 14);
    else if (t >= 26 && t < 34) dx = 10;
    else if (t >= 34 && t < 46) dx = 10 * (1 - ease((t - 34) / 12));
    const open = t >= 8 && t < 46;
    stamp(rail);
    dock(5, 54, open);
    bike(17 + dx, 54, 0.4 + dx * 0.55);
    if (t >= 8 && t < 16) spark(7, 40, t < 12 ? 3 : 2, hex("#48ff78"));
    if (t >= 14 && t < 26) {
      for (let i = 0; i < 3; i++) {
        const x = Math.max(0.2, dx - 1);
        line(x, 46 + i * 5, 3 + dx + (i % 2), 46 + i * 5, WH, 2);
        line(x - 0.9, 46 + i * 5, x, 46 + i * 5, RIM, 1);
      }
    }
  };
  return play(48, scene);
})();
return bike_share_dock_hi;
},
function(){
const catoblepas_hi = (() => {
  // うつむく重頭獣カトブレパス　12fps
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

  const HIDE = ramp("140c22 241a30 3c2c48 584264 765a80 9c7ca0 c4a8c4");
  const MANE = ramp("080410 140c1c 2c1c34 4a3050 6e4c6c 9a7292");
  const HORN = ramp("5a4632 8a7458 c4ac84 ecdcb4 fff8dc fffef4");
  const POI = ramp("381060 5a2088 8c38c8 bc60f0 e4a8ff fbe8ff");
  const MUZ = ramp("3c2438 5a3c50 7c586c a87c88 cca0a4 ecc8c4");
  const HOOF = ramp("201418 4a3430 6a4c40 8a6c58 b09478");
  const hide = (v, x, y, px, py) => tone(HIDE, v + (vn((x + y * 0.3) * 2, (y - x * 0.2) * 0.8) - 0.5) * 0.3, px, py);
  const hideFar = (v, x, y, px, py) => tone(HIDE, v * 0.55 + (vn(x * 2, y * 0.8) - 0.5) * 0.2, px, py);
  const mane = (v, x, y, px, py) => tone(MANE, v + (vn(x * 2.6, y * 0.4) - 0.5) * 0.55, px, py);
  const horn = (v, x, y, px, py, s) => tone(HORN, v + (Math.sin(s * 30) > 0.6 ? -0.18 : 0) + (vn(x, y) - 0.5) * 0.12, px, py);
  const torsos = [-1, 0, 1].map((br) => bake(() => {
    part(() => {
      for (const x of [15, 33]) {
        seg(x, 39, x + 1, 56, 3.5, 2.6, hideFar);
        rr(x - 2, 55, 6.4, 4.2, 1, ramp("080408 140c1c 2c2030"));
      }
    });
    part(() => {
      ell(23, 33 + br * 0.5, 16, 13 + br * 0.3, hide);
      ell(33, 30, 11, 13, hide);
      path([[14, 27], [17, 34], [16, 42]], HIDE[3], 2); path([[13.4, 27], [16.4, 34]], HIDE[8]);
      path([[29, 33], [31, 39], [34, 42]], HIDE[2], 2);
      for (let i = 0; i < 4; i++) path([[21 + i * 2.6, 40 + br * 0.5], [22 + i * 2.6, 43 + br * 0.5]], HIDE[2]);
    });
    part(() => {
      for (const x of [20, 38]) {
        seg(x, 39, x, 57, 4.6, 3, hide);
        for (let i = -2; i <= 2; i++) seg(x + i * 1.3, 53.6, x + i * 1.9, 57.6 + (i & 1), 0.9, 0.2, mane);
        rr(x - 4, 57, 8.4, 4.4, 1.2, HOOF);
        line(x, 58.4, x, 61, K, 2);
      }
    });
    part(() => {
      for (let i = 0; i < 8; i++) {
        const x = 17 + i * 3.4, y = 22 - Math.sin(i / 7 * Math.PI) * 3 + br * 0.5;
        for (let j = 0; j < 2; j++) poly([[x - 3, y + 5], [x - 1 + j * 2.4, y - 3 + j * 1.6 + (i % 2)], [x + 3, y + 4]], (v, a, b, px, py) => mane(v * 0.8 + j * 0.1, a, b, px, py));
      }
    });
  }));
  const headBase = bake(() => {
    const hx = 36, hy = 36;
    part(() => {
      seg(hx - 5, hy - 7, hx - 12, hy - 11, 2.7, 1.9, horn); seg(hx - 12, hy - 11, hx - 10, hy - 17, 1.9, 0.5, horn);
      seg(hx + 3, hy - 7, hx + 9, hy - 12, 2.7, 1.9, horn); seg(hx + 9, hy - 12, hx + 6, hy - 17, 1.9, 0.5, horn);
    });
    part(() => {
      ell(hx, hy, 10, 9, hide);
      poly([[hx - 9, hy - 3], [hx - 14.4, hy - 2], [hx - 12, hy + 0.6], [hx - 9, hy + 2]], hide);
      path([[hx - 13, hy - 1.6], [hx - 9.4, hy - 0.6]], MUZ[5], 2);
    });
    part(() => {
      ell(hx + 5, hy + 5, 8, 6, rough(MUZ, 0.16, 1.5));
      ell(hx + 4, hy + 4.8, 1.2, 1.4, K); ell(hx + 9.8, hy + 4.8, 1.2, 1.4, K);
      path([[hx + 1.6, hy + 7.6], [hx + 4, hy + 8.8], [hx + 7.4, hy + 8.8], [hx + 10, hy + 7.4]], MUZ[0], 2);
      glint(hx + 4, hy + 1.2, MUZ[11], 2); glint(hx + 5.2, hy + 1, MUZ[11], 2);
    });
    for (const [x, w] of [[hx + 0.6, 1.8], [hx + 8, 1.3]]) {
      ell(x, hy - 0.2, w, 1.3, hex("#ffd830"));
      line(x + 0.4, hy - 1, x + 0.4, hy + 0.6, hex("#c83018"), 2);
      line(x - w - 0.4, hy - 1.8, x + w, hy - 1.2, HIDE[1], 2);
      glint(x - w * 0.6, hy - 0.8, WH, 1);
    }
  });
  const fringes = [0, 1, 2, 3].map((n) => bake(() => {
    const hx = 36, hy = 36;
    part(() => {
      ell(hx - 1, hy - 7, 8, 3.5, mane);
      for (let i = 0; i < 6; i++) {
        const x = hx - 7 + i * 3, j = Math.sin(n * TAU / 4 + i);
        const len = [4, 6, 3, 7, 4, 5][i];
        poly([[x - 2.2, hy - 7], [x + 2.2, hy - 7], [x + j + (i < 3 ? -1 : 1), hy - 7 + len]], (v, a, b, px, py) => mane(v + (i % 3 - 1) * 0.1, a, b, px, py));
        line(x - 0.4, hy - 8, x + j * 0.6 - 0.4, hy - 8 + len * 0.6, MANE[10]);
      }
    });
  }));
  const scene = (t) => {
    const step = (a, b) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
    const lift = step(6, 20) * (1 - step(36, 47));
    const br = Math.round(Math.sin(t * TAU / 24));
    const hx = 47, hy = 48 - lift * 17;
    const sw = 2 * Math.sin(t * TAU / 24);
    part(() => {
      seg(10, 27, 6, 37, 2, 1.4, hide); seg(6, 37, 7 + sw, 46, 1.4, 1, hide);
      ell(7 + sw, 49, 3, 4.5, mane);
      for (let i = -2; i <= 2; i++) seg(7 + sw + i, 49, 7 + sw * 1.4 + i * 1.6, 55 - Math.abs(i), 0.9, 0.2, mane);
    });
    stamp(torsos[br + 1]);
    part(() => {
      seg(36, 27, hx - 3, hy - 4, 9, 6.5, hide);
      for (let i = 1; i < 6; i++) {
        const k = i / 6, x = 36 + (hx - 39) * k + 3, y = 27 + (hy - 31) * k - 7 + k * 1.6;
        seg(x, y + 1, x - 3.6, y - 3 + Math.sin(t * TAU / 16 + i) * 0.5, 1.9, 0.2, mane);
      }
    });
    place(headBase, hx, hy);
    place(fringes[Math.floor(t / 4) % 4], hx, hy);
    if (t >= 18 && t < 40) {
      for (let i = 0; i < 3; i++) {
        const k = (t - 18 - i * 4) / 14;
        if (k < 0 || k > 1) continue;
        const x = hx + 8 + k * 6 - i, y = hy + 8 + k * 9, r = 1.5 + k * 2;
        part(() => {
          ell(x, y, r, r, POI);
          ell(x + r * 0.7, y - r * 0.4, r * 0.55, r * 0.55, POI);
        }, POI[2]);
        glint(x - r * 0.5, y - r * 0.5, POI[12], 2);
        glint(x - 3, y + 3, POI[8], 2);
      }
    }
    if (lift < 0.2 && t % 8 < 4) {
      part(() => {
        ell(56.4, 39.6, 1.2, 1.5, ramp("2870b0 8ad4ff d8f4ff ffffff"));
        poly([[55.4, 39], [56.2, 36.6], [57.4, 39]], hex("#8ad4ff"));
      });
    }
  };
  return play(48, scene);
})();
return catoblepas_hi;
},
function(){
const water_seller_hi = (() => {
  // 鈴を鳴らす水売り　12fps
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

  const RD = ramp("3a0418 5e0a22 92102a c81c30 ea3a3a ff7a5c ffae88");
  const SK = ramp("4a1e14 7a3c24 aa5c34 d4834c f0aa72 ffcca0");
  const LTH = ramp("24100c 3a1c14 5c2c18 86461e ac682c d09040 f4c078");
  const BRS = ramp("4a2808 7a4410 b8761a eaac2c ffd85a fff5b0");
  const WTR = ramp("1a5a9c 2a7cc8 54b4f0 b4ecff ffffff");
  const BEARD = ramp("9a8c98 c8c0c8 e0d8dc f8f4f0 ffffff");
  const HAT = ramp("4a1408 7a2810 b04418 dc6c24 f8a040 ffcc70");
  const robe = (v, x, y, px, py) => tone(RD, v + (((px + py) % 4 === 0) ? -0.06 : 0) + (vn(x * 1.2, y * 0.3) - 0.5) * 0.1, px, py);
  const leather = rough(LTH, 0.2, 1.2);
  const bags = [0, 1].map((bob) => bake(() => {
    part(() => {
      ell(16, 37 + bob, 10, 12, leather);
      seg(14, 26 + bob, 11, 22 + bob, 3, 2, leather);
      path([[9, 32], [13, 35], [13, 43], [16, 47]], LTH[2], 2);
      path([[10, 31.6], [14, 34.8], [14, 42.6], [17, 46.6]], LTH[9]);
      for (let i = 0; i < 8; i++) glint(12 + (i > 5 ? i - 5 : 0), 34 + i * 1.7, LTH[11], 1);
      rr(8.6, 20.8 + bob, 5.6, 2.4, 0.8, ramp("a88858 e0c088 fff0c0"));
    });
  }));
  const body = bake(() => {
    part(() => {
      rect(27, 54, 6, 5, SK); rect(39, 54, 6, 5, SK);
      for (const x of [29, 43]) {
        ell(x, 60, 5.6, 2.6, leather);
        line(x - 3, 59, x + 2, 59, LTH[10]); line(x - 4, 61, x + 4, 61, LTH[1]);
      }
    });
    part(() => {
      poly([[28, 27], [44, 27], [50, 55], [22, 55]], (v, x, y, px, py) => robe(0.64 - (x - 31) / 34 + Math.sin((x - 36) * 0.9) * (y - 30) / 95, x, y, px, py));
      rect(22.4, 52, 27.4, 2.6, BRS[3]);
      for (let x = 23; x < 50; x += 2.4) {
        poly([[x, 53.3], [x + 1.1, 52.3], [x + 2.2, 53.3], [x + 1.1, 54.3]], BRS[x < 36 ? 11 : 8]);
      }
      line(22.6, 51.6, 49.4, 51.6, BRS[9]);
    });
    part(() => {
      seg(29, 28, 44, 45, 0.9, 0.9, leather);
      for (let i = 1; i < 10; i += 2) glint(29 + i * 1.5, 28 + i * 1.7, LTH[11], 1);
      rr(26, 41, 21, 3.2, 0.6, BRS);
      for (let x = 28; x < 46; x += 2) glint(x, 42.2, BRS[2], 2);
    });
    for (let x = 29; x < 45; x += 5) part(() => { ell(x, 46.2, 2, 2.4, gloss(BRS)); ell(x, 45, 1.4, 0.6, BRS[2]); }, LTH[1]);
  });
  const head = bake(() => {
    part(() => {
      ell(36, 21, 8, 8, SK);
      for (const x of [34.4, 40.4]) { ell(x, 20.6, 0.8, 1.2, K); glint(x - 0.3, 20, WH, 1); }
      seg(32, 18.4, 35.4, 17.8, 0.65, 0.65, BEARD); seg(39, 17.8, 42.4, 18.4, 0.65, 0.65, BEARD);
      ell(37.2, 22.8, 1.5, 1.4, SK);
      ell(31.6, 23, 1.6, 1, ramp("c86050 e88468", 4));
    });
    part(() => {
      const hair = (v, x, y, px, py) => tone(BEARD, 0.66 - (x - 36) / 40 - (y - 24) / 30 + (vn(x * 1.9 + Math.sin(y * 0.6), y * 0.45) - 0.5) * 0.62, px, py);
      poly([[29, 23], [33, 25], [37, 24], [41, 25], [45, 23], [44.2, 27], [42, 30], [40, 30.6], [37, 33.4], [34.4, 31], [32, 30], [30, 27]], hair);
      seg(37, 24.6, 32.6, 26.2, 1.2, 0.5, hair); seg(37.4, 24.6, 41.8, 26.2, 1.2, 0.5, hair);
      line(36, 27, 39.4, 27, hex("#7a2828"), 2);
    });
    part(() => {
      ell(36, 14, 19, 4.6, (v, x, y, px, py) => {
        const a = Math.atan2((y - 12) * 4.1, x - 36);
        return tone(HAT, v + Math.sin(a * 36) * 0.09 + (Math.abs(Math.hypot((x - 36) / 19, (y - 14) / 4.6) - 0.72) < 0.05 ? -0.22 : 0), px, py);
      });
      ell(36, 10, 8, 6.6, robe);
      for (const x of [32, 40]) path([[36, 4.4], [x, 8], [x - (x < 36 ? 1 : -1), 12]], RD[2]);
      rr(27.8, 11.8, 16.6, 2.4, 0.6, BRS);
      for (let x = 29.4; x < 43; x += 2.6) glint(x, 12.6, hex("#2c8a5a"), 2);
      ell(36, 4.4, 2.3, 2.3, gloss(BRS));
      for (let x = 20; x <= 52; x += 4) ell(x, 14.6 + (x > 27 && x < 45 ? 0.8 : -0.2), 0.8, 0.7, ramp("14503a 2c8a5a 80e0a0", 5));
    });
  });
  const tassels = [0, 1, 2, 3].map((n) => bake(() => {
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 4.5;
      const len = i === 0 || i === 8 ? 5 : i > 2 && i < 6 ? 2 : 3;
      const j = Math.sin(n * TAU / 4 + i);
      const y = 16 + Math.round(4 * (1 - Math.pow((x - 36) / 19, 2)) * 0.5);
      part(() => {
        line(x, y, x + j, y + len, hex("#f4c030"));
        glint(x + j - 0.4, y + len - 0.4, BRS[11], 2);
        const C = i % 2 ? ramp("8a1420 e8343c ff9080", 6) : ramp("14603c 2c9a68 90e8b8", 6);
        poly([[x + j - 0.4, y + len], [x + j + 0.5, y + len], [x + j + 1.3, y + len + 2.4], [x + j - 1.2, y + len + 2.4]], C);
      });
    }
  }));
  const spout = [0, 1].map((bob) => bake(() => {
    part(() => { seg(20, 30 + bob, 25, 34, 2.2, 1.6, leather); seg(25, 34, 29, 36, 1.6, 1.2, gloss(BRS)); });
    part(() => {
      seg(44, 31, 46, 40, 3.5, 2.8, robe); seg(46, 40, 37, 49, 2.8, 2.2, robe);
      seg(38, 46.6, 40.4, 49, 0.9, 0.9, BRS);
    });
  }));
  const cup = bake(() => {
    part(() => {
      poly([[27, 47], [38, 47], [37.2, 50], [36, 52], [29, 52], [27.8, 50]], (v, x, y, px, py) => tone(BRS, 0.88 - (x - 28) / 12 + (Math.abs(y - 49) < 0.4 ? -0.3 : 0), px, py));
      rect(31, 53, 3, 1.2, BRS[3]); rr(29, 54, 7, 1.4, 0.4, BRS);
      line(27.8, 46.8, 37.2, 46.8, WTR[9], 2);
      ell(36.4, 50, 2.4, 2.4, SK);
      for (let k = 0; k < 3; k++) seg(35.6, 48.8 + k * 1.3, 33.8, 48.8 + k * 1.3, 0.6, 0.55, SK);
    });
  });
  const arms = bake(() => {
    part(() => { seg(29, 30, 25, 34, 3, 2.6, robe); });
    part(() => {
      seg(43, 29, 52, 36, 3.6, 3, robe); seg(52, 36, 56, 30, 3, 2.4, robe);
      seg(54, 30.2, 58, 31.4, 0.9, 0.9, BRS);
    });
    part(() => {
      ell(56, 28, 2.8, 2.8, SK);
      for (let k = 0; k < 3; k++) line(54.4 + k * 1.3, 27, 54.4 + k * 1.3, 29, SK[2]);
    });
  });
  const scene = (t) => {
    const shake = [0, 2, 0, -2][(t >> 1) % 4];
    const bob = t % 24 < 12 ? 0 : 1;
    stamp(bags[bob]);
    stamp(body);
    stamp(head);
    stamp(tassels[Math.floor(t / 3) % 4]);
    stamp(spout[bob]);
    const sp = (y) => 29 + Math.sin((y - 37) / 9 * 1.5) * 3;
    for (let y = 37; y <= 46.4; y += 0.45) {
      const x = sp(y), k = ((Math.floor(y * 1.5) - t) % 5 + 5) % 5;
      glint(x, y, k === 0 ? WTR[12] : k < 3 ? WTR[8] : WTR[6], 3);
      glint(x + 1.3, y, WTR[2], 2);
    }
    stamp(cup);
    glint(29 + (t % 4), 44 - (t % 3), WTR[9]); glint(35 - (t % 4), 45 - ((t + 1) % 3), WTR[9]);
    glint(31 + (t % 5), 45.6 - (t % 4) * 0.6, WTR[12], 1);
    stamp(arms);
    part(() => {
      const x = 56 + shake;
      seg(56, 28, x, 33.4, 1, 1, leather);
      poly([[x - 2, 33], [x + 2, 33], [x + 3, 36], [x + 5, 41], [x - 5, 41], [x - 3, 36]], (v, px1, y, px, py) => tone(BRS, 0.82 - (px1 - x + 3) / 9 + (Math.abs(y - 38.6) < 0.35 ? -0.3 : 0), px, py));
      rr(x - 5.6, 40.6, 11.4, 2.4, 0.8, gloss(BRS));
      ell(x - shake * 0.6, 44.2, 1.5, 1.5, BRS);
      glint(x - 2, 35.6, WH, 2);
    });
    if ((t >> 1) % 2 === 1) {
      const s = shake > 0 ? 1 : -1;
      line(56 + s * 8, 34, 56 + s * 9, 37, hex("#ffc030"), 2);
      line(56 + s * 7, 46, 56 + s * 9, 48, hex("#ffc030"), 2);
    }
  };
  return play(48, scene);
})();
return water_seller_hi;
},
function(){
const smart_ring_hi = (() => {
  // 健康を測るスマートリング　12fps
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

  const BK = ramp("08040e 120c1c 201a2e 342c48 544a70 8a80ac c8c4e4 f4f2ff");
  const GR = ramp("04381c 0e6a3c 20c060 70ff90 e0ffe8");
  const PK = ramp("5a0828 8a1440 d02458 ff4a70 ff8aa0 ffd0d8");
  const band = bake(() => {
    part(() => {
      const cx = 34, cy = 46;
      area(8, 28, 60, 63, (x, y, px, py) => {
        const u = (x - cx) / 25, v = (y - cy) / 16;
        const outer = u * u + v * v <= 1 || (u * u + Math.pow((y - cy + 4) / 16, 2) <= 1) || (Math.abs(u) <= 1 && y >= cy - 4 && y <= cy);
        if (!outer) return 0;
        const iu = (x - cx) / 18, iv = (y - (cy - 5)) / 9.5;
        if (iu * iu + iv * iv <= 1) return 0;
        const tv = (y - (cy - 4)) / 16;
        const d = u * u + tv * tv;
        if (y < cy - 4) return tone(BK, 0.34 - u * 0.22 + (d > 0.72 && d < 0.86 ? 0.32 - u * 0.2 : 0), px, py);
        const soft = (c, w, k) => Math.max(0, 1 - Math.abs(u - c) / w) * k;
        const shine = soft(-0.58, 0.17, 0.55) + soft(-0.3, 0.06, 0.3) + soft(0.72, 0.1, 0.34) + soft(0.93, 0.07, 0.3);
        return tone(BK, 0.22 + shine - Math.abs(u) * 0.08 - (v > 0.55 ? (v - 0.55) * 0.4 : 0) + (v > 0.86 ? 0.22 : 0), px, py);
      });
      for (let x = 10; x <= 58; x += 0.45) {
        const u = (x - 34) / 25, s = Math.sqrt(Math.max(0, 1 - u * u));
        glint(x, 42 + 13 * s, x < 30 ? BK[8] : BK[6], 1);
        glint(x, 42 + 14 * s, BK[1], 1);
      }
      line(18.4, 48, 18.4, 54, BK[11], 2); line(18.4, 49, 18.4, 52, WH, 1);
    });
    part(() => {
      area(14, 30, 54, 52, (x, y, px, py) => {
        const iu = (x - 34) / 18, iv = (y - 41) / 9.5;
        const ju = (x - 34) / 17, jv = (y - 45.5) / 9;
        if (iu * iu + iv * iv > 1 || ju * ju + jv * jv <= 1) return 0;
        return tone(BK, 0.42 - iu * 0.2 + (y - 32) / 60 + (iu * iu + iv * iv > 0.9 ? 0.14 : 0), px, py);
      });
    }, BK[1]);
  });
  const leds = [0, 1].map((on) => bake(() => {
    part(() => {
      ell(36, 36, 2.8, 2.2, BK[1]);
      ell(36, 36, 2.1, 1.6, (v, x, y, px, py) => tone(GR, on ? v * 0.6 + 0.5 : v * 0.34, px, py));
    }, on ? GR[9] : BK[0]);
  }));
  const heart = [0, 0.6, 1].map((big) => bake(() => {
    part(() => {
      const s = 1 + big * 0.18;
      area(22, 1, 46, 20, (x, y, px, py) => {
        const u = (x - 34) / (8.2 * s), v = -(y - 10) / (7.4 * s);
        const h = Math.pow(u * u + v * v - 0.8, 3) - u * u * v * v * v;
        if (h > 0) return 0;
        const glow = Math.max(0, 1 - Math.hypot(u + 0.45, v - 0.45) * 1.8);
        return tone(PK, 0.48 - u * 0.2 + v * 0.26 + glow * 0.5 + (h > -0.015 && u > 0.2 && v < 0 ? 0.2 : 0), px, py);
      });
    });
    glint(30, 7, WH, 3); glint(31.4, 6.6, WH, 2); glint(29.6, 8.6, PK[11], 2);
  }));
  const WV = [0, 0, 0, 0, 0, -1, -2, -1, 0, 0, 2, -8, 4, 1, 0, 0, 0, -2, -3, -2, 0, 0, 0, 0];
  const scene = (t) => {
    const beat = t % 24;
    const big = beat < 3 ? 2 : beat >= 5 && beat < 8 ? 1 : 0;
    stamp(band);
    [[23, 35, 0], [34, 33.5, 1], [45, 35, 2]].forEach(([x, y, i]) => {
      const on = (Math.floor(t / 6) + i) % 2 === 0;
      place(leds[on ? 1 : 0], x, y);
      if (!on) return;
      glint(x - 1, y - 1, GR[12], 2);
      for (let k = 0; k < 8; k++) glint(x + (k % 2 ? 0.4 : -0.4), y + 3.4 + k * 0.45, k < 4 ? GR[7] : GR[4], 1);
      glint(x - 3.6, y, GR[6], 1); glint(x + 3.6, y, GR[6], 1);
    });
    const wave = (x) => {
      const k = ((x - t) % 24 + 24) % 24, i = k | 0;
      return WV[i] + (WV[(i + 1) % 24] - WV[i]) * (k - i);
    };
    for (let x = 6; x < 61.6; x += 0.45) {
      const faint = x < 12 || x > 55;
      line(x, 23 + wave(x), x + 0.45, 23 + wave(x + 0.45), faint ? GR[3] : GR[7], faint ? 1 : 2);
    }
    stamp(heart[big]);
    if (big > 0) { spark(19, 8, 2, PK[8]); spark(49, 8, 2, PK[8]); }
    else { glint(19, 8, PK[10]); glint(49, 8, PK[10]); glint(15, 13, GR[8]); glint(53, 13, GR[8]); }
  };
  return play(48, scene);
})();
return smart_ring_hi;
},
function(){
const attic_skylight_hi = (() => {
  // 天窓の屋根裏部屋　12fps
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

  const WALL = ramp("140e26 1c1430 2c1e3c 3c2a48 503854 685072");
  const BEAM = ramp("24100e 3a1c18 5c2e1e 844628 ac6c38 cc9050 ecba74");
  const FLR = ramp("2e1818 4a2a24 6a3e2c 8a5434 a86c40 c48a54");
  const SKY = ramp("0a1440 101c50 1c2c70 2c4494 4464b4 6c90d4");
  const wood = (k = 0, r = BEAM) => (v, x, y, px, py) => tone(r, v + k + (vn(x * 0.25, y * 2.4 + vn(x * 0.4, y * 0.3) * 2) - 0.5) * 0.36, px, py);
  const moonlit = (x, y) => y >= 32 && x >= 25 - (y - 32) * 0.45 && x <= 43 - (y - 32) * 0.1;
  const room = bake(() => {
    area(5, 5, 63, 48, (x, y, px, py) => {
      const k = ((x - 9) % 7 + 7) % 7;
      let v = 0.62 - Math.hypot(x - 34, y - 26) / 110 + (vn(x * 2, y * 0.18) - 0.5) * 0.22;
      if (k < 0.5) v -= 0.24; else if (k < 1) v += 0.08;
      return tone(WALL, v, px, py);
    });
    poly([[5, 5], [34, 5], [5, 27]], wood(-0.34, WALL));
    poly([[34, 5], [63, 5], [63, 27]], wood(-0.4, WALL));
    area(5, 46, 63, 63, (x, y, px, py) => {
      const row = Math.floor((y - 46) / 3.4), k = (y - 46) - row * 3.4;
      const off = (row * 13) % 17;
      let v = 0.52 + (y - 46) / 60 + (h2(row, 3) - 0.5) * 0.18 + (vn(x * 0.28 + row * 9, y * 2.6) - 0.5) * 0.34;
      if (k < 0.5 || ((x + off) % 17) < 0.45) v -= 0.36;
      if (y < 47) v -= 0.3;
      return tone(FLR, v, px, py);
    });
    part(() => {
      rr(22, 10, 24, 22, 0.8, wood(0.04));
      rr(22, 29.6, 24, 2.6, 0.6, wood(-0.14));
      line(22.4, 10.4, 45.6, 10.4, BEAM[11]);
      area(25, 13, 43, 29, (x, y, px, py) => tone(SKY, 0.12 + (y - 13) / 19 + (vn(x * 0.2, y * 0.45) - 0.55) * 0.3, px, py));
      for (let i = 0; i < 22; i++) glint(25.5 + h2(i, 11) * 16.6, 13.5 + h2(i, 23) * 14.6, SKY[9 + (i % 3)], 1);
    });
    ell(36, 18, 4.6, 4.6, rough(ramp("e0c868 fff4b8 fffce0 ffffff"), 0.3, 1));
    ell(38.2, 16.4, 3.8, 3.8, SKY[3]);
    ell(33.4, 19.4, 0.7, 0.6, hex("#e0c868"));
    part(() => { rect(33, 13, 1.8, 16, BEAM[4]); line(33.2, 13, 33.2, 28.6, BEAM[8]); rect(25, 20.8, 18, 1.4, BEAM[4]); line(25, 21, 42.6, 21, BEAM[8]); }, BEAM[1]);
    tint((x, y, c, px, py) => {
      if (!moonlit(x, y)) return 0;
      const edge = Math.min(x - (25 - (y - 32) * 0.45), 43 - (y - 32) * 0.1 - x);
      if (edge < 1 && ((px + py) & 1)) return 0;
      return mix(c, hex("#a8b4f0"), 0.26);
    });
    part(() => {
      ell(29, 55, 18, 6, weave(ramp("8a2030 c43c48 e86868", 5), 0.2));
      ell(29, 55, 14, 4.5, weave(ramp("c0a070 f0d8a8 fff0cc", 5), 0.2));
      ell(29, 55, 10, 3, weave(ramp("14505c 2c8a94 58bcc0", 5), 0.2));
      ell(29, 55, 5, 1.6, weave(ramp("b06c20 f0a840 ffd078", 5), 0.2));
      for (let k = 0; k < 40; k++) {
        const a = k * TAU / 40;
        line(29 + Math.cos(a) * 17.6, 55 + Math.sin(a) * 5.8, 29 + Math.cos(a) * 19.4, 55 + Math.sin(a) * 6.6, hex("#f0d8a8"));
      }
    });
    const crate = (x, y, s, h) => part(() => {
      rr(x, y, s, h, 0.5, wood(-0.08));
      seg(x + 2, y + h - 2.6, x + s - 2.6, y + 2.4, 1, 1, wood(0.1));
      rr(x, y, s, 2.2, 0.5, wood(0.18));
      rr(x, y + h - 2.2, s, 2.2, 0.5, wood(-0.2));
      rr(x, y, 2.2, h, 0.5, wood(0.02));
      rr(x + s - 2.2, y, 2.2, h, 0.5, wood(-0.22));
      for (const nx of [x + 1, x + s - 1.4]) for (const ny of [y + 1, y + h - 1.4]) { glint(nx - 0.3, ny - 0.3, BEAM[0], 2); }
    });
    crate(47, 43, 14, 13);
    crate(50, 33, 10, 10);
    crate(7, 41, 11, 10);
    part(() => {
      rr(8, 36.8, 9.2, 2.4, 0.5, ramp("1c5434 3c8c5c 80c890"));
      rr(9, 39, 9.2, 2.2, 0.5, ramp("8a6418 d0a040 f8d880"));
      line(9, 37.9, 16.4, 37.9, hex("#f0e8d0")); line(10, 40, 17.4, 40, hex("#f0e8d0"));
    });
    part(() => {
      seg(6, 27, 32, 7, 2.3, 2.3, wood(0.02)); seg(62, 27, 36, 7, 2.3, 2.3, wood(-0.12));
      rr(5, 5, 58, 3.4, 0.7, wood(0));
      rr(5, 26, 3.2, 37, 0.7, (v, x, y, px, py) => tone(BEAM, v + (vn(x * 2.4, y * 0.25) - 0.5) * 0.36, px, py));
      rr(59.8, 26, 3.2, 37, 0.7, (v, x, y, px, py) => tone(BEAM, v - 0.14 + (vn(x * 2.4, y * 0.25) - 0.5) * 0.36, px, py));
      for (const [x, y] of [[9, 6.6], [33.6, 6.6], [58.6, 6.6]]) ell(x, y, 0.8, 0.8, BEAM[1]);
    });
  });
  const scene = (t) => {
    const w = t * TAU / 48;
    stamp(room);
    [[27, 15], [30, 23], [40, 25], [28, 27], [41, 15], [34, 26]].forEach(([x, y], i) => {
      const k = Math.sin(w * 2 + i * 2.1);
      glint(x, y, k > 0.3 ? WH : hex("#7c9cd8"));
      if (k > 0.85) {
        const c = hex("#a8c4f4");
        glint(x - 0.9, y, c); glint(x + 0.9, y, c); glint(x, y - 0.9, c); glint(x, y + 0.9, c);
      }
    });
    for (let i = 0; i < 20; i++) {
      const y = 33 + ((i * 7 + t * (i % 2 ? 0.5 : -0.5)) % 24 + 24) % 24;
      const x = 24 - (y - 32) * 0.35 + (i * 13) % 17 + Math.sin(w * 2 + i) * 1.5;
      glint(x, y, hex(i % 3 === 0 ? "#fff8d0" : "#c8c0e0"), i % 4 === 0 ? 2 : 1);
    }
  };
  return play(48, scene);
})();
return attic_skylight_hi;
},
function(){
const river_delta_hi = (() => {
  // 枝分かれする三角州　12fps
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

  const LAND = ramp("0c3424 1c5a34 2c7c3a 48a044 74c04c a8dc64 d4f488");
  const SEA = ramp("0a2858 12407c 1c5cac 2c80d0 50a8e8 a8e0fc e8faff");
  const SAND = ramp("7c5a2c a87c44 d4ac64 f0d490 fff0c0");
  const coast = [[28, 5], [40, 5], [45, 18], [52, 27], [61, 40], [56, 46], [50, 44], [46, 51], [40, 49], [34, 54], [28, 49], [21, 52], [17, 45], [11, 46], [7, 40], [17, 27], [24, 18]];
  const rivers = [
    [[34, 5], [33, 10], [36, 16], [34, 22]],
    [[34, 22], [28, 29], [20, 32], [15, 38], [9, 43]],
    [[34, 22], [32, 31], [26, 37], [25, 43], [20, 52]],
    [[34, 22], [36, 31], [33, 38], [35, 46], [34, 57]],
    [[34, 22], [40, 28], [42, 35], [47, 41], [46, 52]],
    [[34, 22], [43, 26], [49, 33], [58, 43]],
    [[40, 28], [39, 33]]
  ];
  const map = bake(() => {
    part(() => {
      ell(34, 46, 30, 17, (v, x, y, px, py) => {
        const q = Math.pow((x - 34) / 30, 2) + Math.pow((y - 46) / 17, 2);
        const ripple = Math.sin(y * 2.3 + vn(x * 0.25, y * 0.25) * 6);
        let l = 0.62 - (y - 46) / 55 - (q > 0.84 ? (q - 0.84) * 1.4 : 0);
        if (ripple > 0.9) l += 0.12;
        return tone(SEA, l, px, py);
      });
    });
    part(() => { poly(coast.map(([x, y]) => [x, y + 3]), rough(ramp("5c4020 7c5a2c a87c44"), 0.3, 1.4)); }, SEA[10]);
    part(() => {
      poly(coast, rough(SAND, 0.22, 1.5));
      const inner = coast.map(([x, y]) => [34 + (x - 34) * 0.91, y > 30 ? y - 2 : y + 0.5]);
      poly(inner, (v, x, y, px, py) => {
        const n = Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 0.8 - x * 0.25);
        const field = n > 1 ? 0.16 : n < -0.9 ? -0.16 : 0;
        const furrow = n > 1 && ((px + py) % 4 === 0) ? -0.12 : 0;
        return tone(LAND, 0.6 - (x - 34) / 150 - (y - 30) / 140 + field + furrow + (vn(x * 1.5, y * 1.5) - 0.5) * 0.26, px, py);
      });
    }, SAND[2]);
    rivers.forEach((r, i) => {
      const th = i === 0 ? 2.2 : i === 6 ? 0.8 : 1;
      for (let j = 1; j < r.length; j++) seg(r[j - 1][0], r[j - 1][1], r[j][0], r[j][1], th + 0.55, th + 0.55, SAND[6]);
    });
    rivers.forEach((r, i) => {
      const th = i === 0 ? 2.1 : i === 6 ? 0.6 : 0.85;
      for (let j = 1; j < r.length; j++) {
        const end = j === r.length - 1 && i > 0 && i < 6 ? 0.9 : 0;
        seg(r[j - 1][0], r[j - 1][1], r[j][0], r[j][1], th, th + end, SEA[6]);
      }
    });
    for (const [x, y] of [[29, 13], [40, 17], [23, 27], [45, 30], [19, 38], [52, 39], [28, 40], [40, 41], [30, 27]]) {
      ell(x + 1, y + 1.6, 2.6, 1.3, LAND[1]);
      part(() => {
        ell(x - 1.2, y + 0.5, 1.6, 1.5, rough(LAND, 0.5, 2));
        ell(x + 1.3, y + 0.6, 1.5, 1.4, rough(LAND, 0.5, 2));
        ell(x, y - 0.6, 1.9, 1.8, rough(LAND, 0.5, 2));
      }, LAND[1]);
    }
    for (const [x, y] of [[26, 20], [44, 23], [14, 41], [31, 47], [42, 46], [54, 42], [24, 34], [47, 36]]) {
      line(x, y, x - 0.6, y - 1.4, LAND[10]); line(x + 0.8, y, x + 1.2, y - 1.2, LAND[10]);
    }
  });
  const scene = (t) => {
    const w = t * TAU / 24;
    stamp(map);
    rivers.forEach((r, i) => {
      let d = i === 0 ? 0 : i === 6 ? 24 : 20;
      for (let j = 1; j < r.length; j++) {
        const ax = r[j - 1][0], ay = r[j - 1][1], bx = r[j][0], by = r[j][1];
        const len = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s < len; s += 0.45) {
          const k = (((d + s - t) % 8) + 8) % 8;
          if (k < 3) glint(ax + (bx - ax) * s / len, ay + (by - ay) * s / len, k < 1 ? SEA[8] : k < 2.2 ? SEA[10] : SEA[12], 1 + (i === 0 ? 1 : 0));
        }
        d += len;
      }
    });
    const wave = (cx, cy, n) => {
      for (let k = 0; k <= n - 1; k += 0.45) {
        const a = Math.sin(k / (n - 1) * Math.PI);
        glint(cx + k, cy - a * 1.2, a < 0.45 ? SEA[9] : WH, a < 0.45 ? 1 : 2);
        if (a > 0.7) glint(cx + k, cy - a * 1.2 + 1.1, SEA[10], 1);
      }
    };
    const off = 2 * Math.sin(w);
    wave(8, 53 - off, 6); wave(27, 60 - off, 7); wave(48, 55 - off, 6);
    wave(17, 57 + off, 5); wave(41, 59 + off, 5); wave(55, 49 + off, 5);
    for (let i = 0; i < 2; i++) {
      const x = 10 + i * 45 + Math.sin(t * TAU / 48 + i * 2) * 2, y = 12 + i * 3;
      const f = (t >> 2) % 2;
      part(() => {
        seg(x, y, x - 2, y - 1.2 * f - 0.3, 0.7, 0.6, WH); seg(x - 2, y - 1.2 * f - 0.3, x - 3.6, y - 0.6 * f + 0.5, 0.6, 0.3, ramp("8890b0 c8d0e8"));
        seg(x, y, x + 2, y - 1.2 * f - 0.3, 0.7, 0.6, WH); seg(x + 2, y - 1.2 * f - 0.3, x + 3.6, y - 0.6 * f + 0.5, 0.6, 0.3, ramp("8890b0 c8d0e8"));
        ell(x, y + 0.3, 0.8, 1.1, WH);
      });
    }
  };
  return play(48, scene);
})();
return river_delta_hi;
},
function(){
const ojo_de_dios_hi = (() => {
  // 神の目の毛糸飾り　12fps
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

  const WOOD = ramp("34180c 5a2c18 8a5028 b87c40 e0ac68 ffd898");
  const YARN = [
    ramp("6c4c10 a0781c ffd83c fff6a0 fffcd8"),
    ramp("540820 8c1430 e0343c ff8a70 ffc0a8"),
    ramp("083848 10607c 1cb0c4 8cf0e8 d0fff8"),
    ramp("6c2c08 a04810 f48420 ffc060 ffe0a8"),
    ramp("20104c 3c1c80 7440d0 b890ff e0ccff"),
    ramp("083c24 14683c 2cb050 98ec80 d4ffc0"),
    ramp("5c0c40 9c1868 ec3c9c ff9cd0 ffd4ec")
  ];
  const scene = (t) => {
    const th = t / 48 * Math.PI / 2;
    const cx = 34, cy = 32, c = Math.cos(th), s = Math.sin(th);
    const ends = [0, 1, 2, 3].map((i) => [cx + Math.cos(th + i * Math.PI / 2 - Math.PI / 2) * 24, cy + Math.sin(th + i * Math.PI / 2 - Math.PI / 2) * 24]);
    part(() => {
      for (const [x, y] of ends) {
        seg(cx, cy, x, y, 1.6, 1.6, (v, a, b, px, py, k, side) => tone(WOOD, v + Math.sin(side * 7 + k * 9) * 0.08 + (((px + py) % 7) === 0 ? -0.1 : 0), px, py));
      }
    });
    const lit = Math.floor(t / 4) % 7;
    part(() => {
      area(cx - 22, cy - 22, cx + 22, cy + 22, (x, y, px, py) => {
        const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
        const au = u < 0 ? -u : u, av = v < 0 ? -v : v, d = au + av;
        if (d > 21) return 0;
        const i = Math.min(6, (d / 3) | 0);
        const f = d - i * 3;
        const along = au - av;
        const strand = f % 1;
        let l = 0.5 + (strand < 0.28 ? -0.24 : strand > 0.62 ? 0.12 : 0);
        l += (((along + f * 0.9) % 1.5) + 1.5) % 1.5 < 0.45 ? -0.14 : 0;
        if (f < 0.4) l = 0.12;
        const facet = u >= 0 ? (v >= 0 ? -0.1 : 0.04) : (v >= 0 ? -0.02 : 0.16);
        l += facet + (i === lit ? 0.26 : 0);
        if (au < 0.9 || av < 0.9) l -= 0.1;
        return tone(YARN[i], l, px, py);
      });
      for (let i = 0; i < 4; i++) {
        const a = th + i * Math.PI / 2 - Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a);
        for (let r = 4.5; r < 20; r += 3) {
          const x = cx + ux * r, y = cy + uy * r;
          line(x - uy * 1.5, y + ux * 1.5, x + uy * 1.5, y - ux * 1.5, YARN[Math.min(6, (r / 3) | 0)][3 + (((r / 3) | 0) === lit ? 3 : 0)], 2);
        }
      }
    });
    part(() => {
      for (const [x, y] of ends) seg(cx + (x - cx) * 0.02, cy + (y - cy) * 0.02, cx + (x - cx) * 0.12, cy + (y - cy) * 0.12, 1, 1, WOOD);
      ell(cx, cy, 1.4, 1.4, WOOD);
    });
    for (const [x, y] of ends) {
      const sw = Math.sin(t * TAU / 24 + (x + y) * 0.1);
      part(() => {
        poly([[x - 1.2, y + 2], [x + 1.2, y + 2], [x + 3.6 + sw, y + 8], [x - 3.6 + sw, y + 8]], (v, a, b, px, py) => {
          const k = (b - y - 2) / 6;
          const hair = (((a - x - sw * k) / (0.35 + k * 0.75)) % 1.6 + 1.6) % 1.6;
          return tone(YARN[2], 0.72 - (hair < 0.6 ? 0.34 : 0) - k * 0.14 - (a - x) * 0.04, px, py);
        });
        ell(x, y, 2.7, 2.7, (v, a, b, px, py) => tone(YARN[1], v * 0.85 + ((((a - x) + (b - y) * 0.6) * 1.3 % 1 + 1) % 1 < 0.3 ? -0.2 : 0), px, py));
        rect(x - 2, y + 2.4, 4.2, 1.3, YARN[0][8]);
      });
    }
    const k = Math.floor(t / 8) % 3;
    spark([11, 56, 57][k], [13, 14, 52][k], t % 8 < 4 ? 2 : 1, hex("#ffe070"));
  };
  return play(48, scene);
})();
return ojo_de_dios_hi;
}
]);
