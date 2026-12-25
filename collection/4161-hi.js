window.pixelBatch("4161-hi",[
function(){
const juice_box_hi = (() => {
  // 紙パックジュース　12fps・48コマ
  const size = 164, S = 72, DX = 2, DY = 3, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  // 厚紙：細かな繊維
  const carton = (R, b) => (lx, ly, x, y) => pk(R, b(lx, ly) + nb(x, y) * 0.07 + na(x, y) * 0.05, x, y);
  const FR = ramp("d9620c f4870f ffa82a ffc64a ffe58c");
  function scene(f) {
    const sq = f % 24 < 12 ? Math.sin((f % 24) / 12 * Math.PI) : 0;
    const d = sq * 3.4;
    part(() => {
      poly([[41, 22], [53, 17], [53 - d * 0.5, 38], [53, 57], [41, 62]], carton(OR, (x) => (x > 49 ? 0.14 : 0.3)));
      line(47, 21, 47 - d * 0.4, 58, OR[2], 0.7);
      for (let y = 30; y < 52; y += 3) line(43.5, y, 50, y - 2.4, OR[6], 0.6);
    });
    part(() => {
      poly([[14, 22], [42, 22], [42 - d, 42], [42, 62], [14, 62], [14 + d, 42]], (lx, ly, x, y) => {
        if (ly > 55) return pk(GR, (lx < 20 ? 0.74 : 0.52) + (ly < 56.4 ? 0.3 : 0) + nb(x, y) * 0.07, x, y);
        return pk(OR, (lx < 18 + d ? 0.9 : lx < 33 ? 0.66 : 0.46) + nb(x, y) * 0.07 + na(x, y) * 0.05, x, y);
      });
      line(14, 54.4, 42, 54.4, "#ffffff", 1.1);
      line(19, 59, 30, 59, GR[11], 0.7);
    });
    part(() => {
      poly([[14, 22], [42, 22], [53, 17], [26, 17]], carton(WH, (x, y) => 0.82 - (x - 14) / 130));
      poly([[14, 22], [42, 22], [42, 24], [14, 24]], OR[12]);
    });
    part(() => { poly([[42, 22], [53, 17], [51, 22], [43, 27]], carton(OR, () => 0.6)); line(43, 26, 51, 21.6, OR[2], 0.6); });
    line(26, 18.4, 50, 18.4, WH[3], 0.7); line(20, 20, 46, 20, WH[5], 0.6);
    const fx = -d * 0.2;
    part(() => {
      ell(27 + fx, 41, 9, 9, (lx, ly, x, y, nx, ny, nz) => pk(FR, lit(nx, ny, nz) * 0.95 + (nb(x, y) > 0.36 ? -0.22 : 0) + na(x, y) * 0.08, x, y));
      ell(27 + fx, 41, 2, 1, OR[5]); dot(27 + fx, 41, GR[4], 1);
      ell(23.5 + fx, 37, 2, 1.4, "#fff0b8");
    });
    part(() => {
      ell(33 + fx, 47, 6.5, 6.5, (lx, ly, x, y) => (nb(x, y) > 0.3 ? "#ffcc20" : "#ffe040"));
      ell(33 + fx, 47, 5.3, 5.3, "#fff9d0");
      ell(33 + fx, 47, 4.5, 4.5, (lx, ly, x, y) => {
        const a = Math.atan2(ly - 47, lx - 33 - fx), k = ((a / TAU * 6 + 6) % 1);
        const r = Math.hypot(lx - 33 - fx, ly - 47);
        if (k < 0.1 || k > 0.9 || r < 0.6) return "#fff9d0";
        return nb(x, y) > 0.18 ? "#fff29a" : k > 0.66 ? "#ffcc1c" : "#ffdc34";
      });
    });
    part(() => {
      seg(27, 32, 33, 29, 0.8, GR, 2.4);
      ell(32, 30, 3.4, 2, GR);
      line(27.6, 31.8, 34.4, 29.4, GR[11], 0.6); line(31, 30.6, 32, 29.2, GR[10], 0.5); line(31.6, 30.4, 33.6, 31, GR[10], 0.5);
    }, GR[0]);
    if (sq > 0.3) {
      path([[17 + d, 34], [19 + d, 42], [17 + d, 50]], 0.25, OR[3]);
      path([[18.4 + d, 34], [20.4 + d, 42], [18.4 + d, 50]], 0.15, OR[11]);
      path([[40 - d, 33], [39 - d, 40]], 0.25, OR[3]);
    }
    const straw = (lx, ly, x, y, nx, ny) => pk(WH, 0.72 - (nx + ny) * 0.34, x, y);
    part(() => {
      seg(33, 20, 33, 9, 2.6, straw);
      seg(33, 9, 46, 4.5, 2.6, straw);
      seg(33, 20, 33, 9, 0.7, "#ffd9a0");
      seg(33, 9, 46, 4.5, 0.7, "#ffd9a0");
      for (let k = 0; k < 4; k++) line(30.6, 7.4 + k * 1.2, 35.2, 8.4 + k * 1.2, MT[7], 0.7);
    });
    const u = (f % 24) / 24;
    for (let k = 0; k < 5; k++) {
      const s = u * 26 - k * 1.2;
      if (s < 0 || s > 24) continue;
      const x = s < 11 ? 33 : 33 + (s - 11), y = s < 11 ? 20 - s : 9 - (s - 11) * 0.35;
      ell(x, y, 1.1, 0.9, OR[k ? 7 : 9]);
      if (!k) dot(x - 0.4, y - 0.4, "#ffe0a0", 0.8);
    }
    ell(33, 20, 3.5, 1.4, OUT); rect(32, 18, 3, 2, WH[7]);
    present();
    if (sq > 0.75) {
      for (const s of [[9, 40, -1], [58, 36, 1]]) { ln(s[0], s[1], s[0] + s[2] * 3, s[1] - 2, OR[4]); ln(s[0], s[1] + 4, s[0] + s[2] * 3, s[1] + 4, OR[4]); }
    }
    if (f % 24 > 14 && f % 24 < 20) spark(18, 27, 1.8);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return juice_box_hi;
},
function(){
const horchata_hi = (() => {
  // オルチャータ　12fps・48コマ
  const size = 164, S = 72, DX = 0, DY = 3, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const MK = ramp("b89c7c d8c2a0 eeddbe f9eed6 fffaf0");
  const bark = (lx, ly, x, y, nx, ny, nz) => pk(WD, lit(nx, ny, nz) * 0.55 + 0.12 + Math.sin((lx + ly * 0.5) * 3 + na(x, y) * 6) * 0.12, x, y);
  function scene(f, p) {
    const bob = Math.sin(p), bob2 = Math.sin(p + 2.2);
    keep("stick", () => {
      seg(38, 34, 52, 5, 2.8, bark);
      line(37.4, 33, 51.4, 5, WD[11], 0.8);
      line(40, 34, 53, 8, WD[1], 0.9);
      ell(52, 5, 2.8, 2.4, WD[9]);
      path([[53.4, 5.4], [52, 6.4], [50.6, 5], [51.6, 3.8], [52.8, 4.4], [52, 5.2]], 0.2, WD[1]);
    }, 0, 0);
    keep("glass", () => {
      poly([[16, 14], [50, 14], [46, 62], [20, 62]], (lx, ly, x, y) => {
        const u = (lx - 33) / (17 - (ly - 14) * 0.083);
        return pk(CY, u < -0.84 ? 0.88 : u > 0.82 ? 0.3 : 0.55 - u * 0.1, x, y);
      });
      poly([[18.5, 20], [47.5, 20], [44.5, 58], [21.5, 58]], (lx, ly, x, y) => {
        const u = (lx - 33) / (14.5 - (ly - 20) * 0.078);
        const v = u < -0.7 ? 0.84 : u < -0.2 ? 0.72 : u < 0.35 ? 0.58 : u < 0.75 ? 0.4 : 0.28;
        return pk(MK, v + na(x, y) * 0.14 + (nb(x, y) > 0.44 ? -0.2 : 0) + (ly > 52 ? (ly - 52) * 0.02 : 0), x, y);
      });
      rect(22, 58, 23, 2, CY[4]);
      line(23, 60.6, 43, 60.6, CY[11], 0.8);
    }, 0, 0);
    for (const q of [[24, 27 + bob * 1.6, -0.25, 9], [35, 30 + bob2 * 1.6, 0.3, 8], [28, 39 - bob * 1.2, 0.15, 8]]) {
      xf(q[2] + Math.sin(p + q[0]) * 0.1, q[0] + 4, q[1] + 4);
      part(() => {
        const n = q[3];
        rect(q[0], q[1], n, n, (lx, ly) => {
          const a = lx - q[0], b = ly - q[1];
          if ((a < 0.6 || a > n - 1.6) && (b < 0.6 || b > n - 1.6)) return 0;
          return a < 1.2 || b < 1.2 ? "#ffffff" : a + b > n * 1.3 ? "#c4dcea" : a + b > n ? "#d8ecf6" : "#eef9fd";
        });
        line(q[0] + 2, q[1] + n - 3, q[0] + n - 3, q[1] + 2, "#ffffff", 0.9);
        line(q[0] + n * 0.45, q[1] + n - 2, q[0] + n - 2.4, q[1] + n * 0.45, "#b4d0e4", 0.7);
      }, "#9ab4c8", 0.5);
      xf();
    }
    keep("surface", () => {
      ell(33, 21, 14.5, 3.6, (lx, ly, x, y) => pk(MK, 0.74 + na(x, y) * 0.16, x, y));
      ell(31, 20, 8, 1.8, MK[12]);
      for (const q of [[24, 21], [28, 20], [29, 22], [33, 21], [36, 19], [38, 22], [41, 21], [31, 19], [35, 23]]) {
        dot(q[0], q[1], WD[6], 1.4); dot(q[0] + 1.2, q[1] + 0.3, WD[9], 0.9);
      }
      for (let i = 0; i < 46; i++) dot(22 + hash(i, 1) * 22, 19 + hash(i, 2) * 4, WD[i % 2 ? 7 : 8], 0.6);
    }, 0, 0, MK[0]);
    keep("lip", () => {
      ell(33, 15, 17, 3.6, (lx, ly, x, y) => {
        const hx = (lx - 33) / 15.4, hy = (ly - 15) / 2.4;
        return hx * hx + hy * hy < 1 ? 0 : pk(CY, 0.98, x, y);
      });
    }, 0, 0, CY[0], 0.4);
    line(21, 23, 23.2, 54, "#ffffff", 1.6); line(23.6, 25, 24.6, 40, "#ffffff", 0.7); line(44, 25, 42.2, 46, CY[11], 1);
    for (let i = 0; i < 22; i++) {
      const x = 20 + hash(i, 5) * 25, y = 24 + hash(i, 8) * 32;
      dot(x, y, CY[5], 1.1); dot(x - 0.3, y - 0.3, "#ffffff", 0.6);
    }
    present();
    for (const q of [[20, 0], [41, 17], [27, 33], [45, 40]]) {
      const t = (f + q[1]) % 48;
      const y = 26 + (t < 20 ? 0 : (t - 20) * 1.15);
      if (y < 57) {
        puff(q[0], y + 1, 1, "#d2f0f8", "#4a7aa0");
        fdot(q[0] - 0.3, y + 0.6, "#ffffff", 1);
        if (t >= 24) { ln(q[0], y - 1, q[0], y - 2.4, "#ffffff", 0.8); fdot(q[0], y - 4, "#d2f0f8", 0.8); }
      }
    }
    if (f % 24 < 5) spark(19, 17, 1.8, "#a5d2ff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return horchata_hi;
},
function(){
const beer_flight_hi = (() => {
  // ビール飲み比べ　12fps・48コマ
  const size = 164, S = 76, DX = 3, DY = 2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const beers = ["b4700c e89c0c ffc21e ffe264", "7c3406 b4560a dc7a12 f8a634", "4a1006 701c0c 9c3010 c85422", "08060a 160c10 2e181a 52302a"].map(ramp);
  const creams = [ramp("cdbb96 eee0bc fdf4da ffffff"), ramp("b48c60 d8b688 efd8ae fbeccc")];
  // 木目
  const grain = (base) => (lx, ly, x, y) => {
    const w = Math.sin(ly * 2.6 + Math.sin(lx * 0.17) * 3 + na(x, y) * 3.5);
    return pk(WD, base + (w > 0.82 ? -0.2 : w < -0.9 ? 0.12 : 0) + nb(x, y) * 0.07, x, y);
  };
  function scene(f) {
    keep("board", () => {
      rect(6, 48, 56, 8, (lx, ly, x, y) => grain(ly < 50 ? 0.9 : 0.68)(lx, ly, x, y));
      line(6, 49.6, 61, 49.6, WD[12], 0.7);
      rect(6, 54, 56, 2, grain(0.3));
      ell(6, 52, 3, 3.8, grain(0.66)); ell(62, 52, 3, 3.8, grain(0.34));
      path([[6, 50], [7.4, 51], [7.4, 53], [6, 54]], 0.2, WD[4]);
    }, 0, 0);
    keep("feet", () => { rect(9, 56, 8, 4, grain(0.28)); rect(51, 56, 8, 4, grain(0.28)); }, 0, 0);
    beers.forEach((b, i) => {
      const x = 6 + i * 15;
      const cyc = ((f - i * 6 + 48) % 24) / 24;
      const fo = Math.sin(cyc * Math.PI);
      keep("glass" + i, () => {
        poly([[x, 17], [x + 12, 17], [x + 10, 49], [x + 2, 49]], (lx, ly, px, py) => pk(CY, lx < x + 2.4 ? 0.92 : lx > x + 9.6 ? 0.28 : 0.56, px, py));
        poly([[x + 1.5, 24], [x + 10.5, 24], [x + 9, 46.5], [x + 3, 46.5]], (lx, ly, px, py) => {
          const u = (lx - x - 6) / (4.5 - (ly - 24) * 0.066);
          const v = u < -0.72 ? 0.9 : u < -0.34 ? 0.7 : u < 0.36 ? 0.48 : u < 0.7 ? 0.24 : 0.52;
          return pk(b, v + (ly - 24) / 110 + na(px, py) * 0.1, px, py);
        });
        line(x + 2, 25, x + 3.4, 44, "#fff6d8", 1.2); line(x + 10, 26, x + 9, 40, CY[11], 0.7);
        line(x + 2.6, 47.8, x + 9.4, 47.8, CY[12], 0.9);
      }, 0, 0);
      for (let k = 0; k < 7; k++) {
        const t = ((f + k * 7 + i * 6) % 24) / 24;
        const bx = x + 3.6 + ((k * 3 + i) % 6) * 0.9 + Math.sin(t * 9 + k) * 0.3, by = 45 - t * 20;
        dot(bx, by, i === 3 ? "#a8724a" : "#fff6bc", k % 3 ? 0.7 : 1.2);
      }
      const cream = creams[i === 3 ? 1 : 0];
      const foam = (lx, ly, px, py, nx, ny, nz) => pk(cream, lit(nx, ny, nz) * 0.5 + 0.5 + (nb(px, py) > 0.38 ? -0.26 : 0) + na(px, py) * 0.14, px, py);
      part(() => {
        ell(x + 3, 21 - fo * 2.5, 3.4, 3.2 + fo, foam);
        ell(x + 9, 21 - fo * 1.8, 3.6, 3 + fo, foam);
        ell(x + 6, 19 - fo * 4, 4.4, 3.6 + fo * 1.4, foam);
        rect(x + 1, 21, 11, 4, foam);
        line(x + 0.8, 24.4, x + 11, 24.4, cream[3], 0.8);
        if (i % 2) { seg(x + 10, 24, x + 10, 26 + fo * 3, 1, cream[6]); }
        for (let k = 0; k < 4; k++) dot(x + 2.4 + k * 2.4, 22 + (k % 2) * 1.2 - fo, cream[3], 0.9);
      }, "#8a6a48", 0.6);
    });
    present();
    beers.forEach((b, i) => {
      const cyc = ((f - i * 6 + 48) % 24) / 24;
      if (cyc > 0.3 && cyc < 0.55) spark(10 + i * 15, 15 - Math.sin(cyc * Math.PI) * 3, 1.8);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beer_flight_hi;
},
function(){
const kusudama_ball_hi = (() => {
  // くす玉　12fps・48コマ
  const size = 164, S = 76, DX = 3, DY = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  // 金箔の打ち出し
  const foil = (lx, ly, x, y, nx, ny) => {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return pk(GD, lit(nx, ny, nz) * 0.86 + na(x, y) * 0.22 + nb(x, y) * 0.07 + (nx * 0.6 + ny * 0.7 > 0.66 ? 0.2 : 0), x, y);
  };
  const cloth = (base) => (lx, ly, x, y) => pk(WH, base + ((x + y) % 3 === 0 ? -0.07 : 0) + na(x, y) * 0.07, x, y);
  function scene(f, p) {
    let open = 0;
    if (f >= 8 && f < 14) open = (f - 7) / 6;
    else if (f >= 14 && f < 38) open = 1;
    else if (f >= 38 && f < 46) open = 1 - (f - 37) / 9;
    const shake = f < 8 ? (f % 2 ? 1 : -1) * (f > 2 ? 0.7 : 0) : 0;
    for (let y = 2; y < 8; y += 1.6) { dot(33.6, y, GD[3], 1.4); dot(34.4, y + 0.8, GD[9], 1.4); }
    keep("mount", () => { rect(29, 3, 11, 3, RD); line(29, 3, 39, 3, RD[12], 0.7); }, 0, 0);
    if (open > 0) {
      const len = f < 38 ? Math.min(30, (f - 8) * 3) : 30 * open;
      const wv = Math.sin(p * 3);
      part(() => {
        poly([[27, 20], [41, 20], [41 + wv, 20 + len], [34 + wv, 17 + len], [27 + wv, 20 + len]], (lx, ly, x, y) =>
          cloth(lx < 31 ? 0.96 : lx < 38 ? 0.8 : 0.5)(lx - wv, ly, x, y));
        for (let y = 26; y < 17 + len; y += 7) {
          const cx = 34 + wv * (y - 20) / 30;
          ell(cx, y, 2.6, 2.6, RD);
          ell(cx, y, 1.2, 1.2, GD[9]);
        }
        rect(27, 20, 15, 2, RD);
        line(27.4 + wv * 0.8, 17.4 + len, 34 + wv, 14.6 + len, GD[6], 0.8); line(34 + wv, 14.6 + len, 40.6 + wv, 17.4 + len, GD[6], 0.8);
      });
      for (const s of [[-1, RD], [1, BL]]) {
        part(() => {
          const pts = [];
          for (let k = 0; k <= 8; k++) pts.push([34 + s[0] * (10 + k * 0.6) + Math.sin(k * 1.3 - p * 4 + s[0]) * 2, 22 + k * len / 9]);
          path(pts, 1.2, (lx, ly, x, y) => pk(s[1], 0.66 + Math.sin(ly * 0.9 - p * 4) * 0.3, x, y));
        });
      }
    }
    for (const s of [-1, 1]) {
      xf(-s * open * 0.55, 34, 8, s * open * 5 + shake, -open);
      part(() => {
        ell(34, 23, 17, 16.5, (lx, ly, x, y, nx, ny) => ((lx - 34) * s < 0 ? 0 : foil(lx, ly, x, y, nx, ny)));
        ell(34, 23, 17, 16.5, (lx, ly, x, y) => {
          const u = (lx - 34) * s, r = Math.hypot((lx - 34) / 17, (ly - 23) / 16.5);
          if (u < 0) return 0;
          if (r > 0.62 && r < 0.68) return pk(GD, 0.28, x, y);
          if (r > 0.68 && r < 0.72) return GD[11];
          return 0;
        });
        for (let k = 0; k < 7; k++) {
          const a = -1.35 + k * 0.45;
          dot(34 + s * Math.cos(a) * 13.6, 23 + Math.sin(a) * 13.2, GD[12], 1);
        }
        if (open > 0.3) {
          ell(34, 23, 5, 15.5, (lx, ly, x, y) => ((lx - 34) * s >= 0 ? pk(RD, 0.2 + (lx - 34) * s / 12 + nb(x, y) * 0.1, x, y) : 0));
        }
        rect(s < 0 ? 33 : 34, 8, 2, 31, GD[3]);
        line(34 + s * 0.6, 8, 34 + s * 0.6, 38, GD[9], 0.6);
      });
      xf();
    }
    if (open === 0) {
      part(() => {
        ell(34 + shake, 23, 5, 5, RD);
        for (let k = 0; k < 8; k++) line(34 + shake, 23, 34 + shake + Math.cos(k * TAU / 8) * 4, 23 + Math.sin(k * TAU / 8) * 4, RD[3], 0.6);
        ell(34 + shake, 23, 2, 2, WH);
      });
    }
    const sw = Math.sin(p * 2) * 2;
    if (open === 0) {
      part(() => {
        for (let y = 39; y < 53; y += 1) rect(33 + shake + sw * (y - 39) / 14, y, 3, 1, ((y / 3) | 0) % 2 ? RD[6] : WH[11]);
        line(34 + shake, 39, 34 + shake + sw * 0.9, 52, WH[5], 0.6);
      });
      part(() => {
        poly([[32 + sw, 52], [37 + sw, 52], [40 + sw * 1.4, 62], [29 + sw * 1.4, 62]], (lx, ly, x, y) => {
          const k = (lx - 34.5 - sw * (1 + (ly - 52) * 0.04)) / (1 + (ly - 52) * 0.11);
          const v = Math.sin(k * 6);
          return pk(RD, v > 0.4 ? 0.95 : v < -0.5 ? 0.24 : 0.62, x, y);
        });
        rect(31 + sw, 52, 7, 2, GD);
        line(31 + sw, 52, 37 + sw, 52, GD[12], 0.6);
      });
    }
    present();
    if (f >= 9) {
      const cols = [RD, BL, GR, GD, PK, PU];
      const age = f - 9;
      for (let i = 0; i < 34; i++) {
        const vx = ((i * 37) % 53) - 26;
        const x = 34 + vx * Math.min(1, age / 10) + Math.sin(age * 0.5 + i) * 1.5;
        const y = 18 + ((i * 17) % 13) - Math.sin(Math.min(1, age / 8) * Math.PI) * 9 + age * (0.7 + (i % 5) * 0.14);
        if (y > 63 || (f > 40 && i % 2)) continue;
        const R = cols[i % 6], tilt = (i + f) % 4;
        const dx = tilt === 0 ? 1.4 : tilt === 2 ? 0.4 : 1, dy = tilt === 1 ? 1 : tilt === 3 ? -1 : 0.2;
        ln(x, y, x + dx, y + dy, R[9], 1.4);
        fdot(x, y, R[12], 0.8);
      }
    }
    if (f >= 9 && f < 14) { spark(12, 12, 2.8); spark(56, 12, 2.8); }
    if (f < 8 && f % 6 < 4) spark(25, 15, 1.8);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kusudama_ball_hi;
},
function(){
const easter_eggs_hi = (() => {
  // イースターエッグ　12fps・48コマ
  const size = 164, S = 70, DX = 1, DY = -5, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const straw = ramp("1f5a24 3a8a2a 68b834 a4dc48 e0f488");
  // 藁の一本一本
  function nest(front) {
    for (let i = 0; i < 110; i++) {
      const x = 8 + (i * 23 + (i >> 3) * 5) % 52, y = front ? 49 + (i * 7) % 11 : 41 + (i * 5) % 7;
      const dx = 6 + (i % 5), dy = ((i * 3) % 7) - 3;
      const x0 = Math.max(5, x - dx / 2), x1 = Math.min(62, x + dx / 2);
      line(x0, y - dy / 2, x1, y + dy / 2, straw[2], 1.5);
      line(x0, y - dy / 2 - 0.3, x1, y + dy / 2 - 0.3, straw[5 + (i % 4) * 2], 0.7);
    }
  }
  const RS = [BL, GR, PK];
  function egg(id, cx, cy, rx, ry, R, kind, ang) {
    xf(ang, cx, cy + ry);
    part(() => {
      ell(cx, cy, rx, ry, (lx, ly, x, y) => {
        const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
        const mx = nx / (ny < 0 ? 1 + ny * 0.24 : 1);
        const d = mx * mx + ny * ny;
        if (d > 1) return 0;
        const v = lit(mx, ny, Math.sqrt(1 - d));
        let C = R, bump = 0;
        if (kind === 0) {
          const u = ((lx - cx + 40) % 7) - 3.5, w = ((ly - cy + 40 + ((((lx - cx + 40) / 7) | 0) % 2) * 3.5) % 7) - 3.5, r2 = u * u + w * w;
          if (r2 < 3.4) C = WH; else if (r2 < 4.6) bump = -0.16;
        } else if (kind === 1) {
          const w = (ly - cy + 40 + Math.sin(mx * 3) * 0.6) % 9;
          if (w < 2.4) C = WH; else if (w < 4) C = GD; else if (w > 6.4 && w < 7.4 && (((lx * 1.4) | 0) % 3 === 0)) C = WH;
        } else {
          const z = Math.abs(((lx - cx + 40) % 8) - 4) - 2, w = ly - cy - z;
          if (Math.abs(w) < 1.5) C = GD; else if (Math.abs(w - 6) < 0.9 || Math.abs(w + 6) < 0.9) C = WH;
          else if (Math.abs(w - 3.2) < 0.5 && (((lx * 1.2) | 0) % 3 === 0)) C = GD;
        }
        // 卵の殻の細かな斑と下からの照り返し
        const speck = nb(x, y) > 0.44 ? -0.14 : 0;
        const bounce = d > 0.72 && ny > 0.35 && mx > -0.2 ? 0.16 : 0;
        return pk(C, v + 0.05 + bump + speck + bounce, x, y);
      });
      ell(cx - rx * 0.42, cy - ry * 0.5, 1.6, 2.6, "#ffffff");
      dot(cx - rx * 0.6, cy - ry * 0.18, "#ffffff", 1.1);
    }, OUT, 0.5);
    xf();
  }
  function scene(f) {
    keep("back", () => { ell(34, 48, 28, 10, (lx, ly, x, y) => pk(straw, 0.2 + na(x, y) * 0.2, x, y)); nest(false); }, 0, 0);
    const rock = (o) => { const t = (f - o + 48) % 48; return t < 16 ? Math.sin(t / 16 * TAU * 1.5) * 0.24 * (1 - t / 16) : 0; };
    egg("a", 20, 34, 10.5, 14, BL, 0, rock(0));
    egg("b", 48, 34, 10.5, 14, GR, 2, rock(32));
    egg("c", 34, 34, 12, 17, PK, 1, rock(16));
    keep("front", () => {
      poly([[5, 46], [14, 52], [27, 49], [34, 53], [44, 49], [55, 52], [63, 46], [58, 58], [46, 62], [22, 62], [10, 57]], (lx, ly, x, y) => pk(straw, 0.34 + na(x, y) * 0.24 - (ly - 55) * 0.012, x, y));
      nest(true);
    }, 0, 0, straw[0], 0.6);
    present();
    for (const q of [[16, 26, 0], [30, 22, 16], [44, 26, 32]]) { const t = (f - q[2] + 48) % 48; if (t > 3 && t < 10) spark(q[0], q[1], t < 7 ? 2.6 : 1.8); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return easter_eggs_hi;
},
function(){
const lava_lamp_hi = (() => {
  // ラバランプ　12fps・48コマ
  const size = 164, S = 72, DX = 1, DY = 3, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const LQ = ramp("2a0e52 431a7a 5c28a0 7a3cc4 a466e4"), LV = ramp("a83418 d4501a f8801e ffb040 ffe08a");
  const half = y => 7 + (y - 9) * 0.19;
  // 磨いた金属
  const chrome = (cx, w) => (lx, ly, x, y) => {
    const u = (lx - cx) / (w + (ly - 46) * 0.2);
    const v = u < -0.86 ? 0.5 : u < -0.66 ? 0.74 : u < -0.46 ? 1 : u < -0.3 ? 0.7 : u < 0.1 ? 0.56 : u < 0.42 ? 0.3 : u < 0.62 ? 0.8 : u < 0.82 ? 0.4 : 0.18;
    return pk(MT, v + (hash(y, 11) - 0.5) * 0.09 + nb(x, y) * 0.05, x, y);
  };
  function scene(f, p) {
    keep("liquid", () => {
      rect(21, 8, 27, 39, (lx, ly, x, y) => {
        const h = half(ly);
        if (Math.abs(lx - 34) > h) return 0;
        const u = (lx - 34) / h;
        return pk(LQ, 0.6 - u * 0.2 - u * u * u * u * 0.3 + (ly - 30) / 90 + na(x, y) * 0.07, x, y);
      });
    }, 0, 0);
    const s1 = Math.sin(p), s2 = Math.sin(p + 2.3), s3 = Math.sin(p + 4.4);
    const blobs = [[34 + Math.sin(p * 2) * 2, 29 - s1 * 15, 5.6 + Math.cos(p) * 0.8, 1 + 0.45 * Math.abs(Math.cos(p))],
      [31 + s2 * 1.5, 29 - s2 * 13, 4, 1 + 0.3 * Math.abs(Math.cos(p + 2.3))],
      [38 - s3 * 1.5, 30 - s3 * 15, 3.2, 1.1],
      [34, 46, 9.5, 0.55], [34, 10, 5, 0.5]];
    rect(20, 9, 29, 37, (x, y, px, py) => {
      if (Math.abs(x - 34) > half(y) - 1) return 0;
      let v = 0, gx = 0, gy = 0;
      for (let i = 0; i < 5; i++) {
        const b = blobs[i], dx = x - b[0], dy = (y - b[1]) / b[3];
        const w = b[2] * b[2] / (dx * dx + dy * dy + 0.5), w2 = w * w;
        v += w2; gx += dx * w2; gy += dy * w2;
      }
      if (v < 0.9) return v > 0.66 ? "#c04c8c" : v > 0.46 ? (((px + py) & 1) ? "#8c3490" : 0) : 0;
      const sh = -(gx * 0.5 + gy * 0.6) / v / 6;
      const rim = v < 1.3 ? 0.16 : 0;
      return pk(LV, 0.52 + sh * 0.62 + rim + na(px, py) * 0.08, px, py);
    });
    for (let y = 12; y < 40; y += 0.45) {
      const w = half(y);
      dot(34 - w + 2, y, y < 30 ? "#e8ccff" : "#c496f4", 1.2);
      if (y > 16 && y < 29) dot(34 - w + 3.2, y, "#b684ee", 0.7);
      dot(34 + w - 1.6, y, LQ[12], 0.7);
    }
    keep("cap", () => {
      poly([[29, 3], [39, 3], [42, 9], [26, 9]], chrome(34, 7));
      line(29, 3.2, 38, 3.2, MT[12], 0.7); line(26.4, 8.6, 41.6, 8.6, MT[2], 0.8);
    }, 0, 0);
    keep("base", () => { poly([[21, 46], [47, 46], [42, 53], [26, 53]], chrome(34, 13)); }, 0, 0);
    keep("foot", () => {
      poly([[26, 53], [42, 53], [50, 62], [18, 62]], chrome(34, 12));
      line(26.5, 53.4, 41.5, 53.4, MT[2], 0.9);
      line(20, 60, 48, 60, MT[2], 0.6);
    }, 0, 0);
    keep("collar", () => { rect(20, 45, 29, 2, chrome(34, 14)); line(20, 44.8, 48, 44.8, MT[12], 0.6); rect(19, 61, 31, 1, MT[3]); }, 0, 0);
    line(29, 54.6, 23.6, 60.4, "#ffffff", 1); line(27.4, 47.4, 29.6, 51.4, "#ffffff", 0.8);
    present();
    if (f % 24 < 6) spark(31, 49, 1.8, "#bcc4d6");
    if (f % 16 < 8) { puff(12 + (f % 3), 30 - (f % 16), 0.8, "#ffd27a", "#ffb040"); puff(56, 36 - (f % 16), 0.8, "#d2aaff", "#c496f4"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_lamp_hi;
},
function(){
const haniwa_figure_hi = (() => {
  // 埴輪　12fps・48コマ
  const size = 164, S = 74, DX = 2, DY = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const CL = ramp("6e2a18 9c4022 c45c30 e07c46 f4a870");
  // 素焼きの土肌：砂粒と焼きむら
  const clayV = (v, x, y) => pk(CL, v + na(x, y) * 0.17 + nb(x, y) * 0.08 + (nb(x, y) > 0.43 ? 0.2 : nb(x, y) < -0.46 ? -0.24 : 0), x, y);
  const clay = (lx, ly, x, y, nx, ny, nz) => clayV(lit(nx, ny, nz) * 0.8 + 0.06, x, y);
  const hole = (x, y, rx, ry) => {
    ell(x, y + 0.5, rx + 0.5, ry + 0.3, CL[10]);
    ell(x, y, rx, ry, (lx, ly, px, py) => pk(CL, 0, px, py));
    ell(x, y + 0.2, rx - 0.6, ry - 0.6, "#2a0e10");
  };
  function scene(f, p) {
    const sw = Math.cos(p * 2);
    const lean = sw * 0.07;
    const hop = -Math.abs(Math.sin(p * 2)) * 2 + 2;
    keep("stand", () => {
      cyl(19, 55, 31, 6, clay);
      rect(19, 55, 31, 1, CL[11]);
      ell(34, 61, 15.5, 1.6, CL[3]);
      path([[25, 55.4], [26.4, 57], [25.6, 59], [27, 60.4]], 0.12, CL[1]);
    }, 0, 0);
    xf(lean, 34, 55, 0, -hop);
    for (const s of [-1, 1]) {
      const u = (s * sw + 1) / 2;
      const ex = 34 + s * 22, ey = 37 - u * 3;
      const hx = 34 + s * (25 - u * 3), hy = 49 - u * 29;
      part(() => {
        seg(34 + s * 10, 34, ex, ey, 3.8, clay, 3.4);
        seg(ex, ey, hx, hy, 3.4, clay, 2.8);
        ell(hx, hy, 3.8, 3.6, clay);
        for (let k = -1; k <= 1; k++) line(hx + k * 1.4, hy - 3, hx + k * 1.6, hy - 1.4, CL[2], 0.6);
      });
    }
    part(() => {
      cyl(23, 30, 23, 26, clay);
      rect(23, 45, 23, 3, (lx, ly, x, y) => clayV(((lx - 23 + (ly - 45)) % 4) < 2 ? 0.92 : 0.22, x, y));
      line(23, 44.4, 45, 44.4, CL[0], 0.8); line(23, 47.8, 45, 47.8, CL[0], 0.8);
      line(34, 49, 34, 54, CL[2], 0.8);
      path([[41, 36], [42.4, 39], [41.4, 42]], 0.12, CL[1]);
    });
    for (let k = 0; k < 7; k++) {
      const x = 25.5 + k * 2.9, y = 32 + Math.sin(k / 6 * Math.PI) * 4;
      part(() => { ell(x, y, 1.6, 1.6, k % 2 ? CY : GR); dot(x - 0.5, y - 0.5, "#ffffff", 0.8); }, CL[0], 0.4);
    }
    part(() => {
      cyl(22, 12, 25, 18, clay);
      ell(34, 13, 12.5, 7, (lx, ly, x, y) => (ly <= 13 ? clayV(0.9 - (lx - 22) / 36, x, y) : 0));
    });
    part(() => {
      rect(21, 13, 27, 3, (lx, ly, x, y) => clayV(0.84 - (lx - 21) / 50, x, y));
      for (let x = 23; x < 47; x += 4) { dot(x, 14, CL[0], 1.5); dot(x + 0.3, 14.5, CL[11], 0.7); }
    });
    part(() => { ell(34, 6, 5, 3, clay); line(30.4, 7.6, 37.6, 7.6, CL[2], 0.6); });
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 13, 23, 2.6, 3.4, clay), CL[0]);
      ell(34 + s * 13, 23, 1, 1.4, CL[0]);
      const x = 34 + s * 6;
      if (f === 22 || f === 23) line(x - 2.2, 21.2, x + 2.2, 21.2, "#2a0e10", 1.2);
      else { hole(x, 21, 2.6, 3); dot(x - 1, 20, "#ffd8b8", 1); }
      line(x - 3, 17.6, x + 2.6, 17.2, CL[11], 0.7);
    }
    hole(34, 27, 2.6, 2 + (f % 24 < 12 ? 0.6 : 0));
    seg(33.8, 21.6, 34, 24, 1, (lx, ly, x, y) => clayV(lx < 34 ? 0.95 : 0.55, x, y));
    for (const x of [26, 42]) ell(x, 25.6, 1.8, 1.1, (lx, ly, px, py) => ((px + py) % 2 ? "#f47a60" : "#e86a4c"));
    xf();
    present();
    if (f % 12 < 7) {
      const x = sw < 0 ? 10 : 57, y = 8 + (f % 12);
      ln(x, y, x, y - 3.4, GD[6], 1.3);
      ln(x, y - 3.4, x + 2, y - 2.2, GD[6], 1.3);
      puff(x - 0.9, y + 0.4, 1.2, "#ffd75a", "#8a5412");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return haniwa_figure_hi;
},
function(){
const chaise_longue_hi = (() => {
  // 寝椅子　12fps・48コマ
  const size = 164, S = 72, DX = 2, DY = 0, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const VL = ramp("0c3428 135038 1d704a 2c925c 62c084");
  const gilt = (b) => (lx, ly, x, y, nx, ny, nz) => pk(GD, b + lit(nx, ny, nz) * 0.6 - 0.12 + na(x, y) * 0.14, x, y);
  const rose = (lx, ly, x, y) => {
    const stripe = ((x + y) % 7) < 2 ? 0.12 : 0;
    return pk(PK, (ly < 29 ? 0.86 : ly < 33 ? 0.6 : 0.34) + stripe + nb(x, y) * 0.07, x, y);
  };
  function scene(f, p) {
    const sheen = 34 + Math.sin(p) * 20;
    // ビロード：起毛と移る艶
    const velvet = b => (lx, ly, x, y) => {
      const d = Math.abs(lx - sheen + (ly - 40) * 0.6);
      return pk(VL, b + (d < 7 ? (7 - d) / 7 * 0.38 : 0) + nb(x, y) * 0.11 + na(x, y) * 0.09, x, y);
    };
    for (const q of [[14, -1], [55, 1], [23, -1], [46, 1]]) {
      const x = q[0], s = q[1], back = x === 23 || x === 46;
      keep("leg" + x, () => {
        const c = gilt(back ? 0.18 : 0.42);
        seg(x, 47, x + s * 3, 52, 2.8, c, 2);
        seg(x + s * 3, 52, x + s * 0.5, 56, 2, c, 1.2);
        seg(x + s * 0.5, 56, x + s * 3, back ? 56 : 59, 1.2, c, 1.8);
        line(x, 48, x + s * 2.6, 51.6, back ? GD[6] : GD[11], 0.7);
        if (!back) { ell(x + s * 1.6, 49.4, 1.2, 1.4, GD); line(x + s * 3, 58, x + s * 3, 59.6, GD[3], 0.6); }
      }, 0, 0);
    }
    part(() => {
      poly([[8, 17], [20, 17], [23, 28], [30, 36], [30, 42], [8, 42]], velvet(0.4));
      for (const q of [[14, 24], [20, 30], [13, 33]]) {
        for (let k = 0; k < 6; k++) line(q[0], q[1], q[0] + Math.cos(k * TAU / 6 + 0.4) * 2.8, q[1] + Math.sin(k * TAU / 6 + 0.4) * 2.8, VL[2], 0.6);
        ell(q[0], q[1], 1, 1, VL[0]); dot(q[0] - 0.7, q[1] - 0.7, VL[12], 0.8);
      }
      path([[9, 21], [9.4, 41]], 0.15, GD[6]);
    });
    part(() => {
      ell(12, 16, 9, 7.5, velvet(0.55));
      ell(11, 16, 4.5, 4, VL[3]);
      path([[11, 12.6], [14, 14], [14.4, 17], [12, 19.4], [8.6, 18.6], [7.8, 15.6], [9.6, 13.8], [12, 14.6], [12.6, 17]], 0.2, VL[8]);
      ell(11, 16, 2.4, 2.2, GD);
      dot(10.2, 15.2, GD[12], 1);
    });
    part(() => {
      rect(9, 36, 53, 8, velvet(0.6));
      ell(60, 40, 3.5, 4, velvet(0.4));
      rect(10, 36, 51, 1, VL[11]);
      line(10, 43, 60, 43, VL[2], 0.7);
      for (let x = 16; x < 58; x += 9) { dot(x, 40, VL[1], 1.3); dot(x - 0.4, 39.6, VL[10], 0.7); }
    });
    keep("apron", () => {
      rect(9, 44, 53, 4, (lx, ly, x, y) => pk(GD, (ly < 45 ? 0.92 : ly < 46.6 ? 0.55 : 0.3) + na(x, y) * 0.18, x, y));
      for (let x = 13; x < 60; x += 6) {
        ell(x + 0.5, 45.8, 1.6, 1.1, GD[3]); dot(x + 0.2, 45.4, GD[12], 0.9);
        line(x + 2.4, 45.8, x + 4.4, 45.8, GD[9], 0.6);
      }
    }, 0, 0);
    keep("bolster", () => {
      seg(24, 31, 32, 31, 5.5, rose);
      for (const x of [26, 31]) { rect(x, 26, 2, 11, gilt(0.4)); line(x + 0.4, 26.4, x + 0.4, 35, GD[11], 0.6); }
    }, 0, 0);
    keep("end", () => {
      ell(33, 31, 2.6, 5, PK);
      for (let k = 0; k < 6; k++) line(33, 31, 33 + Math.cos(k * TAU / 6) * 2.2, 31 + Math.sin(k * TAU / 6) * 4.2, PK[3], 0.6);
      ell(33, 31, 1, 1.6, GD[9]);
    }, 0, 0);
    const tassel = (x, y, ph) => {
      const o = Math.sin(p * 2 + ph) * 2.2;
      line(x, y, x + o * 0.5, y + 4, GD[3], 1);
      part(() => {
        ell(x + o * 0.5, y + 4, 1.6, 1.6, GD);
        poly([[x + o * 0.5 - 1, y + 5], [x + o * 0.5 + 2, y + 5], [x + o + 3, y + 11], [x + o - 2, y + 11]], (lx, ly, px, py) => pk(GD, 0.34 + hash(((lx - x - o * 0.7) * 2.2 + 50) | 0, 3) * 0.66, px, py));
        line(x + o * 0.5 - 1, y + 5.6, x + o * 0.5 + 2, y + 5.6, GD[2], 0.8);
      }, GD[0], 0.5);
    };
    tassel(34, 45, 0);
    tassel(8, 22, 1.5);
    for (let x = 30; x < 42; x += 2) line(x, 48, x + Math.sin(p * 2 + x), 51, x % 4 ? GD[6] : GD[9], 0.7);
    present();
    if (f % 24 < 6) spark(f < 24 ? 16 : 54, 45, f % 24 > 1 && f % 24 < 4 ? 2.6 : 1.8);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chaise_longue_hi;
},
function(){
const kitchen_wagon_hi = (() => {
  // キッチンワゴン　12fps・48コマ
  const size = 164, S = 76, DX = 5, DY = 3, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const pipe = (lx, ly, x, y, nx) => pk(WH, nx < -0.5 ? 0.8 : nx < -0.1 ? 1 : nx < 0.45 ? 0.68 : 0.3, x, y);
  const glassBody = (R, x0, w) => (lx, ly, x, y) => {
    const u = (lx - x0) / w;
    return pk(R, (u < 0.14 ? 0.62 : u < 0.3 ? 0.96 : u < 0.66 ? 0.6 : u < 0.86 ? 0.3 : 0.48) + na(x, y) * 0.08, x, y);
  };
  const fruit = (R) => (lx, ly, x, y, nx, ny, nz) => pk(R, lit(nx, ny, nz) * 0.92 + 0.04 + (nb(x, y) > 0.4 ? -0.16 : 0), x, y);
  function scene(f, p) {
    const dx = Math.round(Math.sin(p) * 3 * Z) / Z;
    const spin = Math.sin(p) * 3 / 3.6;
    const ox = Math.round(Math.sin(p) * 3 * Z) / Z;
    for (const x of [12, 51]) keep("pole" + x, () => cyl(x, 17, 3, 41, pipe), ox, 0);
    keep("handle", () => {
      path([[52, 20], [58, 16], [60, 17], [60, 24], [53, 27]], 1.3, MT);
      seg(60, 17, 60, 24, 1.8, BK);
      for (let y = 18; y < 24; y += 1.4) line(59, y, 61.4, y, BK[2], 0.6);
    }, ox, 0);
    keep("wine", () => {
      rect(17, 12, 7, 15, glassBody(GR, 16.5, 7));
      rect(19, 7, 3, 5, glassBody(GR, 18.5, 3)); rect(19, 5, 3, 2, GD); line(19, 5, 21, 5, GD[12], 0.6);
      rect(17, 18, 7, 5, (lx, ly, x, y) => pk(WH, 0.86 - (lx - 17) / 18, x, y));
      rect(19, 19, 3, 3, RD);
      line(17.8, 23, 23, 23, GD[6], 0.6); line(18.4, 13, 18.4, 17, GR[12], 0.8);
    }, ox, 0);
    keep("jar", () => {
      rect(26, 17, 7, 10, glassBody(OR, 25.5, 7));
      for (let i = 0; i < 9; i++) dot(27 + hash(i, 4) * 5, 20 + hash(i, 6) * 6, OR[i % 2 ? 11 : 4], 1);
      rect(26, 14, 7, 3, RD); line(26, 14, 32, 14, RD[12], 0.7);
      line(27, 17.6, 27, 25, "#fff0c8", 0.8);
    }, ox, 0);
    keep("apple", () => {
      ell(39, 22, 5, 5, fruit(RD)); line(39, 17.4, 40, 14.6, WD[4], 1.2); ell(42, 16, 2, 1.2, GR); line(40.4, 16.4, 43.6, 15.6, GR[10], 0.5);
      dot(37, 20, "#ffffff", 1.4);
    }, ox, 0);
    keep("lemon", () => { ell(47, 23, 4.6, 4, fruit(GD)); dot(46, 21, "#ffffff", 1.3); dot(51, 23, GD[5], 1.2); }, ox, 0);
    keep("fruits", () => {
      ell(20, 39, 5.5, 3.6, fruit(GD)); ell(26, 38, 4.2, 4.2, fruit(OR)); ell(16, 40, 3, 2.6, fruit(GR));
      dot(25, 36, "#ffffff", 1.2); dot(26.4, 34.4, GR[3], 1.2); dot(19, 37.4, "#ffffff", 0.9);
    }, ox, 0);
    keep("bottle", () => {
      rect(33, 32, 5, 11, glassBody(BL, 32.5, 5)); rect(34, 29, 3, 3, glassBody(BL, 33.5, 3)); rect(34, 28, 3, 1, WH[11]);
      rect(33, 36, 5, 3, WH[9]); line(34, 37, 36.4, 37, BL[3], 0.7);
    }, ox, 0);
    keep("tub", () => {
      rect(41, 36, 8, 7, glassBody(PK, 40.5, 8)); rect(40, 35, 10, 2, (lx, ly, x, y) => pk(WD, 0.7 + Math.sin(lx * 2.2) * 0.14, x, y));
      line(42, 39.6, 47, 39.6, WH[11], 1.1);
    }, ox, 0);
    keep("towels", () => {
      rect(17, 49, 15, 6, (lx, ly, x, y) => pk(WH, (lx < 20 ? 0.96 : 0.76) + ((x + y) % 3 === 0 ? -0.09 : 0), x, y));
      rect(17, 51, 15, 1, BL); rect(17, 53, 15, 1, BL);
      line(17, 52, 31, 52, WH[4], 0.6); line(20, 49, 20, 54, WH[3], 0.6);
    }, ox, 0);
    keep("pot", () => {
      ell(42, 52, 7, 5, (lx, ly, x, y, nx, ny, nz) => pk(MT, lit(nx, ny, nz) * 0.8 + (nx > 0.4 && nx < 0.66 ? 0.34 : 0) + (hash(y, 5) - 0.5) * 0.08, x, y));
      rect(35, 47, 15, 2, MT); line(35, 47, 49, 47, MT[12], 0.6); rect(40, 45, 4, 2, BK);
    }, ox, 0);
    for (const y of [27, 43, 55]) {
      keep("shelf" + y, () => {
        rect(10, y, 47, 3, (lx, ly, x, py) => pk(WH, (lx < 24 ? 0.98 : lx < 46 ? 0.8 : 0.58) - (ly > y + 1.4 ? 0.3 : 0) - (ly > y + 0.2 && ly < y + 1.4 && x % 4 === 0 ? 0.42 : 0), x, py));
        line(10, y - 0.3, 56, y - 0.3, "#ffffff", 0.7);
      }, ox, 0);
    }
    const fl = Math.sin(p * 2) * 1.2;
    xf(0, 0, 0, dx, 0);
    part(() => {
      poly([[44, 27], [54, 27], [55 + fl, 39], [50 + fl, 37], [45 + fl, 39]], (lx, ly, x, y) => {
        const u = lx - fl * (ly - 27) / 12;
        const red = ((u + 40) % 4) < 2, band = (((ly + 40) % 4) < 1.2);
        const fold = Math.sin(u * 0.9) * 0.14;
        return red ? pk(RD, (band ? 0.82 : 0.56) + fold, x, y) : pk(WH, (band ? 0.7 : 0.96) + fold, x, y);
      });
      rect(44, 27, 11, 2, RD);
      line(44, 29, 54, 29, RD[2], 0.7);
    });
    for (const x of [13, 53]) {
      part(() => rect(x - 1, 58, 3, 2, MT));
      part(() => {
        ell(x, 60, 3.8, 3.8, BK);
        ell(x, 60, 2.3, 2.3, MT);
        for (let k = 0; k < 3; k++) { const a = spin * 3 + k * Math.PI / 3; line(x - Math.cos(a) * 2, 60 - Math.sin(a) * 2, x + Math.cos(a) * 2, 60 + Math.sin(a) * 2, WH[9], 0.6); }
        dot(x, 60, BK[0], 1.6);
      });
    }
    xf();
    present();
    if (Math.abs(Math.cos(p)) > 0.75) {
      const s = Math.cos(p) > 0 ? -1 : 1;
      const x = s < 0 ? 4 + dx : 61 + dx;
      for (const y of [47, 52]) ln(x, y, x + s * 3, y, MT[6], 1);
    }
    if (f % 24 < 5) spark(18 + dx, 14, 1.8, "#baee8a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kitchen_wagon_hi;
},
function(){
const hanging_egg_chair_hi = (() => {
  // 吊り下げ卵チェア　12fps・48コマ
  const size = 164, S = 76, DX = 5, DY = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const TOT = size * size, fb = new Uint32Array(TOT);
  const TAU = Math.PI * 2, Z = size / S, OUT = "#251728";
  const hc = new Map();
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function col(c) {
    if (typeof c !== "string") return c || 0;
    let v = hc.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); hc.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    a = col(a); b = col(b);
    const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, j = 256 - k;
    return rgb(((a & 255) * j + (b & 255) * k) >> 8, (((a >> 8) & 255) * j + ((b >> 8) & 255) * k) >> 8, (((a >> 16) & 255) * j + ((b >> 16) & 255) * k) >> 8);
  }
  // 色の段階（暗い順）。元の k 番目の色は [k * 3]
  function ramp(s) {
    const a = s.split(" "), n = (a.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(a.length - 2, (i / 3) | 0); r[i] = mix("#" + a[k], "#" + a[k + 1], i / 3 - k); }
    return r;
  }
  const RD = ramp("6e0f1e a3162a d02432 ee4640 ff8a72"), GD = ramp("8a5412 cf8d1e ffc436 ffe36a fff6bc");
  const WH = ramp("939cbc bcc5dc dde3f2 f4f6fd ffffff"), BK = ramp("15101c 262031 3b354c 5a5574 8a87a8");
  const BL = ramp("16265c 23408c 3567c4 5a98ea a5d2ff"), NV = ramp("111937 1d2a56 2b3e78 42609f 7590c6");
  const GR = ramp("123d2a 1f6a3a 35994a 6cc655 baee8a"), WD = ramp("4a2416 713a1e a25a2a cf8644 f0b872");
  const SK = ramp("9a5a46 c9805c eeab7e ffd0a4 ffe8cc"), MT = ramp("3a3f55 5d6580 8a93ac bcc4d6 eef2fa");
  const PK = ramp("8a3a56 b75a74 d98296 f2a9b6 ffd6dc"), PU = ramp("2e1650 4c2782 7340b8 9e68de d2aaff");
  const OR = ramp("8a3210 c2501a ef7a22 ffa63a ffd27a"), CY = ramp("4a7aa0 74aac8 a6d6e8 d2f0f8 ffffff");

  // ざらつき（NB）となめらかなむら（NA）。どちらも -0.5〜0.5
  const NA = new Float32Array(TOT), NB = new Float32Array(TOT);
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = x / 6, gy = y / 6, xi = gx | 0, yi = gy | 0, fx = gx - xi, fy = gy - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      NA[y * size + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5;
      NB[y * size + x] = hash(x + 91, y + 37) - 0.5;
    }
  }
  const na = (x, y) => NA[y * size + x], nb = (x, y) => NB[y * size + x];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pk(r, v, x, y) {
    const i = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.8) | 0;
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const lit = (nx, ny, nz) => 0.2 + 0.78 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
  function paint(m, lx, ly, x, y, nx, ny, nz, t) {
    if (typeof m === "function") return col(m(lx, ly, x, y, nx, ny, nz, t));
    if (typeof m === "object") return pk(m, lit(nx, ny, nz) + na(x, y) * 0.07, x, y);
    return col(m);
  }

  // 回転と平行移動（以降の図形に適用）
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, G = fb, GB = null;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const PX = (x, y) => (OX + TX + (x - OX) * CA - (y - OY) * SA + DX + 0.5) * Z - 0.5;
  const PY = (x, y) => (OY + TY + (x - OX) * SA + (y - OY) * CA + DY + 0.5) * Z - 0.5;
  function mark(x, y) {
    if (x < GB[0]) GB[0] = x; if (y < GB[1]) GB[1] = y; if (x > GB[2]) GB[2] = x; if (y > GB[3]) GB[3] = y;
  }
  const lo = v => Math.max(3, Math.floor(v)), hi = v => Math.min(size - 4, Math.ceil(v));
  function shape(x0, y0, x1, y1, fn) {
    const ax = PX(x0, y0), bx = PX(x1, y0), cx = PX(x0, y1), ex = PX(x1, y1);
    const ay = PY(x0, y0), by = PY(x1, y0), cy = PY(x0, y1), ey = PY(x1, y1);
    const xa = lo(Math.min(ax, bx, cx, ex)), xb = hi(Math.max(ax, bx, cx, ex));
    const ya = lo(Math.min(ay, by, cy, ey)), yb = hi(Math.max(ay, by, cy, ey));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / Z - 0.5 - DY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / Z - 0.5 - DX - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, x, y);
        if (c) { G[y * size + x] = c; if (GB) mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m) {
    const a = rx + 0.25, b = ry + 0.25;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lx, ly, x, y, nx, ny, Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, x1, y1, m, test) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (test && !test(lx, ly)) return 0;
      const nx = (lx - mx) / hw, ny = (ly - my) / hh;
      return paint(m, lx, ly, x, y, nx * 0.55, ny * 0.45, 0.8);
    });
  }
  const rect = (x, y, w, h, m) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    box(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside;
    });
  }
  function seg(x0, y0, x1, y1, r, m, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e) + 0.2, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = Math.max(0, Math.min(1, ((lx - x0) * ax + (ly - y0) * ay) / L));
      const dx = x0 + t * ax - lx, dy = y0 + t * ay - ly, w = r + (e - r) * t + 0.2, d = Math.sqrt(dx * dx + dy * dy);
      if (d > w) return 0;
      const s = ((lx - x0) * -ay + (ly - y0) * ax >= 0 ? d : -d) / w;
      return paint(m, lx, ly, x, y, (-ay / len) * s, (ax / len) * s, Math.sqrt(1 - s * s), t);
    });
  }
  function cyl(x, y, w, h, m) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
      const nx = Math.max(-0.98, Math.min(0.98, (lx - x + 0.5) / w * 2 - 1));
      return paint(m, lx, ly, px, py, nx, -0.12, Math.sqrt(1 - nx * nx));
    });
  }
  function path(pts, r, m) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, m);
  }
  // 画素単位の太さ r の線
  function stroke(buf, x0, y0, x1, y1, c, r, track) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = lo(Math.min(x0, x1) - r), xb = hi(Math.max(x0, x1) + r), ya = lo(Math.min(y0, y1) - r), yb = hi(Math.max(y0, y1) + r);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x0 + t * ax - x, dy = y0 + t * ay - y;
        if (dx * dx + dy * dy <= r * r) { buf[y * size + x] = c; if (track) mark(x, y); }
      }
    }
  }
  const line = (x0, y0, x1, y1, c, r) => stroke(G, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 0.8, GB);
  const dot = (x, y, c, r) => line(x, y, x, y, c, r || 1.2);

  // 部品：左上の照り・右下の影を付け、輪郭を付けて重ねる
  function bevel(L, bb, k) {
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * size + x, c = L[i];
        if (!c) continue;
        if (!L[i - size * 2] || !L[i - 2]) L[i] = mix(c, 0xffffffff, 0.24 * k);
        else if (!L[i + size * 2] || !L[i + 2]) L[i] = mix(c, "#1c0c34", 0.3 * k);
        else if (!L[i + size * 5] || !L[i + 5]) L[i] = mix(c, "#1c0c34", (0.08 + B4[((y & 3) << 2) | (x & 3)] * 0.16) * k);
      }
    }
  }
  function compose(L, bb, ol, ox, oy) {
    const xa = Math.max(2, bb[0] + ox - 1), xb = Math.min(size - 3, bb[2] + ox + 1);
    const ya = Math.max(2, bb[1] + oy - 1), yb = Math.min(size - 3, bb[3] + oy + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, j = i - oy * size - ox, c = L[j];
        if (c) { G[i] = c; if (GB) mark(x, y); }
        else if (ol && G[i] && (L[j - 1] || L[j + 1] || L[j - size] || L[j + size])) G[i] = ol;
      }
    }
  }
  const pool = [new Uint32Array(TOT), new Uint32Array(TOT)];
  let depth = 0;
  function draw(L, fn) {
    const g = G, b = GB, bb = [size, size, -1, -1];
    G = L; GB = bb; fn(); G = g; GB = b;
    return bb;
  }
  function part(fn, ol, bv) {
    const L = pool[depth++], bb = draw(L, fn);
    depth--;
    if (bb[2] < 0) return;
    bevel(L, bb, bv === undefined ? 1 : bv);
    compose(L, bb, ol === false ? 0 : col(ol || OUT), 0, 0);
    for (let y = bb[1]; y <= bb[3]; y++) L.fill(0, y * size + bb[0], y * size + bb[2] + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy は図形座標でのずらし）
  const kept = {};
  function keep(id, fn, ox, oy, ol, bv) {
    let s = kept[id];
    if (!s) {
      const save = [CA, SA, OX, OY, TX, TY];
      xf();
      const L = new Uint32Array(TOT), bb = draw(L, fn);
      bevel(L, bb, bv === undefined ? 1 : bv);
      [CA, SA, OX, OY, TX, TY] = save;
      s = kept[id] = { L, bb };
    }
    compose(s.L, s.bb, ol === false ? 0 : col(ol || OUT), Math.round((ox || 0) * Z), Math.round((oy || 0) * Z));
  }

  // 本体を画面へ写す（外周の輪郭付き）。以後の効果は上に直接描く
  function present() {
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
        if (n) out[i] = rgb(18 + ((n & 255) * 46 >> 8), 9 + (((n >> 8) & 255) * 34 >> 8), 30 + (((n >> 16) & 255) * 50 >> 8));
      }
    }
  }
  // 以下は present() の後に使う効果
  const ln = (x0, y0, x1, y1, c, r) => stroke(out, PX(x0, y0), PY(x0, y0), PX(x1, y1), PY(x1, y1), col(c), r || 1, null);
  const fdot = (x, y, c, r) => ln(x, y, x, y, c, r || 1.2);
  function spark(x, y, r, c) {
    const cx = Math.round(PX(x, y)), cy = Math.round(PY(x, y)), n = Math.round(r * Z * 1.2), edge = col(c || "#ffc436");
    const set = (i, j, v) => { const X = cx + i, Y = cy + j; if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) out[Y * size + X] = v; };
    for (let k = 0; k <= n; k++) {
      const v = k < n * 0.35 ? 0xffffffff : k < n * 0.7 ? col("#fff6bc") : edge;
      set(k, 0, v); set(-k, 0, v); set(0, k, v); set(0, -k, v);
      if (k < n * 0.3) { set(k, 1, v); set(-k, 1, v); set(1, k, v); set(1, -k, v); }
    }
    const d = Math.round(n * 0.3);
    for (let k = 1; k <= d; k++) { set(k, k, edge); set(-k, k, edge); set(k, -k, edge); set(-k, -k, edge); }
  }
  // 湯気・しぶきの玉（r は図形座標の半径）
  function puff(x, y, r, fill, edge) {
    const cx = PX(x, y), cy = PY(x, y), R = r * Z, f = col(fill || "#ffffff"), e = col(edge || "#8f9cc2");
    for (let j = lo(cy - R - 1); j <= hi(cy + R + 1); j++) {
      for (let i = lo(cx - R - 1); i <= hi(cx + R + 1); i++) {
        const d = Math.hypot(i - cx, j - cy);
        if (d <= R) out[j * size + i] = (i - cx) + (j - cy) > R * 0.6 ? mix(f, e, 0.4) : f;
        else if (d <= R + 1.1) out[j * size + i] = e;
      }
    }
  }

  const RT = ramp("5a2c14 8a4c22 bc7632 e0a04c f8cc80");
  // 籐の編み目：縦横の籐が交互に上下する
  const weave = (b) => (lx, ly, x, y, ) => {
    const s = 2.3, i = Math.floor((lx + ly) / s), j = Math.floor((lx - ly) / s);
    const over = (i + j) & 1;
    const t = over ? ((lx + ly) / s - i) : ((lx - ly) / s - j);
    const l = b - (lx - 31) / 55 - (ly - 33) / 70;
    return pk(RT, l + (t < 0.18 ? -0.32 : t < 0.45 ? 0.24 : t < 0.8 ? 0.06 : -0.14) + nb(x, y) * 0.07, x, y);
  };
  const linen = (lx, ly, x, y, nx, ny, nz) => pk(WH, lit(nx, ny, nz) * 0.55 + 0.45 + ((x + y * 2) % 5 === 0 ? -0.05 : 0) + na(x, y) * 0.08, x, y);
  function scene(f, p) {
    const sw = Math.sin(p) * 0.16;
    keep("stand", () => {
      path([[55, 60], [58, 45], [59, 28], [55, 13], [47, 5], [38, 3], [32, 5], [31, 8]], 1.8, BK);
      path([[54.4, 58], [57.2, 45], [58.2, 28], [54.3, 13.6], [46.8, 5.6], [38, 3.6], [33, 5]], 0.2, BK[11]);
      ell(55.4, 52, 2.2, 1.2, BK[9]); ell(58.6, 30, 2.2, 1.2, BK[9]);
    }, 0, 0);
    keep("base", () => {
      ell(39, 61, 22, 2.4, (lx, ly, x, y) => pk(BK, (ly < 60 ? 0.7 : lx < 40 ? 0.42 : 0.2) + nb(x, y) * 0.08, x, y));
      line(21, 60, 36, 59, BK[12], 0.7);
    }, 0, 0);
    xf(sw, 31, 7);
    for (let y = 7.4; y < 12; y += 1.5) { dot(31, y, MT[3], 1.8); dot(30.8, y - 0.2, MT[10], 0.8); }
    part(() => ell(31, 33, 20, 22, weave(0.62)));
    part(() => ell(31, 35, 15, 17.5, (lx, ly, x, y) => {
      const u = (lx + 80) % 3.6;
      if (u < 0.9) return pk(RT, 0.3 - (ly - 35) / 70, x, y);
      return (ly + 80) % 4 < 1 ? RT[1] : ly < 27 ? "#3c1c10" : pk(RT, 0.02 + (ly - 27) / 120, x, y);
    }), RT[12]);
    part(() => {
      ell(31, 33, 20, 22, (lx, ly, x, y) => {
        const hx = (lx - 31) / 17.6, hy = (ly - 33) / 19.6;
        if (hx * hx + hy * hy <= 1) return 0;
        const a = Math.atan2(ly - 33, lx - 31);
        const k = ((a * 9 + Math.hypot(lx - 31, ly - 33) * 1.4) % 1.6 + 1.6) % 1.6;
        const v = 0.74 - (lx - 31) / 60 - (ly - 33) / 70;
        return pk(RT, v + (k < 0.45 ? -0.3 : k < 1 ? 0.2 : 0), x, y);
      });
    }, OUT, 0.6);
    part(() => {
      ell(31, 33, 10, 11, linen);
      path([[24, 27], [26, 24.4], [31, 23.4]], 0.15, WH[12]);
    });
    part(() => { ell(31, 46, 13.5, 6, linen); });
    part(() => {
      const teal = ramp("2f6c7c 469aa4 6cc4c4 a8e4dc");
      ell(24, 39, 5, 5.5, (lx, ly, x, y, nx, ny, nz) => pk(teal, lit(nx, ny, nz) * 0.9 + ((x + y) % 4 === 0 ? 0.12 : 0), x, y));
      for (let k = 0; k < 4; k++) line(24, 39, 24 + Math.cos(k * TAU / 4 + 0.6) * 4, 39 + Math.sin(k * TAU / 4 + 0.6) * 4.4, teal[2], 0.6);
      dot(24, 39, WH[12], 1.8);
    });
    line(26, 33, 31, 35, WH[3], 0.8); line(31, 35, 36, 33, WH[3], 0.8); dot(31, 35, WH[0], 1.8);
    path([[22.6, 25.6], [24, 30]], 0.15, WH[4]);
    path([[20, 47.6], [31, 49.4], [42, 47.6]], 0.15, WH[3]);
    xf();
    present();
    if (f % 24 < 6) spark(f < 24 ? 13 : 49, 14, 1.8);
    if (Math.abs(Math.cos(p)) > 0.8) {
      const s = Math.cos(p) > 0 ? 1 : -1;
      for (const q of [30, 38]) { const x = 31 - s * 24 - Math.sin(p) * 6; ln(x, q, x - s * 2.6, q + 0.6, MT[6], 1); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    xf();
    scene(f, f * TAU / N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hanging_egg_chair_hi;
}
]);
