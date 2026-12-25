window.pixelBatch("4171-hi",[
function(){
const bobsleigh_hi = (() => {
  // ボブスレー　12fps・48コマ
  const size = 164, S = 74, DX = 2, DY = 2, N = 48;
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

  // 流線形の塗装面：鋭い映り込み
  const paintRed = (lx, ly, x, y) => {
    const h = ly - 33 - Math.max(0, lx - 42) * 0.35;
    const v = h < 1 ? 0.98 : h < 3 ? 0.8 : h < 4.2 ? 0.94 : h < 7 ? 0.62 : h < 11 ? 0.46 : h < 13.6 ? 0.24 : 0.36;
    return pk(RD, v + nb(x, y) * 0.05 + na(x, y) * 0.05 - (lx > 55 ? 0.08 : 0), x, y);
  };
  const suit = (J, x0) => (lx, ly, x, y) => pk(J, (lx < x0 - 2 ? 0.82 : lx < x0 + 4 ? 0.56 : 0.3) + ((x - y) % 4 === 0 ? 0.08 : 0) + na(x, y) * 0.12, x, y);
  function rider(id, x, y, H, V, J, ox, oy) {
    part(() => {
      poly([[x - 7, y + 17], [x - 5, y + 6], [x + 2, y + 5], [x + 9, y + 10], [x + 8, y + 18]], suit(J, x));
      line(x - 1, y + 8, x + 6, y + 13, J[2], 0.8);
    });
    part(() => {
      ell(x, y, 8, 7.5, (lx, ly, px, py, nx, ny, nz) => {
        const v = lit(nx, ny, nz);
        return pk(H, v * 0.92 + (nx + ny > 0.95 ? 0.22 : 0), px, py);
      });
      path([[x - 6, y - 2.4], [x - 3.6, y - 5.4], [x + 1, y - 6.6]], 0.45, "#ffffff");
      path([[x - 6.6, y + 3], [x, y + 4.6], [x + 6, y + 3.8]], 0.25, H[2]);
      dot(x - 5, y + 1.6, H[3], 1.4);
    });
    part(() => {
      poly([[x + 1, y - 2], [x + 8, y - 1], [x + 7, y + 3], [x + 2, y + 3]], (lx, ly, px, py) => mix(V[9], V[1], (ly - y + 2) / 4 + nb(px, py) * 0.2));
      line(x + 3, y - 1, x + 6, y - 0.4, V[11], 0.8);
      dot(x + 3, y, "#ffffff", 1.1); dot(x + 5.6, y + 1.4, V[10], 0.8);
    }, OUT, 0.4);
  }
  function scene(f, p) {
    const tilt = Math.sin(p) * 0.1;
    const bob = f % 6 < 3 ? 0 : 0.6;
    for (let i = 0; i < 7; i++) {
      const x = 62 - ((f * 3 + i * 11) % 56), y = 53 + (i % 4) * 2.6, e = Math.min(64, x + 8);
      line(x, y, e, y, i % 2 ? "#7cc8ee" : "#aee2f6", 0.9);
      line(x, y, Math.min(e, x + 3), y, "#e8fbff", 1.2);
    }
    xf(tilt, 34, 45, 0, bob);
    part(() => {
      path([[8, 50], [13, 54], [54, 54], [62, 48]], 1.1, MT);
      line(14, 53.6, 53, 53.6, "#ffffff", 0.7);
      for (const x of [19, 45]) { rect(x, 47, 3, 7, MT); line(x, 47, x, 53, MT[10], 0.6); }
    });
    rider("a", 19, 24, WH, NV, BL);
    rider("b", 36, 23, GD, BK, WH);
    part(() => {
      poly([[6, 33], [13, 30], [24, 33], [42, 33], [52, 36], [59, 41], [63, 45], [58, 48], [46, 49], [10, 49], [6, 45]], paintRed);
      line(12, 32, 23, 35, RD[12], 0.8); line(24, 34.6, 42, 34.6, RD[12], 0.8); path([[43, 35], [52, 37.6], [58, 41.6]], 0.3, "#ffd0c4");
      line(9, 34, 9, 44, RD[10], 0.8);
    });
    part(() => { poly([[8, 41], [40, 40], [60, 44], [56, 46], [38, 43], [8, 44]], (lx, ly, x, y) => pk(WH, (ly < 42.4 ? 0.98 : 0.68), x, y)); }, OUT, 0.5);
    part(() => { ell(29, 36, 3.2, 2.2, GD); line(27.4, 36, 30.6, 36, GD[2], 0.8); dot(28, 35, GD[12], 0.8); });
    part(() => { ell(52, 40.5, 3.6, 1.8, BL); dot(50.6, 40, BL[12], 0.9); });
    line(12, 47, 45, 47, RD[1], 1);
    for (let x = 15; x < 44; x += 7) { dot(x, 45.6, RD[11], 1); }
    xf();
    present();
    for (let i = 0; i < 14; i++) {
      const t = ((f * 2 + i * 7) % 24) / 24;
      const x = 14 - t * 11 + (i % 3) * 2, y = 51 - Math.sin(t * Math.PI * 0.8) * (8 + (i % 5) * 3) + (i % 2) * 2;
      puff(x + 1, y, t < 0.35 ? 1.5 : 0.7, "#ffffff", "#7cb4dc");
      fdot(x + 3.4, y + 1.4, "#e8fbff", 1);
    }
    for (let i = 0; i < 4; i++) {
      const x = 60 - ((f * 4 + i * 17) % 48), y = 8 + i * 4 + (i % 2) * 2;
      ln(x, y, x + 4, y, "#aee2f6", 1); ln(x + 4, y, x + 7, y, "#7cc8ee", 0.6);
    }
    if (f % 16 < 5) spark(57, 51, 1.8, "#a5d2ff");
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
return bobsleigh_hi;
},
function(){
const ski_goggles_hi = (() => {
  // スキーゴーグル　12fps・48コマ
  const size = 164, S = 74, DX = 4, DY = 5, N = 48;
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

  const bowR = ramp("7a2ad0 3858e4 16a8e8 20d0a0 8ce040 ffe040 ff9428 f4486c");
  const band = [NV[9], RD[9], WH[9], RD[6], NV[6]];
  const lens = [[12, 26], [17, 23], [26, 21.5], [42, 21.5], [51, 23], [56, 26], [56, 40], [52, 46], [45, 49], [40, 46], [34, 39], [28, 46], [23, 49], [16, 46], [12, 40]];
  const frame_ = [[8, 24], [13, 19], [24, 17], [44, 17], [55, 19], [60, 24], [60, 41], [55, 50], [46, 53], [39, 50], [34, 44], [29, 50], [22, 53], [13, 50], [8, 41]];
  function scene(f, p) {
    const fy = Math.sin(p) * 1.6;
    xf(Math.sin(p) * 0.04, 34, 34, 0, fy);
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 22, 27], [34 + s * 29, 30], [34 + s * 29, 39], [34 + s * 22, 43]], (lx, ly, x, y) => {
          const c = ly < 31 ? NV[9] : ly < 33 ? RD[9] : ly < 36 ? WH[9] : ly < 38 ? RD[6] : NV[6];
          const rib = (x % 3 === 0) ? "#1c0c34" : "#ffffff";
          return mix(c, rib, x % 3 === 0 ? 0.2 : x % 3 === 1 ? 0.1 : 0);
        });
        line(34 + s * 23, 28, 34 + s * 23, 42, BK[3], 0.9);
      });
    }
    const top = [[10, 26], [13, 15], [22, 8], [34, 6], [46, 8], [55, 15], [58, 26]];
    part(() => {
      path(top, 3.4, (lx, ly, x, y, nx, ny, nz) => pk(NV, lit(nx, ny, nz) * 0.8 + ((x + y) % 3 === 0 ? 0.14 : 0), x, y));
      path(top, 1.2, (lx, ly, x, y) => pk(WH, x % 3 === 0 ? 0.6 : 0.88, x, y));
      path([[13, 17], [22, 9], [34, 7], [46, 9], [55, 17]], 0.4, RD[9]);
    });
    part(() => {
      poly(frame_, (lx, ly, x, y) => pk(WH, (ly < 21 ? 1 : ly < 25 ? 0.88 : ly > 49 ? 0.34 : ly > 45 ? 0.56 : lx > 52 ? 0.62 : 0.8) + na(x, y) * 0.06, x, y));
      line(13, 19.6, 24, 17.6, "#ffffff", 1); line(24, 17.6, 40, 17.6, "#ffffff", 0.8);
      for (let x = 14; x < 22; x += 2) line(x, 49.6, x + 1, 51.4, WH[1], 0.8);
      for (let x = 46; x < 55; x += 2) line(x + 1, 49.6, x, 51.4, WH[1], 0.8);
    });
    const shift = (f % 48) - 24, gx = 34 + shift * 1.8;
    part(() => {
      poly(lens, (lx, ly, x, y) => {
        // 虹色の下地
        let c = pk(bowR, (lx * 0.5 + ly - 28) / 36 + na(x, y) * 0.04, x, y);
        // 雪山の映り込み
        const u = ((lx - shift * 0.4 + 96) % 24) - 12;
        const ridge = 34 + Math.abs(u) * 0.9 + na(x, y) * 1.4;
        if (ly > ridge && ly < ridge + 8) {
          const snow = ly < ridge + 2.4 + Math.sin(lx * 1.6) * 0.8;
          c = snow ? mix(c, "#ffffff", u < 0 ? 0.95 : 0.72) : mix(c, u < 0 ? "#d4ecff" : "#6c8cd8", 0.62);
        } else if (ly >= ridge + 8) c = mix(c, "#eef6ff", 0.3);
        const d = lx + ly * 0.8 - gx - 28;
        if ((d > 0 && d < 4) || (d > 6 && d < 8)) c = mix(c, "#ffffff", d > 1 && d < 3 ? 0.9 : 0.6);
        // 曲面の縁は暗く落とす
        const ex = (lx - 34) / 22, ey = (ly - 34) / 15, e = ex * ex + ey * ey;
        if (e > 0.72) c = mix(c, "#1a1050", Math.min(0.55, (e - 0.72) * 0.9));
        return c;
      });
      for (const s of [[13.4, 27, 20, 22.8], [13.4, 30, 16.4, 27.4], [50, 44.4, 54, 40]]) line(s[0], s[1], s[2], s[3], "#ffffff", 1.1);
    }, NV[3], 0.7);
    for (const x of [27, 34, 41]) { rect(x - 2, 18.4, 4, 1, MT[3]); line(x - 1.6, 19.4, x + 0.8, 19.4, MT[9], 0.6); }
    for (const s of [[10.5, 0.82], [57.5, 0.5]]) {
      part(() => {
        ell(s[0], 33, 2.4, 6, (lx, ly, x, y) => pk(WH, s[1] - (ly - 33) / 30, x, y));
        ell(s[0], 33, 1, 2.2, RD); dot(s[0] - 0.3, 32, RD[12], 0.8);
      });
    }
    xf();
    present();
    for (let i = 0; i < 9; i++) {
      const x = 4 + ((i * 23) % 60) + Math.sin(p * 2 + i) * 2, y = 3 + ((f * (i % 2 ? 2 : 1) + i * 17) % 48) * 1.25;
      const big = i % 3 === 0, r = big ? 1.8 : 1.2;
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3 + (big ? p : 0);
        ln(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, "#5aa8e0", 0.7);
      }
      fdot(x, y, "#ffffff", big ? 1.6 : 1.1);
      if (big) for (let k = 0; k < 6; k++) fdot(x + Math.cos(k * Math.PI / 3 + p) * r, y + Math.sin(k * Math.PI / 3 + p) * r, "#aee2f6", 0.8);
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
return ski_goggles_hi;
},
function(){
const boxing_ring_hi = (() => {
  // ボクシングリング　12fps・48コマ
  const size = 164, S = 76, DX = 3, DY = 5, N = 48;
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

  // 帆布の織り目
  const canvasB = (b) => (lx, ly, x, y) => pk(BL, b + ((x + y * 2) % 4 === 0 ? 0.07 : 0) + na(x, y) * 0.11 + nb(x, y) * 0.06, x, y);
  const steel = (lx, ly, x, y, nx) => pk(MT, nx < -0.5 ? 0.62 : nx < -0.1 ? 1 : nx < 0.4 ? 0.55 : 0.2, x, y);
  function post_(id, x, y, h, C) {
    keep(id, () => {
      cyl(x - 2, y - h, 5, h + 1, steel);
      rect(x - 3, y - h + 3, 7, h - 9, (lx, ly, px, py) => {
        const u = (lx - x + 3.5) / 7;
        return pk(C, (u < 0.14 ? 0.55 : u < 0.36 ? 0.95 : u < 0.66 ? 0.6 : u < 0.86 ? 0.36 : 0.18) + nb(px, py) * 0.06, px, py);
      });
      for (let ly = y - h + 6; ly < y - 8; ly += 3.4) line(x - 3, ly, x + 3, ly, C[2], 0.7);
      ell(x, y - h - 1, 2.8, 2.4, GD);
      dot(x - 1, y - h - 2, GD[12], 1);
    }, 0, 0);
  }
  function ropes(a, b, hs, bx, by, flex) {
    [RD, WH, BL].forEach((R, i) => {
      part(() => {
        const c = R === WH ? 11 : 9;
        const ya = a[1] - hs[0] + i * hs[0] * 0.27, yb = b[1] - hs[1] + i * hs[1] * 0.27;
        const m = [(a[0] + b[0]) / 2 + bx * flex, (ya + yb) / 2 + by * flex + 1];
        path([[a[0], ya], m, [b[0], yb]], 0.55, (lx, ly, x, y) => ((x + y) % 6 === 0 ? R[c - 4] : R[c]));
      }, OUT, 0);
    });
  }
  function scene(f, p) {
    const flex = Math.sin(p * 4) * (f < 24 ? 3 * (1 - f / 24) : 0);
    keep("floor", () => {
      part(() => { poly([[3, 45], [63, 45], [61, 60], [5, 60]], (lx, ly, x, y) => pk(BL, (lx < 20 ? 0.46 : lx < 46 ? 0.32 : 0.2) + Math.sin(lx * 0.9 + na(x, y) * 3) * 0.06 + nb(x, y) * 0.05, x, y)); });
      part(() => { poly([[12, 27], [52, 27], [63, 46], [3, 46]], (lx, ly, x, y) => canvasB(0.5 + (ly - 27) / 80 - Math.abs(lx - 32) / 160)(lx, ly, x, y)); });
      rect(4, 46, 59, 2, WH);
      line(4, 45.8, 62, 45.8, WH[12], 0.7);
      ell(32, 36, 12, 4.6, canvasB(0.9)); ell(32, 36, 9, 3.2, canvasB(0.68));
      ell(32, 36, 3, 1.4, WH[11]);
      for (let x = 12; x < 56; x += 8) {
        rect(x, 51, 4, 6, (lx, ly, px, py) => pk(RD, lx < x + 1 ? 0.8 : 0.55, px, py));
        line(x, 51, x + 3, 51, RD[12], 0.7); line(x, 55.8, x + 3, 55.8, RD[2], 0.6);
        line(x + 0.6, 53.4, x + 2.4, 53.4, WH[9], 0.8);
      }
      line(5.4, 59, 60.6, 59, BL[1], 0.8);
    }, 0, 0, false, 0);
    post_("p1", 13, 29, 13, WH);
    post_("p2", 51, 29, 13, WH);
    ropes([13, 29], [51, 29], [12, 12], 0, -0.7, flex);
    ropes([13, 29], [5, 48], [12, 15], -0.6, 0, flex);
    ropes([51, 29], [61, 48], [12, 15], 0.6, 0, flex);
    post_("p3", 5, 48, 17, RD);
    post_("p4", 61, 48, 17, BL);
    ropes([5, 48], [61, 48], [14, 14], 0, 1, flex);
    const ring = f < 20;
    const jig = ring && f % 4 < 2 ? 0.8 : 0;
    line(52, 13, 55, 5, MT[3], 1.4); line(55, 5, 61, 5, MT[3], 1.4); line(55, 4.6, 61, 4.6, MT[9], 0.6);
    part(() => { rect(57, 4, 8, 2, MT); line(61, 6, 61, 8, MT[6], 1.2); });
    part(() => {
      ell(60 + jig, 14, 6, 6, (lx, ly, x, y, nx, ny, nz) => {
        const r = Math.hypot(nx, ny);
        return pk(GD, lit(nx, ny, nz) * 0.8 + 0.06 + Math.sin(r * 22) * 0.09 + (Math.abs(nx + ny) < 0.2 ? 0.1 : 0), x, y);
      });
      ell(60 + jig, 14, 3, 3, (lx, ly, x, y, nx, ny) => pk(GD, 0.36 + (nx + ny) * 0.3, x, y));
      ell(59 + jig, 13, 1.4, 1.4, GD[11]); dot(58.6 + jig, 12.6, "#ffffff", 0.9);
    });
    present();
    if (ring) {
      const r = 8 + (f % 6);
      for (let a = 2.3; a < 3.9; a += 0.2) ln(60 + Math.cos(a) * r, 14 + Math.sin(a) * r, 60 + Math.cos(a + 0.2) * r, 14 + Math.sin(a + 0.2) * r, GD[6], 1);
      if (f % 8 < 5) spark(57, 11, 2.6);
    }
    if (f >= 28 && f < 34) spark(5, 30, 1.8);
    if (f >= 36 && f < 42) spark(13, 15, 1.8);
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
return boxing_ring_hi;
},
function(){
const shot_put_ball_hi = (() => {
  // 砲丸　12fps・48コマ
  const size = 164, S = 76, DX = 2, DY = 6, N = 48;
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

  const SD = ramp("6c3c1c 96582a bc7a3c da9c58 f2c484");
  const IR = ramp("1e2132 31364c 484f68 676f8a 939bb4 d4daea");
  // 土：砂粒と踏み跡
  const soil = (lx, ly, x, y) => {
    const g = nb(x, y);
    return pk(SD, (ly < 47 ? 0.46 : 0.66) + na(x, y) * 0.3 + (g > 0.4 ? 0.3 : g < -0.4 ? -0.32 : 0) + g * 0.08, x, y);
  };
  const pit = () => {
    ell(34, 52, 19, 5.5, (lx, ly, x, y) => pk(SD, 0.24 + na(x, y) * 0.2 + nb(x, y) * 0.14 + (ly - 52) * 0.02, x, y));
    ell(34, 52, 15, 3.8, (lx, ly, x, y) => pk(SD, 0.06 + nb(x, y) * 0.2, x, y));
  };
  function scene(f, p) {
    keep("circle", () => {
      part(() => { ell(34, 52, 29, 10.5, soil); });
      ell(34, 52, 29, 10.5, (lx, ly, x, y) => {
        const r = Math.pow((lx - 34) / 29, 2) + Math.pow((ly - 52) / 10.5, 2);
        if (r <= 0.74) return 0;
        return pk(WH, (ly > 55 ? 0.9 : 0.6) + nb(x, y) * 0.2 - (r > 0.93 ? 0.24 : 0), x, y);
      });
      for (let i = 0; i < 30; i++) {
        const x = 12 + hash(i, 21) * 44, y = 45 + hash(i, 22) * 14;
        if (Math.pow((x - 34) / 24, 2) + Math.pow((y - 52) / 8, 2) < 1) { dot(x, y + 0.4, SD[2], 1.1); dot(x - 0.2, y, SD[11], 0.8); }
      }
    }, 0, 0, false, 0);
    let h = 0, sq = 0;
    if (f < 14) h = 0;
    else if (f < 26) h = 13 * Math.sin((f - 14) / 12 * Math.PI / 2);
    else if (f < 30) h = 13;
    else if (f < 36) h = 13 * (1 - Math.pow((f - 29) / 7, 2));
    if (f >= 36 && f < 40) sq = [3, 2, 1, 0][f - 36];
    if (f >= 36 || f < 14) pit();
    else ell(34, 52, 17 - h * 0.45, 4.5 - h * 0.1, (lx, ly, x, y) => pk(SD, 0.02 + nb(x, y) * 0.16, x, y));
    const cx = 34, cy = 33 - h + sq, rx = 20 + sq * 0.8, ry = 20 - sq * 0.8;
    const sh = -16 + ((f * 2) % 48) * 0.9;
    part(() => {
      ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => {
        let v = -0.42 * nx - 0.54 * ny + 0.66 * nz - 0.05;
        if (ny > 0.55 && nz < 0.6) v += 0.16;
        // 鋳鉄のくぼみ（球に貼り付く模様）
        const gx = ((lx - cx) / (0.6 + nz * 0.5) + 40) * 1.5, gy = ((ly - cy) / (0.6 + nz * 0.5) + 40) * 1.5;
        const g = hash(gx | 0, gy | 0);
        v += na(x, y) * 0.13 + (g > 0.91 ? -0.17 : g < 0.07 ? 0.13 : 0);
        const d = (lx - cx) + (ly - cy) * 0.5 - sh;
        if (d > 0 && d < 3.4 && nz > 0.35) v += d > 0.8 && d < 2.4 ? 0.28 : 0.15;
        return pk(IR, v, x, y);
      });
      ell(cx - 8, cy - 9, 4, 2.8, (lx, ly, x, y, nx, ny) => pk(IR, 0.98 - (nx * nx + ny * ny) * 0.3, x, y));
      ell(cx - 9, cy - 10, 1.8, 1.2, "#ffffff");
    }, OUT, 0.4);
    present();
    if (f >= 36) {
      const t = (f - 36) / 12;
      for (let i = 0; i < 18; i++) {
        const s = i % 2 ? 1 : -1;
        const x = 34 + s * (14 + (i % 5) * 1.5 + t * (7 + (i % 4) * 3));
        const y = 52 - Math.sin(t * Math.PI) * (5 + (i % 6) * 2.6);
        if (i % 3 === 0 && t < 0.75) puff(x, y, 1.5, SD[12], SD[3]);
        else { fdot(x, y, SD[6], 1.6); fdot(x + 1, y + 0.6, SD[10], 1); fdot(x - 0.6, y + 1.4, SD[3], 0.8); }
      }
      if (f < 41) for (const s of [-1, 1]) { ln(34 + s * 25, 42, 34 + s * 29, 39, SD[3], 1.2); ln(34 + s * 22, 36, 34 + s * 24, 32, SD[3], 1.2); }
    }
    if (f % 24 > 3 && f % 24 < 10) spark(cx - 9, cy - 10, f % 24 > 5 && f % 24 < 8 ? 3.2 : 1.8, "#d4daea");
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
return shot_put_ball_hi;
},
function(){
const karakuri_clock_tower_hi = (() => {
  // からくり時計　12fps・48コマ
  const size = 164, S = 76, DX = 3, DY = 6, N = 48;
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

  const BR = ramp("5c2418 8a3a24 b45434 d4724a ee9c70");
  // 煉瓦積み
  const brick = (lx, ly, x, y) => {
    const row = Math.floor(ly / 3.2), fy = ly / 3.2 - row, cx = (lx + row * 3.5) / 7, fx = cx - Math.floor(cx);
    if (fy < 0.2 || fx < 0.09) return pk(BR, 0.14 + nb(x, y) * 0.1, x, y);
    const b = lx < 22 ? 0.72 : lx > 46 ? 0.3 : 0.5;
    return pk(BR, b + (hash(Math.floor(cx), row) - 0.5) * 0.26 + (fy < 0.42 ? 0.16 : fy > 0.85 ? -0.14 : 0) + nb(x, y) * 0.09, x, y);
  };
  const gild = (lx, ly, x, y, nx, ny, nz) => pk(GD, lit(nx, ny, nz) * 0.85 + 0.08, x, y);
  function doll(x, y, R, kind, look) {
    part(() => {
      poly([[x - 2, y + 2], [x + 3, y + 2], [x + 4, y + 7], [x - 3, y + 7]], (lx, ly, px, py) => pk(R, (lx < x ? 0.8 : 0.52) + ((px % 3 === 0) ? -0.1 : 0), px, py));
      line(x - 2.4, y + 6.4, x + 3.4, y + 6.4, GD[9], 0.6);
      ell(x, y, 3, 3, SK);
      rect(x - 3, y - 4, 7, 2, R); line(x - 3, y - 4.3, x + 3, y - 4.3, R[11], 0.6);
      rect(x - 1, y - 5, 3, 1, GD);
    });
    dot(x - 1.1 + look, y, OUT, 1.1); dot(x + 1.1 + look, y, OUT, 1.1);
    line(x - 0.6 + look, y + 1.6, x + 0.6 + look, y + 1.6, RD[5], 0.6);
    dot(x - 2, y + 1.2, PK[9], 0.9); dot(x + 2, y + 1.2, PK[9], 0.9);
    if (kind === 0) { ell(x + look * 2, y + 5, 2.2, 2.2, GD); ell(x + look * 2, y + 5, 1, 1, WH[11]); }
    else if (kind === 1) { line(x - 3, y + 4, x + 3 + look, y + 3, GD[9], 1.1); ell(x + 3 + look, y + 3, 1.2, 1.6, GD); }
    else {
      rect(x - 2, y + 4, 5, 3, WH[9]); line(x - 2, y + 4, x + 2, y + 4, RD[6], 0.8); line(x - 2, y + 6, x + 2, y + 6, RD[6], 0.8);
      line(x - 2, y + 4, x, y + 6, RD[3], 0.5); line(x, y + 6, x + 2, y + 4, RD[3], 0.5);
      line(x + look * 3, y + 2, x + look, y + 4, WD[11], 0.8);
    }
  }
  function scene(f, p) {
    let open = 0;
    if (f >= 6 && f < 12) open = (f - 5) / 6;
    else if (f >= 12 && f < 40) open = 1;
    else if (f >= 40 && f < 46) open = 1 - (f - 39) / 7;
    keep("pillar", () => {
      part(() => { cyl(28, 52, 13, 9, brick); });
      part(() => { rect(21, 59, 27, 3, (lx, ly, x, y) => pk(MT, (lx < 34 ? 0.78 : 0.56) - (ly > 60 ? 0.2 : 0) + na(x, y) * 0.24 + nb(x, y) * 0.1, x, y)); });
    }, 0, 0, false, 0);
    keep("house", () => {
      part(() => { rect(16, 17, 37, 36, brick); });
      part(() => { rect(14, 52, 41, 3, (lx, ly, x, y) => pk(GD, (ly < 52.6 ? 0.92 : lx < 34 ? 0.66 : 0.44) + na(x, y) * 0.12, x, y)); });
      part(() => {
        rect(20, 36, 29, 15, (lx, ly, x, y) => pk(PU, (ly < 39 ? 0.14 : 0.02) + (((lx + 40) % 5) < 1 ? 0.1 : 0), x, y));
      });
    }, 0, 0, false, 0);
    const dolls = [[25, RD, 0], [34, BL, 1], [43, GR, 2]];
    for (const q of dolls) {
      const look = Math.cos(p * 4 + q[2] * 2) * 0.8;
      const y = 41 + (Math.sin(p * 6 + q[2] * 2) > 0 || open === 0 ? 0 : 1);
      doll(q[0], y, q[1], q[2], look);
    }
    const dw = Math.round(14 * (1 - open));
    for (const s of [-1, 1]) {
      const w = Math.max(3, dw);
      const x = s < 0 ? 20 - (open > 0.5 ? 2 : 0) : 49 - w + (open > 0.5 ? 2 : 0);
      part(() => {
        rect(x, 36, w, 15, (lx, ly, px, py) => {
          if (lx - x < 0.6) return WD[12];
          return pk(WD, (s < 0 ? 0.74 : 0.52) + Math.sin(lx * 3.4 + na(px, py) * 4) * 0.1 + nb(px, py) * 0.06, px, py);
        });
        if (w > 6) {
          for (const r of [[38, 4], [44, 5]]) {
            rect(x + 2, r[0], w - 4, r[1], WD[3]);
            line(x + 2, r[0] - 0.4, x + w - 3, r[0] - 0.4, WD[1], 0.8);
            line(x + 2, r[0] + r[1] - 0.6, x + w - 3, r[0] + r[1] - 0.6, WD[11], 0.7);
          }
        }
        dot(s < 0 ? x + w - 2 : x + 1, 43, GD[9], 1.5);
      });
    }
    keep("lintel", () => { rect(18, 34, 33, 2, GD); line(18, 33.8, 50, 33.8, GD[12], 0.7); for (let x = 20; x < 50; x += 3) dot(x, 35, GD[3], 0.8); }, 0, 0);
    keep("roof", () => {
      poly([[34, 3], [59, 19], [9, 19]], (lx, ly, x, y) => {
        const row = Math.floor(ly / 2.8), fy = ly / 2.8 - row, c = (lx + (row % 2) * 2) / 4, fx = c - Math.floor(c);
        const d = (fx - 0.5) * (fx - 0.5);
        const left = lx < 34;
        const v = fy > 0.86 - d ? 0.06 : (left ? 0.62 : 0.34) + (fy < 0.34 ? 0.2 : 0) - (fx < 0.14 ? 0.14 : 0) + (hash(Math.floor(c), row) - 0.5) * 0.14;
        return pk(left ? BL : NV, v + nb(x, y) * 0.05, x, y);
      });
      line(34, 3, 10, 18.6, BL[12], 0.9); line(34, 3, 58, 18.6, NV[9], 0.9);
    }, 0, 0);
    keep("eave", () => { rect(10, 18, 49, 2, GD); line(10, 17.8, 58, 17.8, GD[12], 0.7); }, 0, 0);
    keep("dial", () => {
      part(() => { ell(34, 22, 11, 11, gild); for (let k = 0; k < 24; k++) dot(34 + Math.sin(k * TAU / 24) * 9.8, 22 - Math.cos(k * TAU / 24) * 9.8, GD[k % 2 ? 2 : 11], 0.8); });
      part(() => {
        ell(34, 22, 8.6, 8.6, (lx, ly, x, y, nx, ny) => pk(WH, 0.98 - Math.max(0, nx * nx + ny * ny - 0.5) * 0.5 - (nx + ny) * 0.06, x, y));
      });
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12, r = k % 3 ? 6.8 : 5.8;
        line(34 + Math.sin(a) * r, 22 - Math.cos(a) * r, 34 + Math.sin(a) * 7.4, 22 - Math.cos(a) * 7.4, k % 3 ? MT[3] : OUT, k % 3 ? 0.6 : 0.9);
      }
    }, 0, 0, false, 0);
    line(34, 22, 34 + Math.sin(p) * 6.4, 22 - Math.cos(p) * 6.4, OUT, 0.9);
    line(34, 22, 38.2, 18.8, RD[5], 1.4);
    ell(34, 22, 1.4, 1.4, GD); dot(33.6, 21.6, GD[12], 0.8);
    for (const s of [-1, 1]) {
      const x = 34 + s * 24;
      const a = Math.sin(p * 6) * 0.45 * open * s;
      line(34 + s * 17, 25.4, x, 25.4, BK[6], 1.6); line(34 + s * 17, 24.8, x, 24.8, BK[11], 0.6);
      xf(a, x, 26);
      part(() => {
        ell(x, 32, 4, 5, (lx, ly, px, py) => {
          if (ly > 32) return 0;
          const u = (lx - x) / 4;
          return pk(GD, u < -0.6 ? 0.66 : u < -0.2 ? 0.98 : u < 0.3 ? 0.6 : u < 0.7 ? 0.28 : 0.5, px, py);
        });
        rect(x - 5, 32, 11, 2, (lx, ly, px, py) => pk(GD, (ly < 32.4 ? 0.95 : 0.56) - (lx - x) / 22, px, py));
        ell(x, 35, 1.4, 1.4, GD[3]);
        line(x, 26, x, 27.6, MT[6], 1.4);
        line(x - 3, 30, x + 3, 30, GD[3], 0.6);
      });
      xf();
    }
    part(() => { ell(34, 3, 2, 2, GD); dot(33.4, 2.4, GD[12], 0.8); });
    present();
    for (const s of [-1, 1]) {
      const x = 34 + s * 24;
      if (open === 1 && f % 8 < 4) { ln(x + s * 5.4, 33.4, x + s * 7.4, 32, GD[6], 1); ln(x + s * 5.4, 38.6, x + s * 7, 40.4, GD[6], 1); }
    }
    if (open === 1) {
      for (let i = 0; i < 2; i++) {
        const t = ((f * 2 + i * 24) % 48) / 48;
        const x = i ? 58 + Math.sin(t * 6) * 2 : 8 + Math.sin(t * 6) * 2, y = 56 - t * 12;
        const R = i ? PU : PK;
        puff(x + 0.6, y + 0.6, 1.3, R[9], R[1]);
        ln(x + 2, y + 0.4, x + 2, y - 3.6, R[3], 1.1); ln(x + 2, y - 3.6, x + 3.8, y - 2.4, R[3], 1.1);
      }
    }
    if (f < 6) spark(28, 17, 1.8);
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
return karakuri_clock_tower_hi;
},
function(){
const revolving_door_hi = (() => {
  // 回転ドア　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const gold = ramp("3e2206 7a4a10 b97a16 e8a825 ffcb3d ffe680 fffbe0", 18);
  const stone = ramp("3f3953 5b5470 837d99 b4afc4 dcd8e6 f4f2fa", 14);
  const night = ramp("12233a 1d3452 2a4c70 37648a 4f86aa", 12);
  const glassF = ramp("3f7ea6 5a9ec4 6fb6d8 8fd0e8 b8e6f6 e4f9ff", 16);
  const glassB = ramp("2c5478 3b6a92 4f88b4 6aa6cc 8fd0e8", 12);
  const carpet = ramp("4a1c2c 6e2838 8c3a4a b0525a", 10);
  const metal = (x0, w) => (lx, ly, x, y) => {
    const u = (lx - x0) / w;
    let v = 0.9 - Math.abs(u - 0.32) * 1.25 + (vn(x * 0.9, y * 0.06) - 0.5) * 0.14;
    if (Math.abs(u - 0.72) < 0.07) v += 0.2;
    return pick(gold, v, x, y);
  };
  const back = bake(() => {
    part(() => ell(34.5, 55.5, 26.3, 6.3, (nx, ny, nz, lx, ly, x, y) => {
      let v = 0.62 - nx * 0.18 - ny * 0.22 + (fbmLite(x, y) - 0.5) * 0.3;
      if (Math.abs(vn(x * 0.07, y * 0.2) - 0.5) < 0.035) v -= 0.22;
      if (nx * nx + ny * ny > 0.82) v = ny < 0 ? v + 0.2 : v - 0.22;
      return pick(stone, v, x, y);
    }));
    part(() => {
      rr(12, 20, 57, 53, 0.4, (lx, ly, x, y) => {
        const u = (lx - 34.5) / 22.5;
        let v = 0.42 - u * u * 0.35 - u * 0.1;
        if ((lx - 12) % 7.4 < 0.5) v += 0.3;
        if (ly < 25) v -= 0.18;
        if (Math.abs(ly - 41) < 0.35) v += 0.22;
        if ((x + y * 2) % 58 < 7) v += 0.16;
        return pick(night, v, x, y);
      });
      ell(34.5, 52.5, 22.2, 5.2, (nx, ny, nz, lx, ly, x, y) => pick(carpet, 0.25 + (ny + 1) * 0.14 + (h2(x, y) - 0.5) * 0.18, x, y));
      ell(34.5, 53.2, 16.5, 3.1, (nx, ny, nz, lx, ly, x, y, d) => pick(carpet, d > 0.72 ? 0.95 : 0.55 + (h2(x, y) - 0.5) * 0.3, x, y));
    });
  });
  const front = bake(() => {
    part(() => rr(33.2, 20, 36.2, 54, 0.6, metal(33.2, 3)));
    part(() => {
      rr(9, 19, 13.2, 56.5, 1, metal(9, 4.2));
      rr(55.8, 19, 60, 56.5, 1, metal(55.8, 4.2));
    });
    part(() => {
      rr(9, 52.5, 13.2, 54, 0.3, gold[3]);
      rr(55.8, 52.5, 60, 54, 0.3, gold[3]);
    });
    part(() => {
      ell(34.5, 15.5, 25.4, 11.2, (nx, ny, nz, lx, ly, x, y) => {
        let v = lt(nx, ny, nz) * 0.95 + 0.02;
        const lon = Math.asin(cl(nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)), -1, 1));
        const rib = Math.abs(((lon / 0.42) % 1 + 1) % 1 - 0.5);
        if (rib > 0.43) v -= 0.24; else if (rib > 0.36) v += 0.12;
        v += (h2(x, y) - 0.5) * 0.05;
        return ly > 16 ? 0 : pick(gold, v, x, y);
      });
      rr(9, 15.5, 60, 22, 0.5, (lx, ly, x, y) => {
        const u = (lx - 9) / 51;
        let v = 0.86 - Math.abs(u - 0.32) * 0.95 + (vn(x * 0.8, y * 0.1) - 0.5) * 0.12;
        if (ly < 16.4) v += 0.22;
        return pick(gold, v, x, y);
      });
    });
    part(() => rr(8, 20, 61, 23.2, 1, (lx, ly, x, y) => pick(gold, (ly < 21 ? 0.94 : ly < 22.2 ? 0.66 : 0.42) - Math.abs((lx - 8) / 53 - 0.32) * 0.3, x, y)));
    part(() => {
      rr(32.8, 3.8, 36.2, 5.4, 0.8, gold[5]);
      ell(34.5, 6.8, 3.2, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(gold, lt(nx, ny, nz), x, y));
    });
  });
  function fbmLite(x, y) { return vn(x * 0.12, y * 0.2) * 0.65 + vn(x * 0.45, y * 0.6) * 0.35; }
  function render(f) {
    blit(back);
    const a = f / N * Math.PI;
    const doors = [0, 1, 2, 3].map(i => a + i * Math.PI / 2 + 0.3).sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const d of doors) {
      const ox = 34.5 + 20 * Math.cos(d), dz = 4 * Math.sin(d), w = ox - 34.5;
      if (Math.abs(w) < 1.2) continue;
      const isFront = Math.sin(d) > 0;
      part(() => poly([[34.5, 21], [ox, 21 + dz], [ox, 52 + dz], [34.5, 52]], (lx, ly, x, y) => {
        const s = (lx - 34.5) / w, top = 21 + dz * s, bot = 52 + dz * s, e = (1 - s) * Math.abs(w);
        if (ly < top + 1.9 || ly > bot - 1.9 || e < 1.6 || s * Math.abs(w) < 1) {
          const hi = ly < top + 0.8 || (ly > bot - 1.9 && ly < bot - 1.1) || (e > 0.5 && e < 1);
          return gold[(isFront ? 11 : 7) + (hi ? 5 : 0)];
        }
        const shine = ((x + y + 232 - f * 5) % 58 + 58) % 58;
        const v = 0.72 - (ly - top) / 62 - s * 0.12;
        if (isFront) {
          if (shine < 4) return glassF[15];
          if (shine < 11 || (shine > 15 && shine < 18)) return pick(glassF, v + 0.3, x, y);
          return pick(glassF, v - 0.05, x, y, 0.1);
        }
        return pick(glassB, shine < 8 ? v + 0.22 : v - 0.2, x, y, 0.1);
      }), 0.25);
      if (isFront) {
        const hx = 34.5 + w * 0.72, hy = 36 + dz * 0.72;
        part(() => cap(hx, hy, hx, hy + 7, 0.75, 0.75, (nx, ny, nz, s, q, lx, ly, x, y) => pick(gold, lt(nx, ny, nz) + 0.15, x, y)));
      }
    }
    blit(front);
    for (let i = 0; i < 7; i++) {
      const x = 13.5 + i * 7, on = (i + Math.floor(f / 4)) % 3 === 0;
      part(() => ell(x, 17.8, 1.15, 1.15, on ? 0xffffffff : gold[14]));
      if (on) spark(x, 17.8, 3, gold[15]);
    }
    const q = (f * 2) % 37;
    spark(16 + q, 10.5 + q / 12, f % 16 < 8 ? 6 : 4, gold[15]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return revolving_door_hi;
},
function(){
const playground_spring_rider_hi = (() => {
  // スプリング遊具　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function spin(L, cx, cy, a, ox = 0, oy = 0) {
    cx *= Z; cy *= Z;
    const b = L.bb, d = L.d, co = Math.cos(a), si = Math.sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const rx = cx + ox + px * co - py * si, ry = cy + oy + px * si + py * co;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - ox, dy = y + 0.5 - cy - oy;
        const sx = Math.floor(cx + dx * co + dy * si), sy = Math.floor(cy - dx * si + dy * co);
        if (sx < b[0] || sx > b[2] || sy < b[1] || sy > b[3]) continue;
        const c = d[sy * size + sx];
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function blk(lx, ly, c, w = 2, h = 2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }

  const yel = ramp("7a3c0c b4650f e8981a ffc62e ffe866 fffbd0", 18);
  const orange = ramp("5e2408 8a3f14 c46a14 e8861e ffb03c", 12);
  const cream = ramp("a86c3c d9a35a ffdf9a fff0c8 fffbee", 12);
  const red = ramp("4a0a1c 8c1830 c22a38 ee4a44 ff8a70 ffd0bc", 14);
  const steel = ramp("3c3e58 6d718c 9a9fb8 c8cde0 eef1fc ffffff", 16);
  const rubber = ramp("333147 4c4a62 6e6c86 9b99b2 c8c6da", 12);
  const blue = ramp("123a78 2f6fd0 6cb0ff d0ecff", 8);
  const ball = (r, x0, y0, rx, ry, tex = 0.06) => ell(x0, y0, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) + (vn(x * 0.16, y * 0.16) - 0.5) * tex;
    if (nx * 0.6 + ny * 0.8 > 0.78) v += 0.1;
    return pick(r, v, x, y);
  });
  const tube = (r, x0, y0, x1, y1, w0, w1 = w0, add = 0) => cap(x0, y0, x1, y1, w0 / 2, w1 / 2, (nx, ny, nz, s, q, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + add, x, y));
  const base = bake(() => {
    part(() => ell(34.5, 60.5, 18.4, 4.3, (nx, ny, nz, lx, ly, x, y, d) => {
      let v = 0.55 - nx * 0.2 - ny * 0.3 + (h2(x >> 1, y >> 1) - 0.5) * 0.16;
      if (d > 0.76) v += ny < 0 ? 0.22 : -0.25;
      return pick(rubber, v, x, y);
    }));
    for (const sx of [21, 34.5, 48]) part(() => ball(steel, sx, sx === 34.5 ? 63 : 60.8, 1.1, 0.8));
  });
  const rider = bake(() => {
    part(() => tube(orange, 18.5, 33.5, 12.5, 27.5, 6.4, 3.6, 0.18));
    part(() => tube(steel, 34.5, 42, 34.5, 45.5, 10.4));
    part(() => {
      ball(yel, 29.5, 36.5, 16.4, 9.4);
      tube(yel, 36.5, 34.5, 44.5, 26.5, 11.2, 11.2, 0.04);
    });
    part(() => ell(35.5, 13.5, 3.3, 6.3, (nx, ny, nz, lx, ly, x, y) => pick(orange, lt(nx, ny, nz) - 0.1, x, y)));
    part(() => {
      ball(yel, 42.5, 22.5, 12.3, 11.3);
      ball(cream, 51.5, 26.5, 7.3, 5.3, 0.04);
    });
    part(() => {
      ball(orange, 38.5, 14.5, 4.2, 6.2);
      ell(38.8, 15.2, 2, 3.8, (nx, ny, nz, lx, ly, x, y) => pick(cream, 0.2 + (ny + 1) * 0.2, x, y));
    });
    part(() => ball(red, 56.3, 23.6, 2.3, 2.1));
    for (const q of [[20, 40, 2.4, 1.7], [23.5, 42.4, 1.3, 1], [33, 25, 1.6, 1.2]]) ell(q[0], q[1], q[2], q[3], (nx, ny, nz, lx, ly, x, y) => pick(orange, 0.75 + nz * 0.2, x, y));
    ell(44.5, 27.8, 2.7, 1.7, (nx, ny, nz, lx, ly, x, y, d) => pick(red, 0.85 - d * 0.12, x, y, 0.3));
    cap(49.5, 29.6, 52, 30.4, 0.45, 0.45, orange[2]);
    cap(52, 30.4, 54.8, 29, 0.45, 0.45, orange[2]);
    part(() => ball(red, 27.5, 30.6, 9.4, 4.3, 0.02));
    for (let i = 0; i < 7; i++) blk(21.2 + i * 2.1, 31.2 + (i === 0 || i === 6 ? 0 : 0.8), red[11], 3, 1);
    part(() => tube(steel, 35.5, 30.5, 35.5, 17, 2.2));
    part(() => ball(red, 35.5, 17, 3.4, 3.4, 0));
    blk(33.8, 15.2, 0xffffffff, 3, 2);
    part(() => tube(steel, 33, 46.5, 44, 46.5, 3.2));
    part(() => { ball(blue, 33, 46.5, 2.4, 2.4, 0); ball(blue, 44.5, 46.5, 2.4, 2.4, 0); });
  });
  const K = hex("#251728");
  function render(f, ph) {
    const a = 0.14 * Math.sin(ph * 2);
    blit(base);
    for (let i = 0; i < 4; i++) {
      const y = 56.5 - i * 4.2, k = (y - 58) / -18, j = (y - 62.2) / -18;
      const c0 = 34.5 + Math.sin(a) * 18 * k * k, c1 = 34.5 + Math.sin(a) * 18 * j * j;
      if (i < 3) part(() => tube(steel, c0 + 7.2, y, c1 - 7.2, y - 2.2, 2.4, 2.4, -0.28));
      part(() => cap(c0 - 7.2, y + 2, c0 + 7.2, y, 1.65, 1.65, (nx, ny, nz, s, q, lx, ly, x, y2) => {
        let v = lt(nx, ny, nz) * 0.9 + 0.08;
        if (Math.abs(s - 0.32) < 0.09) v += 0.3;
        if (Math.abs(s - 0.78) < 0.06) v += 0.15;
        if (s < 0.1 || s > 0.93) v -= 0.25;
        return pick(steel, v, x, y2);
      }));
    }
    spin(rider, 34.5, 58.5, a);
    const R = (x, y) => [34.5 + (x - 34.5) * Math.cos(a) - (y - 58.5) * Math.sin(a), 58.5 + (x - 34.5) * Math.sin(a) + (y - 58.5) * Math.cos(a)];
    const e = R(45.6, 19.8);
    if (f % 24 === 11) cap(e[0] - 2, e[1], e[0] + 1.6, e[1], 0.55, 0.55, K);
    else {
      ell(e[0], e[1], 1.75, 2.6, K);
      ell(e[0] - 0.35, e[1] - 1, 0.75, 0.9, 0xffffffff);
      ell(e[0] + 0.45, e[1] + 1.2, 0.45, 0.45, steel[10]);
    }
    if (Math.abs(a) > 0.11) {
      const s = a > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) cap(34.5 + s * 25, 40.5 + k * 6, 34.5 + s * 28.5, 38 + k * 6, 0.45, 0.45, steel[5]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playground_spring_rider_hi;
},
function(){
const daruma_tumbler_hi = (() => {
  // 起き上がりこぼし　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function spin(L, cx, cy, a, ox = 0, oy = 0) {
    cx *= Z; cy *= Z;
    const b = L.bb, d = L.d, co = Math.cos(a), si = Math.sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const rx = cx + ox + px * co - py * si, ry = cy + oy + px * si + py * co;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(size - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(size - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - ox, dy = y + 0.5 - cy - oy;
        const sx = Math.floor(cx + dx * co + dy * si), sy = Math.floor(cy - dx * si + dy * co);
        if (sx < b[0] || sx > b[2] || sy < b[1] || sy > b[3]) continue;
        const c = d[sy * size + sx];
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  function spark(lx, ly, r, c1, c2 = 0xffffffff) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    dot(x, y, c2); dot(x - 1, y, c2); dot(x + 1, y, c2); dot(x, y - 1, c2); dot(x, y + 1, c2);
    dot(x - 1, y - 1, c1); dot(x + 1, y - 1, c1); dot(x - 1, y + 1, c1); dot(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const red = ramp("3a0612 6a0c1a 8c1220 b81a2c e0303a ff6a58 ffb0a0 ffe0d4", 20);
  const gold = ramp("5e3a08 a8700f e8a825 ffd84a fff09a fffce0", 14);
  const cream = ramp("8c7890 b7a2b4 dccbd2 fbefe6 ffffff", 14);
  const skin = ramp("c89880 ecc9b4 fff0de fffaf2", 10);
  const K = hex("#251728"), pink = ramp("fff0de ffc0b4 ff8f86", 6), shadow = ramp("5c5878 7d7896 a8a4bc", 6);
  const doll = bake(() => {
    const cx = 34.5, cy = 43.5;
    part(() => ell(cx, cy, 19.3, 18.3, (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz) + (vn(x * 0.13, y * 0.13) - 0.5) * 0.07;
      const v0 = ly - cy + nx * nx * 1.6;
      if (v0 < -2.6) return pick(red, v * 0.86, x, y);
      if (v0 < 0.4) {
        const edge = v0 < -1.9 || v0 > -0.3;
        return pick(gold, v + (edge ? -0.25 : 0.14) + (!edge && x % 7 < 2 ? -0.14 : 0), x, y);
      }
      return pick(cream, v + 0.12, x, y);
    }));
    part(() => ell(cx, cy - 20, 15.3, 14.3, (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz) + (vn(x * 0.13, y * 0.13) - 0.5) * 0.07;
      return pick(red, v * 0.86, x, y);
    }));
    part(() => ell(cx, cy - 18, 11.3, 9.3, (nx, ny, nz, lx, ly, x, y, d) => {
      if (d > 0.84) return pick(gold, lt(nx, ny, 0.45) + 0.1, x, y);
      return pick(skin, 0.74 - nx * 0.16 - ny * 0.2 - d * 0.14 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.06, x, y);
    }), 0.3, hex("#8a5412"));
    const fy = cy - 18;
    for (const s of [-1, 1]) {
      const ex = cx + s * 5;
      cap(ex - 2.5, fy - 1, ex - 1.2, fy - 2.6, 0.6, 0.75, K);
      cap(ex - 1.2, fy - 2.6, ex + 1.2, fy - 2.6, 0.75, 0.75, K);
      cap(ex + 1.2, fy - 2.6, ex + 2.5, fy - 1, 0.75, 0.6, K);
      cap(cx + s * 2, fy - 5.6, cx + s * 4.6, fy - 6.9, 0.85, 0.7, K);
      cap(cx + s * 4.6, fy - 6.9, cx + s * 8, fy - 5.2, 0.7, 0.3, K);
      ell(cx + s * 7.2, fy + 2.4, 2.5, 1.7, (nx, ny, nz, lx, ly, x, y, d) => pick(pink, 1 - d * 0.75, x, y, 0.3));
      for (let k = -1; k < 2; k++) cap(cx + s * (7.2 + k * 1.1), fy + 1.8, cx + s * (6.7 + k * 1.1), fy + 3, 0.22, 0.22, red[12]);
    }
    ell(cx, fy + 0.8, 0.9, 0.6, skin[1]);
    poly([[cx - 4.2, fy + 2.7], [cx - 2, fy + 3.7], [cx + 2, fy + 3.7], [cx + 4.2, fy + 2.7], [cx + 2.6, fy + 5.8], [cx, fy + 6.6], [cx - 2.6, fy + 5.8]], red[3]);
    ell(cx, fy + 5.4, 1.9, 0.9, red[10]);
    ell(cx, cy + 8, 7.3, 6.8, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.hypot(lx - cx, ly - cy - 8), petal = Math.cos(Math.atan2(ly - cy - 8, lx - cx) * 8);
      if (r < 2.2) return pick(red, 0.78 - nx * 0.2 - ny * 0.2, x, y);
      if (r < 2.9) return gold[2];
      if (r < 5 + petal * 0.4) return pick(gold, 0.66 - ny * 0.25 - nx * 0.2 + (petal > 0.3 ? 0.14 : 0), x, y);
      if (r < 5.6) return gold[3];
      return d < 0.97 ? pick(red, 0.55 - ny * 0.15 - nx * 0.15, x, y) : 0;
    });
    for (const s of [-1, 1]) {
      cap(cx + s * 16.4, cy + 3, cx + s * 12.6, cy + 9, 0.55, 0.3, gold[8]);
      cap(cx + s * 15.2, cy + 1.6, cx + s * 17.2, cy + 6.4, 0.4, 0.4, gold[8]);
    }
    ell(cx - 9, cy - 26, 2.1, 3.6, (nx, ny, nz, lx, ly, x, y, d) => pick(red, 0.98 - d * 0.22, x, y, 0.2));
    ell(cx - 10, cy - 28, 0.8, 1, red[19]);
    ell(cx - 13.5, cy + 6, 1.5, 4, (nx, ny, nz, lx, ly, x, y, d) => pick(cream, 1.05 - d * 0.14, x, y, 0.2));
  });
  function render(f) {
    const a = f < 10 ? 0.62 * Math.sin(f / 10 * Math.PI / 2) : 0.62 * Math.exp(-(f - 10) / 15) * Math.cos((f - 10) * 0.33) * Math.min(1, (47 - f) / 6);
    const ox = Math.round(a * 8 * Z);
    ell(34.5 + a * 9, 63, 18 - Math.abs(a) * 4, 1.5, (nx, ny, nz, lx, ly, x, y, d) => ((x + y) % 2 === 0 || d < 0.5 ? shadow[d < 0.45 ? 1 : 3] : 0));
    spin(doll, 34.5, 43.5, a, ox, 0);
    if (f >= 7 && f < 16) {
      cap(56.5, 12.5, 59.5, 16.5, 0.6, 0.35, shadow[5]);
      cap(53.5, 8.5, 55.5, 10.5, 0.55, 0.3, shadow[5]);
    }
    if (f > 36 || f < 3) spark(56, 22, f % 4 < 2 ? 5 : 8, gold[8]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return daruma_tumbler_hi;
},
function(){
const pikopiko_hammer_hi = (() => {
  // ピコピコハンマー　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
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
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function poly(p, sh) {
    let a = 99, b = 99, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    grow(a, b, c, d);
    const ya = Y0, yb = Y1, flat = typeof sh === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const s = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), e = Math.min(size - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = s; x <= e; x++) {
          const col = flat ? sh : sh((x + 0.5) / Z, ly, x, y);
          if (col) tg[y * size + x] = col;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function turn(cx, cy, a, u0, v0, u1, v1, sh) {
    const co = Math.cos(a), si = Math.sin(a);
    const xs = [u0 * co - v0 * si, u1 * co - v0 * si, u0 * co - v1 * si, u1 * co - v1 * si];
    const ys = [u0 * si + v0 * co, u1 * si + v0 * co, u0 * si + v1 * co, u1 * si + v1 * co];
    area(cx + Math.min(...xs), cy + Math.min(...ys), cx + Math.max(...xs), cy + Math.max(...ys), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, u = dx * co + dy * si, v = dy * co - dx * si;
      return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : sh(u, v, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }

  const yel = ramp("6e3c04 c47a10 e0941a ffcb3d fff09a fffce0", 16);
  const red = ramp("4a0618 74102a a81830 d8303a f23c40 ff7a66 ffb4a0 ffe8e0", 22);
  const star = ramp("b4641e ffb02a ffe24a fff7b0 ffffff", 10);
  const line = hex("#4a78d8"), wind = hex("#8fa4d8");
  function render(f) {
    const ease = x => x * x * (3 - 2 * x);
    let s = 0;
    if (f >= 16 && f < 23) s = ((f - 16) / 7) ** 2;
    else if (f >= 23 && f < 32) s = 1;
    else if (f >= 32 && f < 44) s = 1 - ease((f - 32) / 12);
    const a = -0.16 - s * 0.62 - (f < 16 ? 0.1 * Math.sin(f / 16 * Math.PI) : 0);
    const sq = f >= 23 && f < 32 ? Math.max(0, 1 - (f - 23) / 7) : 0;
    const vx = 45.5, vy = 55.5, hl = 17.3 - sq * 5, hw = 11.3 + sq * 2;
    part(() => turn(vx, vy, a, -3.7, -26, 3.7, 4, (u, v, x, y) => {
      let k = 0.82 - Math.abs(u / 3.7 + 0.3) * 0.5 + (vn(u * 2.5, v * 0.15) - 0.5) * 0.1;
      if (v > -10) {
        const g = ((v % 3) + 3) % 3;
        k += g < 0.7 ? -0.32 : g < 1.3 ? 0.14 : 0;
      }
      return pick(yel, k, x, y);
    }));
    part(() => turn(vx, vy, a, -5.3, 2, 5.3, 8.4, (u, v, x, y) => {
      const nx = u / 5.3, ny = (v - 5) / 3.3, d = nx * nx + ny * ny;
      return d <= 1 ? pick(yel, lt(nx, ny, Math.sqrt(1 - d)) * 0.9, x, y) : 0;
    }));
    part(() => turn(vx, vy, a, -hl + 4, -33 - hw, hl - 4, -33 + hw, (u, v, x, y) => {
      const step = (Math.abs(u) / (hl - 4)) * 9, fr = step % 1, rib = Math.floor(step) % 2;
      const h = hw - rib * 1.8 - Math.abs(fr - 0.5) * 0.9, n = (v + 33) / h;
      if (Math.abs(n) > 1) return 0;
      let k = lt(0, n, Math.sqrt(1 - n * n)) * 0.82 + 0.04;
      k += rib ? -0.22 : 0.06;
      if (fr < 0.14) k -= 0.2; else if (fr < 0.34) k += 0.1;
      if (Math.abs(n + 0.55) < 0.09 && !rib) k += 0.2;
      return pick(red, k, x, y);
    }), 0.2);
    for (const side of [-1, 1]) {
      part(() => turn(vx, vy, a, side * (hl - 2) - 4.3, -34.3 - hw, side * (hl - 2) + 4.3, -31.7 + hw, (u, v, x, y) => {
        const dx = (u - side * (hl - 2)) / 4.3, dy = (v + 33) / (hw + 1.3), d = dx * dx + dy * dy;
        if (d > 1) return 0;
        let k = lt(dx * 0.8, dy, Math.sqrt(1 - d)) * 0.84 + 0.04 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.05;
        if (Math.abs(dx - side * 0.42) < 0.09 && Math.abs(dy) < 0.82) k -= 0.2;
        if ((dx + 0.25) ** 2 * 9 + (dy + 0.52) ** 2 * 22 < 1) k += 0.3;
        return pick(red, k, x, y);
      }));
    }
    part(() => turn(vx, vy, a, -4.3, -33 - hw - 0.4, 4.3, -33 + hw + 0.4, (u, v, x, y) => {
      const n = (v + 33) / (hw + 0.4);
      let k = lt(0, n, Math.sqrt(Math.max(0, 1 - n * n))) * 0.8 + 0.18;
      if (Math.abs(u) > 3.2) k -= 0.24;
      else if (Math.abs(u) > 2.4) k += 0.14;
      return pick(yel, k, x, y);
    }));
    if (f >= 23 && f < 34) {
      const k = f - 23;
      const burst = (cx, cy, r) => part(() => poly([[cx, cy - r], [cx + r * 0.32, cy - r * 0.32], [cx + r, cy - r * 0.22], [cx + r * 0.48, cy + r * 0.22], [cx + r * 0.65, cy + r], [cx, cy + r * 0.52], [cx - r * 0.65, cy + r], [cx - r * 0.48, cy + r * 0.22], [cx - r, cy - r * 0.22], [cx - r * 0.32, cy - r * 0.32]], (lx, ly, x, y) => pick(star, 0.72 - (lx - cx + ly - cy) / (r * 3.2), x, y, 0.15)), 0.2, star[0]);
      burst(14.5 - Math.min(4, k * 0.6), 20.5 - Math.min(8, k), 5.8);
      burst(36.5 + Math.min(5, k * 0.5), 58 + Math.min(1, k), 4.6);
      burst(10.5, 56.5 - k * 0.3, 4.2);
      for (const q of [[13, 29, 7, 27], [15, 46, 10, 51], [24, 16, 22, 10], [34, 17, 37, 11]]) cap(q[0], q[1], q[2], q[3], 0.85, 0.35, line);
    } else if (f >= 18 && f < 23) {
      for (let k = 0; k < 3; k++) cap(44.5 + k * 5, 8.5 + k * 6, 50.5 + k * 4, 14.5 + k * 6, 0.3, 0.65, wind);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pikopiko_hammer_hi;
},
function(){
const pin_art_toy_hi = (() => {
  // ピンアート盤　12fps・48コマ
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const sc = new Uint32Array(size * size);
  let tg = fb, bb = [size, size, 0, 0];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(list, steps = 14) {
    const src = list.split(" ").map(s => hex("#" + s)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.07) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
  function grow(x0, y0, x1, y1) {
    X0 = Math.max(1, Math.floor(x0 * Z)); Y0 = Math.max(1, Math.floor(y0 * Z));
    X1 = Math.min(size - 2, Math.ceil(x1 * Z)); Y1 = Math.min(size - 2, Math.ceil(y1 * Z));
    if (X0 < bb[0]) bb[0] = X0; if (Y0 < bb[1]) bb[1] = Y0;
    if (X1 > bb[2]) bb[2] = X1; if (Y1 > bb[3]) bb[3] = Y1;
  }
  function area(x0, y0, x1, y1, fn) {
    grow(x0, y0, x1, y1);
    const xa = X0, xb = X1, ya = Y0, yb = Y1;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, sh) {
    const flat = typeof sh === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return flat ? sh : sh(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function rr(x0, y0, x1, y1, r, sh) {
    const flat = typeof sh === "number";
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 - r, hh = (y1 - y0) / 2 - r;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw, qy = Math.abs(dy) - hh;
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.sqrt(qx * qx + qy * qy);
        d = r - l; gx = qx / l; gy = qy / l;
      } else if (qx > qy) { d = r - qx; gx = 1; } else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      return flat ? sh : sh(lx, ly, x, y, d, dx < 0 ? -gx : gx, dy < 0 ? -gy : gy);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, sh) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const flat = typeof sh === "number";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 >= r * r) return 0;
      if (flat) return sh;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return sh((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }
  function part(fn, k = 0.22, line = 0) {
    const prev = tg, outer = bb;
    tg = sc; bb = [size, size, 0, 0];
    fn();
    const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(size - 2, bb[2] + 1), yb = Math.min(size - 2, bb[3] + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x, c = sc[i];
        if (c) { prev[i] = c; continue; }
        const n = sc[i - size] || sc[i - 1] || sc[i + 1] || sc[i + size];
        if (n) prev[i] = line || ink(n, k);
      }
    }
    for (let y = ya; y <= yb; y++) sc.fill(0, y * size + xa, y * size + xb + 1);
    outer[0] = Math.min(outer[0], xa); outer[1] = Math.min(outer[1], ya);
    outer[2] = Math.max(outer[2], xb); outer[3] = Math.max(outer[3], yb);
    tg = prev; bb = outer;
  }
  function bake(fn) {
    const prev = tg, outer = bb;
    const d = new Uint32Array(size * size);
    tg = d; bb = [size, size, 0, 0];
    fn();
    const layer = { d, bb };
    tg = prev; bb = outer;
    return layer;
  }
  function blit(L, ox = 0, oy = 0, lo = 1, hi = size - 2) {
    const b = L.bb, d = L.d;
    const xa = Math.max(b[0], lo - ox), xb = Math.min(b[2], hi - ox);
    const ya = Math.max(b[1], 1 - oy), yb = Math.min(b[3], size - 2 - oy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = d[y * size + x];
        if (c) tg[(y + oy) * size + x + ox] = c;
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }

  const acrylic = ramp("356a94 4f93bd 6fb4d6 8fd0e8 bfeaf6 eafcff", 16);
  const panel = ramp("14142a 232540 30334f 3e4264", 10);
  const pinHand = ramp("5c6288 98a0c4 c2cae4 dce4fa ffffff", 12);
  const pinMid = ramp("2c2f48 484c6c 676c8e 8a90ae b4bad2", 12);
  const pinLow = ramp("22243a 363a58 50547a 676c8e 868cac", 12);
  const metal = ramp("5c6288 8a90ae c2cae4 eef2ff ffffff", 10);
  const dark = hex("#14142a");
  const shape = [
    "...............",
    "......##.......",
    "...##.##.##....",
    "...##.##.##....",
    "...##.##.##.##.",
    "...##.##.##.##.",
    "...##.##.##.##.",
    "...###########.",
    "##.###########.",
    "###.##########.",
    ".#############.",
    "..###########..",
    "....########...",
    "....########..."
  ];
  const frameBox = bake(() => {
    part(() => { rr(9, 58, 18, 64, 1.4, (lx, ly, x, y) => pick(acrylic, ly < 61.6 ? 0.34 : 0.14, x, y)); rr(50, 58, 59, 64, 1.4, (lx, ly, x, y) => pick(acrylic, ly < 61.6 ? 0.34 : 0.14, x, y)); });
    part(() => rr(6, 6, 62, 61, 5.5, (lx, ly, x, y, d, gx, gy) => {
      let v = 0.58 - (lx - 34) / 190 - (ly - 34) / 160;
      if (d < 2.2) v += (-gx * 0.6 - gy * 0.8) * 0.42;
      else if (d > 3.6 && d < 4.4) v += (gx * 0.6 + gy * 0.8) * 0.34 + 0.04;
      if ((x + y) % 96 < 8 || (x + y) % 96 > 90 && (x + y) % 96 < 93) v += 0.26;
      return pick(acrylic, v, x, y);
    }));
    part(() => rr(11, 11, 57, 56, 1.2, (lx, ly, x, y) => {
      const gx = (lx - 11.4) % 3, gy = (ly - 11.4) % 3;
      const hole = Math.hypot(gx - 1.3, gy - 1.3) < 0.9;
      return pick(panel, (hole ? 0.1 : 0.55) + (ly < 12.4 ? -0.3 : 0) + (h2(x, y) - 0.5) * 0.1, x, y);
    }), 0.3);
  });
  const screws = bake(() => {
    for (const q of [[9, 9], [59, 9], [9, 58], [59, 58]]) {
      part(() => ell(q[0], q[1], 1.9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(metal, lt(nx, ny, nz), x, y)));
      cap(q[0] - 0.9, q[1] + 0.9, q[0] + 0.9, q[1] - 0.9, 0.35, 0.35, metal[0]);
    }
  });
  function render(f, ph) {
    blit(frameBox);
    const amp = 0.62 + 0.38 * Math.cos(ph);
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 15; i++) {
        const gx = 12 + i * 3, gy = 13 + j * 3;
        const hand = shape[j][i] === "#" && amp > 0.3 - 0.01 * j;
        const ripple = 0.5 + 0.5 * Math.sin(Math.hypot(gx - 34, gy - 38) * 0.34 - ph * 3);
        const h = hand ? 0.8 + amp * 1.6 + ripple * 0.8 : ripple * 1.2;
        const lift = Math.round(h * Z);
        const r = hand ? pinHand : h > 0.7 ? pinMid : pinLow;
        const tone = hand ? (h > 2.6 ? 0.2 : 0) : 0;
        const px = Math.round((gx + 1) * Z) - 3, py = Math.round((gy + 1) * Z) - 3;
        for (let k = 1; k <= lift; k++) {
          const y = py + 3 - k + 2;
          dot(px + 1, y, r[2]); dot(px + 2, y, r[6]); dot(px + 3, y, r[4]); dot(px + 4, y, dark);
        }
        for (let v = 0; v < 6; v++) {
          for (let u = 0; u < 6; u++) {
            const nx = (u - 2.5) / 3, ny = (v - 2.5) / 3, d = nx * nx + ny * ny;
            if (d > 1) continue;
            const c = d > 0.62 && nx + ny > 0.2 ? r[1] : pick(r, lt(nx, ny, Math.sqrt(1 - d)) * 0.86 + 0.1 + tone, u, v, 0.05);
            dot(px + u, py + v - lift, c);
          }
        }
        if (hand || h > 0.7) dot(px + 2, py + 1 - lift, hand ? 0xffffffff : r[11]);
      }
    }
    blit(screws);
    const gx = 14 + f % 12;
    cap(gx, 9, gx + 10, 9, 0.6, 0.6, 0xffffffff);
    cap(gx + 12.5, 9, gx + 14, 9, 0.5, 0.5, 0xffffffff);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    tg = fb;
    render(t, t / N * TAU);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_art_toy_hi;
}
]);
