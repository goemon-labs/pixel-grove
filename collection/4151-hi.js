window.pixelBatch("4151-hi",[
function(){
const indian_sari_hi = (() => {
  // サリー　12fps・48コマ
  const size = 164, S = 68, DX = -6, DY = 1, N = 48;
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

  const MG = ramp("5e0c46 8e1462 c01f80 e53e9c ff86c4"), HR = ramp("1a0f1c 2c1a2c 47283c 6c4054");
  // 絹：縦ひだと細い織り目
  const silk = (base, fold) => (lx, ly, x, y) =>
    pk(MG, base + fold(lx, ly) + ((x + y * 2) % 4 === 0 ? 0.06 : 0) + na(x, y) * 0.08, x, y);
  // 金糸の縁
  const zari = (lx, ly, x, y) => {
    const m = (x + (y >> 1)) % 6;
    return pk(GD, (m < 2 ? 0.85 : m < 3 ? 0.3 : 0.6) + nb(x, y) * 0.2, x, y);
  };
  const skin = (lx, ly, x, y, nx, ny, nz) => pk(SK, 0.42 + lit(nx, ny, nz) * 0.45, x, y);
  const hair = (lx, ly, x, y, nx, ny, nz) => pk(HR, lit(nx, ny, nz) * 0.65 + (Math.sin((lx * 2.6 + ly * 0.9)) > 0.75 ? 0.28 : 0) + nb(x, y) * 0.12, x, y);
  function scene(f, p) {
    const w = Math.sin(p), w2 = Math.sin(p - 1.4), w3 = Math.sin(p * 2 - 2);
    part(() => {
      const pts = [[33, 23], [43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3], [47 + w2, 45], [40, 36]];
      poly(pts, silk(0.55, (x, y) => 0.24 * Math.sin((x - y) * 0.45 - p * 2) + 0.1 * Math.sin((x - y) * 1.1 - p * 2)));
      poly(pts, (lx, ly, x, y) => ((x % 9 < 2 && y % 9 < 2) ? GD[9] : 0));
      path([[43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2]], 1.1, zari);
      path([[62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3]], 1.6, zari);
    });
    keep("back", () => ell(31, 14, 10.5, 10.5, hair), 0, 0);
    keep("bun", () => { ell(41, 10, 4.5, 4.5, hair); path([[38, 9], [40, 12], [44, 12]], 0.3, GD[9]); dot(41, 7, GD[12], 1.8); }, 0, 0);
    keep("skirt", () => {
      const pts = [[23, 34], [38, 34], [42, 46], [46, 60], [12, 60], [18, 46]];
      poly(pts, silk(0.54, (x, y) => { const u = (x - 29) / (1 + (y - 30) * 0.5); return -u * 0.16 + 0.2 * Math.sin(u * 11) + 0.07 * Math.sin(u * 23); }));
      poly([[14, 53], [44, 53], [45, 56], [13, 56]], (lx, ly, x, y) => {
        const m = Math.abs((x % 10) - 5) + Math.abs((y % 8) - 4);
        return m < 3 ? GD[12] : m < 5 ? GD[6] : MG[2];
      });
      line(13.5, 53, 44.5, 53, GD[10], 0.8);
      poly([[13, 57], [45, 57], [46, 60.3], [12, 60.3]], zari);
      for (let x = 16; x < 44; x += 6) {
        for (const d of [[0, -1.3], [1.3, 0], [0, 1.3], [-1.3, 0]]) dot(x + d[0], 49.5 + d[1], GD[9], 1.4);
        dot(x, 49.5, GD[12], 1.3);
      }
    }, 0, 0);
    keep("body", () => {
      rect(27, 22, 7, 5, skin);
      poly([[22, 26], [39, 26], [37, 35], [24, 35]], (lx, ly, x, y) => pk(PU, 0.74 - (lx - 22) * 0.028 + ((x % 3 === 0) ? 0.08 : 0), x, y));
      rect(24, 32, 14, 3, skin);
      line(24, 31.7, 37, 31.7, GD[8], 0.8);
    }, 0, 0);
    keep("arm", () => {
      seg(22, 28, 18, 38, 2.6, skin, 2);
      seg(18, 38, 24, 42, 2, skin, 1.8);
      seg(22, 27, 20, 31, 3, PU);
      line(19, 31, 23, 31.8, GD[9], 1);
      for (const x of [19, 20.4, 21.6]) line(x, 39, x - 0.4, 43, x === 20.4 ? RD[9] : GD[9], 0.9);
      line(24, 41, 26.5, 42.5, SK[6], 0.7);
    }, 0, 0);
    keep("pallu", () => {
      poly([[34, 23], [42, 24], [28, 37], [22, 34]], silk(0.6, (x, y) => 0.26 * Math.sin((x + y) * 0.6) + 0.08 * Math.sin((x + y) * 1.7)));
      path([[34, 23.5], [22.5, 34]], 0.5, zari);
      path([[42, 24], [28, 37]], 0.9, zari);
    }, 0, 0);
    keep("face", () => {
      ell(29.5, 16, 7.6, 7.6, (lx, ly, x, y, nx, ny, nz) => pk(SK, 0.55 + lit(nx, ny, nz) * 0.38, x, y));
      poly([[21, 14], [22.5, 8], [31, 5], [38, 8], [39, 15], [35.5, 11.5], [31, 9], [30, 9], [25, 12.5]], hair);
      path([[30.5, 5.5], [30, 9]], 0.15, "#b81e32");
      line(24, 10, 28, 7.5, HR[8], 0.6); line(33, 7, 37, 10, HR[7], 0.6);
      line(24.4, 14, 27, 13.6, HR[2], 0.7); line(31.6, 13.6, 34.2, 14, HR[2], 0.7);
      line(29.6, 17, 29.2, 18.6, SK[5], 0.6);
      ell(24, 19.4, 1.5, 0.9, PK[9]); ell(35, 19.4, 1.5, 0.9, PK[9]);
      line(28.3, 20.8, 30.9, 20.8, RD[6], 1.1); line(28.8, 21.7, 30.4, 21.7, RD[9], 0.8);
      dot(29.7, 12, "#d02432", 2.2); dot(29.4, 11.7, "#ff8a72", 0.7);
    }, 0, 0);
    const blink = f === 30 || f === 31;
    for (const x of [26, 33]) {
      if (blink) line(x - 1.4, 16.6, x + 0.8, 16.6, OUT, 0.9);
      else {
        ell(x - 0.4, 16, 0.9, 1.3, "#241020");
        dot(x - 0.8, 15.4, "#ffffff", 0.8);
        line(x - 1.6, 14.7, x + 0.8, 14.4, OUT, 0.8);
      }
    }
    for (const x of [21.2, 38.2]) {
      const sw = Math.sin(p * 2 + x) * 0.6;
      line(x, 18, x + sw * 0.5, 20.6, GD[6], 0.6);
      dot(x + sw, 21.4, GD[9], 2); dot(x + sw - 0.3, 21, GD[12], 0.8);
    }
    present();
    const gl = [[50, 29], [17, 57], [61, 50], [30, 58], [30, 30], [41, 58]];
    if (f % 8 < 5) { const k = (f / 8) | 0; spark(gl[k][0], gl[k][1], f % 8 === 2 ? 2.6 : 1.7); }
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
return indian_sari_hi;
},
function(){
const tailcoat_hi = (() => {
  // 燕尾服　12fps・48コマ
  const size = 164, S = 70, DX = 0, DY = 1, N = 48;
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

  // ウール：斜めの織り目と毛羽
  const wool = (base) => (lx, ly, x, y, nx, ny, nz) =>
    pk(BK, base(lx, ly) + ((x + y) % 4 === 0 ? 0.07 : 0) + nb(x, y) * 0.12 + na(x, y) * 0.08, x, y);
  const satin = (base) => (lx, ly, x, y) => pk(BK, base + Math.max(0, Math.sin(lx * 0.55 + ly * 0.32)) * 0.34, x, y);
  const linen = (base) => (lx, ly, x, y) => pk(WH, base + (y % 3 === 0 ? -0.04 : 0) + nb(x, y) * 0.08, x, y);
  const button = (x, y) => () => {
    ell(x, y, 1.5, 1.5, GD);
    ell(x, y, 0.7, 0.7, GD[4]);
    dot(x - 0.5, y - 0.5, "#fff6bc", 1);
  };
  function scene(f, p) {
    const sw = Math.sin(p) * 3, sw2 = Math.sin(p - 1) * 3;
    for (const s of [-1, 1]) {
      const o = s < 0 ? sw : sw2;
      part(() => {
        poly([[34 + s * 3, 32], [34 + s * 15, 33], [34 + s * 15 + o * 0.5, 46], [34 + s * 12 + o, 62], [34 + s * 6 + o, 61], [34 + s * 2 + o * 0.4, 46]],
          wool((x, y) => 0.4 - s * 0.1 + 0.24 * Math.sin((x - o * (y - 32) / 30) * 0.7)));
        line(34 + s * 13, 36, 34 + s * 11 + o * 0.8, 58, s < 0 ? BK[11] : BK[9], 0.8);
        line(34 + s * 6, 38, 34 + s * 7 + o * 0.8, 59, BK[2], 1);
        line(34 + s * 11.5 + o, 61.2, 34 + s * 6.5 + o, 60.3, BK[10], 0.7);
      });
    }
    for (const s of [-1, 1]) {
      keep("sleeve" + s, () => {
        const c = wool(() => 0);
        const t = (lx, ly, x, y, nx, ny, nz) => pk(BK, lit(nx, ny, nz) * 0.7 + (s < 0 ? 0.12 : 0) + nb(x, y) * 0.12, x, y);
        seg(34 + s * 15, 13, 34 + s * 23, 27, 5, t, 4);
        seg(34 + s * 23, 27, 34 + s * 22, 40, 4, t, 3.4);
        line(34 + s * 17, 13, 34 + s * 25, 27, BK[9], 0.7);
        line(34 + s * 20, 27, 34 + s * 23, 29.5, BK[2], 1);
        line(34 + s * 19.5, 30, 34 + s * 22, 31, BK[2], 0.7);
        line(34 + s * 18.8, 39.5, 34 + s * 25, 39.5, BK[8], 0.7);
        rect(34 + s * 22 - 3, 42, 6, 3, linen(0.78));
        line(34 + s * 22 - 3, 43.6, 34 + s * 22 + 2, 43.6, WH[3], 0.6);
        dot(34 + s * 23.5, 37.6, GD[9], 1.5); dot(34 + s * 20.8, 37.6, GD[6], 1.5);
      }, 0, 0);
    }
    keep("torso", () => {
      poly([[25, 6], [43, 6], [51, 11], [48, 24], [46, 37], [22, 37], [20, 24], [17, 11]], wool((x) => x < 25 ? 0.52 : x < 40 ? 0.38 : 0.22));
      line(21, 11, 27, 8, BK[11], 0.8);
      line(23, 17, 25, 36, BK[2], 0.8); line(45, 17, 43, 36, BK[1], 0.8);
      line(38.5, 31, 44, 30, BK[8], 0.7);
    }, 0, 0);
    keep("shirt", () => {
      poly([[28, 5], [40, 5], [37, 28], [34, 34], [31, 28]], (lx, ly, x, y) => pk(WH, (lx > 36 ? 0.3 : 0.82) + (Math.sin(lx * 2.4) > 0.6 ? -0.14 : 0) + nb(x, y) * 0.06, x, y));
      poly([[30, 26], [38, 26], [36, 33], [34, 36], [32, 33]], linen(0.56));
      line(34, 26, 34, 35, WH[1], 0.6);
      for (const y of [19, 23]) { dot(34, y, BK[6], 1.4); dot(33.7, y - 0.3, BK[12], 0.6); }
      dot(34, 29, MT[3], 1.6);
    }, 0, 0);
    for (const s of [-1, 1]) {
      keep("lapel" + s, () => {
        poly([[34 + s * 6, 5], [34 + s * 11, 10], [34 + s * 9, 13], [34 + s * 12, 16], [34 + s * 3, 29], [34 + s * 3.5, 13]], satin(s < 0 ? 0.42 : 0.24));
        line(34 + s * 10.8, 16, 34 + s * 4, 27, BK[11], 0.7);
        line(34 + s * 6.4, 6, 34 + s * 10.4, 10, BK[10], 0.6);
      }, 0, 0);
    }
    keep("tie", () => {
      poly([[25, 8], [33, 11], [33, 13], [25, 16]], linen(0.92));
      poly([[43, 8], [35, 11], [35, 13], [43, 16]], linen(0.62));
      line(26, 11, 31.5, 11.7, WH[3], 0.8); line(26, 13.5, 31.5, 12.7, WH[4], 0.6);
      line(42, 11, 36.5, 11.7, WH[1], 0.8); line(42, 13.5, 36.5, 12.7, WH[2], 0.6);
      rr();
    }, 0, 0);
    function rr() { rect(32, 10, 5, 5, linen(0.78)); line(33, 10.5, 33, 13.8, WH[3], 0.6); line(35.6, 10.5, 35.6, 13.8, WH[3], 0.6); }
    keep("rose", () => {
      ell(21.6, 22.4, 2.4, 1.5, GR); line(20, 23, 23, 21.6, GR[3], 0.6);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26 - 1.57;
        ell(24 + Math.cos(a) * 2.6, 19 + Math.sin(a) * 2.6, 2.3, 2.3, RD);
        line(24 + Math.cos(a - 0.5) * 2.4, 19 + Math.sin(a - 0.5) * 2.4, 24 + Math.cos(a + 0.4) * 3.6, 19 + Math.sin(a + 0.4) * 3.6, RD[2], 0.6);
      }
      ell(24, 19, 1.8, 1.8, RD[1]);
      path([[23, 19], [24, 18], [25, 19.4], [24, 20]], 0.15, RD[7]);
      dot(22.4, 17, RD[12], 1);
    }, 0, 0);
    const bt = [[29, 33], [39, 33], [30, 38], [38, 38]];
    bt.forEach((b, i) => keep("bt" + i, button(b[0], b[1]), 0, 0));
    present();
    if (f % 12 < 6) { const k = (f / 12) | 0; spark(bt[k][0] - 0.6, bt[k][1] - 0.6, f % 12 === 2 || f % 12 === 3 ? 2.8 : 1.8); }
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
return tailcoat_hi;
},
function(){
const jinbei_wear_hi = (() => {
  // 甚平　12fps・48コマ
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

  // 紺の綿織りに白い十字絣（にじみ付き）
  const kasuri = (base, shade, p) => (lx, ly, x, y) => {
    const u = ((lx + ((((ly + 60) / 6) | 0) % 2) * 3 + 60) % 6) - 2.5, v = ((ly + 60) % 6) - 2.5;
    const au = Math.abs(u), av = Math.abs(v), j = nb(x, y) * 0.35;
    if ((au < 0.5 + j && av < 1.4 + j) || (av < 0.5 + j && au < 1.4 + j)) return shade ? (au + av < 0.8 ? "#c4d0f0" : "#8c9cd0") : (au + av < 0.8 ? "#ffffff" : "#cdd8fa");
    return pk(NV, base + 0.12 * Math.sin(lx * 0.35 + ly * 0.12 - p) + ((x % 3 === 0) ? 0.05 : 0) + ((y % 3 === 0) ? -0.05 : 0) + nb(x, y) * 0.09, x, y);
  };
  const tape = (base) => (lx, ly, x, y) => pk(WH, base + ((x + y) % 3 === 0 ? -0.08 : 0) + nb(x, y) * 0.08, x, y);
  const stitch = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2));
    for (let i = 0; i < n; i++) line(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, x0 + (x1 - x0) * (i + 0.5) / n, y0 + (y1 - y0) * (i + 0.5) / n, c, 0.6);
  };
  function scene(f, p) {
    const sw = Math.sin(p) * 2.4, sw2 = Math.sin(p - 1.2) * 2.4;
    part(() => {
      poly([[22, 40], [46, 40], [49 + sw2 * 0.4, 61], [37, 61], [34, 49], [31, 61], [19 + sw2 * 0.4, 61]], kasuri(0.4, 1, p));
      line(34, 44, 34, 49.5, NV[1], 0.8);
      line(26, 46, 24 + sw2 * 0.3, 60, NV[2], 1); line(42, 46, 44 + sw2 * 0.3, 60, NV[2], 1);
      stitch(19.8 + sw2 * 0.4, 58.6, 30.8, 58.6, NV[11]); stitch(37, 58.6, 48.4 + sw2 * 0.4, 58.6, NV[11]);
    });
    part(() => {
      poly([[21, 9], [9 - sw * 0.3, 21 + sw], [8 - sw, 31 + sw], [18, 34 + sw * 0.5], [23, 22]], kasuri(0.6, 0, p));
      line(20, 14, 11 - sw * 0.5, 26 + sw, NV[3], 1);
      line(9 - sw, 30 + sw, 18, 33 + sw * 0.5, WH[9], 0.9);
      stitch(9.4 - sw, 28.4 + sw, 18.2, 31.2 + sw * 0.5, NV[12]);
    });
    part(() => {
      poly([[47, 9], [59 + sw2 * 0.3, 21 - sw2], [60 + sw2, 31 - sw2], [50, 34 - sw2 * 0.5], [45, 22]], kasuri(0.32, 1, p));
      line(48, 14, 57 + sw2 * 0.5, 26 - sw2, NV[1], 1);
      line(59 + sw2, 30 - sw2, 50, 33 - sw2 * 0.5, WH[5], 0.9);
      stitch(58.6 + sw2, 28.4 - sw2, 49.8, 31.2 - sw2 * 0.5, NV[9]);
    });
    part(() => {
      poly([[21, 9], [28, 6], [40, 6], [47, 9], [47, 28], [49 + sw * 0.5, 46], [19 + sw * 0.5, 46], [21, 28]], kasuri(0.5, 0, p));
      line(25, 28, 23 + sw * 0.4, 44, NV[2], 1); line(43, 29, 44 + sw * 0.4, 44, NV[2], 1);
      line(22, 12, 22, 27, NV[2], 0.8); line(46, 12, 46, 27, NV[1], 0.8);
      stitch(20 + sw * 0.5, 43.4, 48 + sw * 0.5, 43.4, NV[12]);
    });
    part(() => {
      poly([[28, 6], [40, 6], [34, 19]], (lx, ly, x, y) => pk(NV, 0.08 + nb(x, y) * 0.1, x, y));
      seg(27, 6, 40, 30, 2.2, tape(0.82));
      seg(40, 30, 41 + sw * 0.4, 45, 2.2, tape(0.78));
      stitch(27.6, 7.4, 39.8, 29.6, WH[2]);
    });
    part(() => {
      seg(41, 6, 34.5, 18, 2.2, tape(0.62));
      line(28.6, 7, 38.4, 25, WH[2], 0.7);
      stitch(41, 7, 35.4, 17.4, WH[1]);
    });
    part(() => {
      ell(38.4, 31, 2.8, 1.8, WH); ell(45.6, 30.2, 2.8, 1.8, WH);
      line(37, 31.4, 40, 30.6, WH[2], 0.7); line(44.4, 30, 47, 30.8, WH[2], 0.7);
      seg(42, 31, 39 + sw, 42, 1.1, tape(0.84));
      seg(42, 31, 46 + sw2, 43, 1.1, tape(0.66));
      line(39 + sw, 41.5, 38 + sw * 1.2, 44, WH[9], 0.8); line(39.4 + sw, 41.5, 40 + sw * 1.2, 44, WH[6], 0.8);
      line(46 + sw2, 42.5, 45.2 + sw2 * 1.2, 45, WH[7], 0.8); line(46.2 + sw2, 42.5, 47.4 + sw2 * 1.2, 45, WH[5], 0.8);
      ell(42, 31, 2, 2, WH);
      line(41, 30, 43, 32, WH[1], 0.6);
    });
    present();
    for (const w of [[3, 45, 0, 0.6, 0], [52, 8, 24, 0.5, 2]]) {
      const o = ((f + w[2]) * 1.2) % 24;
      if (o >= 14) continue;
      let px = 0, py = 0;
      for (let i = 0; i <= 7; i++) {
        const x = w[0] + o * w[3] + i, y = w[1] + Math.sin(i * 0.9 + w[4]) * 1.2;
        if (i) ln(px, py, x, y, i < 4 ? "#7fc8e8" : "#c4ecff", i < 2 || i > 5 ? 0.6 : 1.1);
        px = x; py = y;
      }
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
return jinbei_wear_hi;
},
function(){
const cats_cradle_hi = (() => {
  // あやとり　12fps・48コマ
  const size = 164, S = 76, DX = 3, DY = 0, N = 48;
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

  const skinB = (s) => (lx, ly, x, y, nx, ny, nz) => pk(SK, lit(nx, ny, nz) * 0.6 + (s < 0 ? 0.36 : 0.26) + na(x, y) * 0.06, x, y);
  const knit = (R) => (lx, ly, x, y) => pk(R, (ly < 58 ? 0.82 : 0.55) + (((lx * 2 + 100) | 0) % 3 === 0 ? -0.2 : 0) + (((lx * 2 + ly * 2 + 200) | 0) % 6 === 0 ? 0.14 : 0), x, y);
  function scene(f) {
    const a = [[[18, 16], [50, 16]], [[18, 46], [50, 46]], [[18, 16], [34, 34], [50, 46]], [[50, 16], [34, 34], [18, 46]], [[18, 26], [34, 16], [50, 26]], [[18, 36], [34, 46], [50, 36]]];
    const b = [[[18, 16], [50, 36]], [[18, 46], [50, 26]], [[18, 26], [34, 12], [50, 46]], [[50, 16], [34, 50], [18, 36]], [[18, 46], [34, 12], [50, 46]], [[18, 16], [34, 50], [50, 16]]];
    const ease = t => t * t * (3 - 2 * t);
    const m = f < 18 ? 0 : f < 24 ? ease((f - 17) / 7) : f < 42 ? 1 : 1 - ease((f - 41) / 7);
    const mx = (u, v) => [u[0] + (v[0] - u[0]) * m, u[1] + (v[1] - u[1]) * m];
    const wig = m > 0 && m < 1 ? Math.sin(f * 2.1) : 0;
    const strings = a.map((s, i) => {
      const t = b[i];
      const s3 = s.length === 3 ? s : [s[0], [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], s[1]];
      const t3 = t.length === 3 ? t : [t[0], [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2], t[1]];
      return s3.map((q, j) => mx(q, t3[j]));
    });
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      keep("wrist" + s, () => seg(X(24), 52, X(22), 63, 5.5, skinB(s), 5), 0, 0);
      keep("cuff" + s, () => {
        rect(X(23) - 6, 57, 13, 6, knit(s < 0 ? BL : GR));
        line(X(23) - 6, 57, X(23) + 6, 57, (s < 0 ? BL : GR)[12], 0.8);
      }, 0, 0);
      keep("palm" + s, () => {
        ell(X(24), 41, 7, 13, skinB(s));
        seg(X(21), 50, X(14), 55, 3, skinB(s), 2.4);
        line(X(25), 45, X(20), 51, SK[3], 0.7);
        ell(X(13.8), 55.2, 1.3, 1, SK[11]);
      }, 0, 0);
      [16, 26, 36, 46].forEach((y, i) => {
        const d = (i % 2 ? wig : -wig);
        part(() => {
          seg(X(25), y + 6, X(20.5), y + 2 + d * 0.5, 2.8, skinB(s), 2.6);
          seg(X(20.5), y + 2 + d * 0.5, X(16), y + d, 2.6, skinB(s), 2.3);
          line(X(21.6), y + 0.6 + d * 0.5, X(19.8), y + 4 + d * 0.5, SK[4], 0.6);
          ell(X(16.4), y - 0.7 + d, 1.3, 0.9, s < 0 ? "#ffd8d0" : "#f4bcb4");
          dot(X(16.6), y - 1 + d, "#ffffff", 0.7);
        });
      });
    }
    part(() => {
      for (const s of strings) path(s, 0.7, (lx, ly, x, y) => pk(RD, ((x + y) % 5 < 2 ? 0.95 : (x + y) % 5 < 3 ? 0.55 : 0.72) + nb(x, y) * 0.12, x, y));
    }, "#6e0f1e", 0);
    for (const y of [16, 26, 36, 46]) {
      for (const x of [18, 50]) { ell(x, y, 1.3, 1.3, RD); dot(x - 0.5, y - 0.5, RD[12], 0.8); line(x - 1, y + 0.6, x + 1, y - 0.2, RD[4], 0.5); }
    }
    present();
    if (f >= 23 && f < 29) spark(34, 8, f < 26 ? 2.6 : 1.8);
    if (f >= 47 || f < 5) spark(34, 56, 1.8);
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
return cats_cradle_hi;
},
function(){
const stilts_takeuma_hi = (() => {
  // 竹馬　12fps・48コマ
  const size = 164, S = 72, DX = 1, DY = 4, N = 48;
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

  const BM = ramp("3f6a1c 5f9424 8cc232 b6e04a e4f79a");
  // 竹の肌：縦の繊維と斑点
  const bamboo = (lx, ly, x, y, nx) => {
    const tone = 0.78 - Math.abs(nx + 0.3) * 0.62;
    const fiber = hash((lx * 3 + 300) | 0, 7) - 0.5;
    return pk(BM, tone + fiber * 0.16 + (nb(x, y) > 0.42 ? -0.22 : 0) + na(x, y) * 0.08, x, y);
  };
  const rope = (lx, ly, x, y) => ((x + y * 2) % 5 < 2 ? "#c8ac72" : (x + y * 2) % 5 < 4 ? "#e8d4a0" : "#f8ecc4");
  function scene(f, p) {
    [[21, 1, Math.sin(p)], [47, -1, -Math.sin(p)]].forEach(q => {
      const x = q[0], s = q[1], lift = Math.max(0, q[2]) * 6;
      xf(s * Math.max(0, q[2]) * 0.07, x, 58, 0, -lift);
      part(() => {
        cyl(x - 3, 9, 7, 52, bamboo);
        for (const y of [19, 33, 50]) {
          seg(x - 3.4, y + 0.6, x + 3.4, y + 0.6, 0.8, (lx, ly, px, py) => pk(BM, 0.9 - (lx - x + 3) / 9 + nb(px, py) * 0.1, px, py));
          line(x - 3.4, y + 2, x + 3.4, y + 2, BM[1], 1);
          line(x - 3.2, y - 0.8, x + 3.2, y - 0.8, BM[2], 0.6);
        }
        line(x - 1.6, 11, x - 1.6, 17, BM[12], 0.7); line(x - 1.6, 23, x - 1.6, 30, BM[11], 0.7);
        ell(x, 9, 3.4, 2, BM[11]);
        ell(x, 9, 2.1, 1.2, "#d8c878");
        ell(x, 9.2, 1.3, 0.7, BM[2]);
      });
      part(() => {
        poly([[x + s * 2, 41], [x + s * 10, 41], [x + s * 10, 45], [x + s * 3, 52], [x + s * 2, 52]], (lx, ly, px, py) => pk(RD, 0.34 + nb(px, py) * 0.12, px, py));
        poly([[x + s * 2, 45], [x + s * 8, 45], [x + s * 3, 49]], RD[1]);
        const rx = Math.min(x + s * 3, x + s * 11);
        rect(rx, 39, 9, 4, (lx, ly, px, py) => pk(RD, (ly < 40 ? 0.95 : 0.66) + (Math.sin(ly * 3 + lx * 0.6) > 0.7 ? -0.18 : 0) + nb(px, py) * 0.1, px, py));
        dot(x + s * 9, 40.6, GD[9], 1.3);
      });
      part(() => {
        for (const y of [40, 43, 49]) rect(x - 4, y, 9, 2, rope);
        seg(x - 3, 42, x + 3, 42, 0.3, "#a88a54");
        line(x - 3, 45, x + 3, 48, "#c8ac72", 1.2); line(x + 3, 45, x - 3, 48, "#a88a54", 1.2);
        ell(x + s * 1.5, 41.5, 1.2, 1.2, "#e8d4a0");
      });
      xf();
    });
    present();
    for (const q of [[21, f - 24], [47, f]]) {
      const t = (q[1] + 48) % 48;
      if (t < 9) {
        for (const s of [-1, 1]) {
          puff(q[0] + s * (6 + t), 60 - t * 0.5, t < 5 ? 1.4 : 0.8, "#f0dcb4", "#a88a64");
          fdot(q[0] + s * (4 + t * 1.3), 61 - t * 0.2, "#c8ac72", 1);
        }
      }
    }
    if (f % 24 > 6 && f % 24 < 12) spark(f < 24 ? 45 : 19, 14, 1.8);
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
return stilts_takeuma_hi;
},
function(){
const ohajiki_marbles_hi = (() => {
  // おはじき　12fps・48コマ
  const size = 164, S = 72, DX = 4, DY = -2, N = 48;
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

  // 平たいガラス玉：縁の反射、中の色筋、気泡
  function glass(x, y, rx, ry, R, stripe, ph) {
    part(() => {
      ell(x, y + 2, rx, ry, (lx, ly, px, py, nx) => pk(R, 0.12 - nx * 0.1, px, py));
      ell(x, y, rx, ry, (lx, ly, px, py, nx, ny, nz) => {
        const d = nx * nx + ny * ny;
        if (d > 0.78) return pk(R, nx + ny > 0.3 ? 0.95 : nx + ny < -0.5 ? 0.78 : 0.3, px, py);
        const s = ly - y + Math.sin((lx - x) * 0.55 + ph) * 2.4;
        if (Math.abs(s) < 0.45) return stripe[0];
        if (Math.abs(s) < 1.15) return mix(stripe[0], R[6], 0.4);
        if (Math.abs(s - 2.6) < 0.55) return stripe[1];
        if (Math.abs(s + 2.4 + Math.sin((lx - x) * 0.9) * 0.6) < 0.35) return R[12];
        return pk(R, 0.56 + (nx + ny) * 0.3 + na(px, py) * 0.16, px, py);
      });
      ell(x - rx * 0.45, y - ry * 0.48, 2.2, 1.2, "#ffffff");
      dot(x - rx * 0.66, y - ry * 0.08, "#ffffff", 1);
      line(x + rx * 0.25, y + ry * 0.62, x + rx * 0.62, y + ry * 0.28, R[12], 1.2);
      dot(x + rx * 0.15, y - ry * 0.35, R[11], 1.1);
    }, "#251728", 0.6);
  }
  const skinO = (lx, ly, x, y, nx, ny, nz) => pk(SK, 0.3 + lit(nx, ny, nz) * 0.6 + na(x, y) * 0.08, x, y);
  function scene(f) {
    const ease = t => t * t * (3 - 2 * t);
    let slide = 0, push = 0;
    if (f >= 10 && f < 19) slide = Math.pow((f - 9) / 10, 0.7);
    else if (f >= 19 && f < 32) slide = 1;
    else if (f >= 32) slide = 1 - ease((f - 31) / 17);
    if (f >= 19 && f < 27) push = 1 - Math.pow(1 - (f - 18) / 9, 2);
    else if (f >= 27 && f < 32) push = 1;
    else if (f >= 32) push = 1 - ease((f - 31) / 17);
    glass(20, 16, 9, 7, GD, [RD[6], "#ffffff"], 1);
    glass(52, 49, 9, 7, GR, ["#ffffff", GD[6]], 2.5);
    glass(42 + push * 9, 28 - push * 5, 9.5, 7.5, BL, [GD[9], "#ffffff"], 0.4);
    glass(21 + slide * 11, 45 - slide * 9, 10, 8, RD, ["#ffffff", GD[9]], 3.6 + slide * 6);
    const pull = f < 7 ? f / 7 : f < 10 ? 1 : f < 12 ? -0.6 : f < 18 ? -0.6 * (1 - (f - 12) / 6) : 0;
    const fx = 13 - pull * 3, fy = 53 + pull * 2.5;
    part(() => {
      seg(5, 61, 12, 60, 4.5, skinO, 4.5);
      seg(9, 59, 20, 59, 3.6, skinO, 3);
      line(12, 57.6, 19, 57.8, SK[4], 0.7);
    });
    part(() => {
      ell(10, 58, 6.5, 5.5, skinO);
      seg(10, 56, fx + 1, fy - 1, 3.2, skinO, 2.6);
      line(8, 56, 12, 61, SK[4], 0.7);
      ell(fx + 1.8, fy - 2.4, 1.5, 1.1, "#ffd8d0");
      dot(fx + 2.4, fy - 2.8, "#ffffff", 0.8);
    });
    present();
    if (f >= 19 && f < 25) {
      const r = f - 18;
      spark(40, 31, r < 3 ? 3 : 1.8);
      for (const d of [[-1, -1], [1, 1], [-1, 0.3], [0.3, 1.2]]) ln(39 + d[0] * (5 + r), 33 + d[1] * (5 + r), 39 + d[0] * (6.6 + r), 33 + d[1] * (6.6 + r), GD[6], 1);
    }
    if (f >= 10 && f < 17) for (let k = 0; k < 3; k++) ln(13 + (f - 10) + k, 40 + k * 2 - (f - 10), 17 + (f - 10) + k, 37 + k * 2 - (f - 10), "#9fb0d8", 0.7);
    if (f % 24 < 4) spark(f < 24 ? 16 : 55, f < 24 ? 12 : 46, 1.8);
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
return ohajiki_marbles_hi;
},
function(){
const electric_coffee_mill_hi = (() => {
  // 電動コーヒーミル　12fps・48コマ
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

  // つやのある黒い樹脂（縦の映り込み）
  const gloss = (x0, w) => (lx, ly, x, y) => {
    const u = (lx - x0) / w;
    const v = u < 0.06 ? 0.4 : u < 0.14 ? 0.62 : u < 0.2 ? 0.95 : u < 0.27 ? 0.55 : u < 0.62 ? 0.34 : u < 0.86 ? 0.2 : u < 0.93 ? 0.46 : 0.12;
    return pk(BK, v + nb(x, y) * 0.07, x, y);
  };
  const brushed = (b) => (lx, ly, x, y) => pk(MT, b + (hash(y, 3) - 0.5) * 0.3 + Math.sin(lx * 0.4) * 0.12, x, y);
  const bean = (bx, by, turn) => () => {
    ell(bx, by, 2.4, 1.9, (lx, ly, x, y, nx, ny, nz) => pk(WD, lit(nx, ny, nz) * 0.68 - 0.04 + nb(x, y) * 0.1, x, y));
    path([[bx - 1.4, by + turn * 0.7], [bx - 0.3, by - 0.2], [bx + 0.4, by + 0.2], [bx + 1.4, by - turn * 0.7]], 0.12, WD[0]);
    dot(bx - 0.9, by - 0.9, WD[11], 0.8);
  };
  function scene(f) {
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40, jx = run ? f % 2 : 0;
    xf(0, 0, 0, run && f % 4 >= 2 ? 0.5 : 0, 0);
    part(() => {
      poly([[20, 7], [48, 7], [44, 27], [24, 27]], (lx, ly, x, y) => {
        const u = (lx - 34) / (14 - (ly - 7) * 0.2);
        return pk(CY, u < -0.75 ? 0.86 : u > 0.78 ? 0.28 : 0.56 - u * 0.1 + na(x, y) * 0.1, x, y);
      });
    });
    const top = 12 + t * 9;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const i = r * 6 + c, b = [23 + c * 4.6 + (r % 2) * 2.2, 25 - r * 3.2];
        const hop = run && b[1] < top + 4 ? Math.sin(i * 2.3 + f * 1.3) : 0;
        if (b[1] >= top && Math.abs(b[0] - 34) < 9.5 + (26 - b[1]) * 0.18) part(bean(b[0] + (hop ? jx * 0.6 : 0), b[1] + hop, (i % 3 - 1) || 1), "#3a1c12", 0.5);
      }
    }
    line(22.6, 9, 25.8, 25, "#ffffff", 1.6); line(25, 9, 27, 18, CY[11], 0.8); line(45.4, 9, 42.4, 24, CY[9], 1);
    keep("lid", () => {
      rect(18, 4, 32, 4, gloss(17.5, 32));
      rect(19, 4, 30, 1, BK[11]);
      rect(29, 2, 10, 2, gloss(28.5, 10));
      line(18, 6.8, 49, 6.8, MT[4], 0.7);
    }, 0, 0);
    keep("body", () => {
      cyl(17, 27, 34, 34, gloss(16.5, 34));
      rect(17, 27, 34, 2, brushed(0.6));
      line(17, 26.8, 50, 26.8, MT[12], 0.7);
      line(17, 28.8, 50, 28.8, BK[0], 1);
      for (let y = 46; y < 55; y += 2) { line(18, y, 19.6, y, BK[1], 0.8); line(48.4, y, 50, y, BK[0], 0.8); }
      rect(20, 32, 18, 3, brushed(0.55));
      line(20, 31.8, 37, 31.8, MT[12], 0.6);
      line(25, 33.6, 36, 33.6, MT[2], 0.6);
    }, 0, 0);
    keep("knob", () => {
      ell(44, 34, 3.6, 3.6, MT);
      for (let k = 0; k < 12; k++) dot(44 + Math.cos(k * TAU / 12) * 3.2, 34 + Math.sin(k * TAU / 12) * 3.2, MT[k < 6 ? 2 : 5], 0.8);
      ell(44, 34, 2.1, 2.1, MT);
      line(44, 34, 46, 32, BK[0], 1);
    }, 0, 0);
    ell(22.5, 33.4, 1, 1, run ? "#6cff8a" : GR[3]); dot(22.2, 33.1, "#e8ffe8", 0.7);
    part(() => { rect(21, 39, 26, 19, BK[0]); line(21, 38.6, 46, 38.6, BK[10], 0.7); });
    part(() => { rect(23, 42, 22, 15, (lx, ly, x, y) => mix(mix("#8fb4cc", "#3c5270", (lx - 23) / 16), "#22304a", (B4[(x & 3) | ((y & 3) << 2)] + 0.5) * 0.25)); });
    const h = 2 + t * 9;
    poly([[23, 57], [45, 57], [45, 55 - h * 0.3], [34, 56 - h], [23, 55 - h * 0.3]], (lx, ly, x, y) =>
      pk(WD, (lx > 37 ? 0.34 : 0.56) + nb(x, y) * 0.55 + na(x, y) * 0.12 - (ly - 50) * 0.012, x, y));
    if (run) {
      for (let y = 40; y < 56 - h; y += 0.7) {
        const k = (((y | 0) - f * 2) % 4 + 4) % 4;
        if (k < 3) {
          dot(33.5 + (hash((y * 9) | 0, f) - 0.5) * 2.4, y, WD[k === 0 ? 11 : 8], 1.1);
          if (k === 0) dot(34 + (hash((y * 5) | 0, f + 9) - 0.5) * 5, y, WD[6], 0.8);
        }
      }
    }
    line(24, 43, 24, 53, "#ffffff", 1.4); line(26.2, 43, 26.2, 47, "#d2f0f8", 0.8); line(43.6, 49, 43.6, 55, "#8fb4cc", 0.8);
    keep("spout", () => {
      rect(31, 39, 6, 2, brushed(0.62));
      rect(19, 60, 6, 2, BK[3]); rect(43, 60, 6, 2, BK[3]);
    }, 0, 0);
    xf();
    present();
    if (run && f % 4 < 2) {
      for (const s of [-1, 1]) { ln(34 + s * 20, 36, 34 + s * 22.5, 34, MT[6]); ln(34 + s * 20, 42, 34 + s * 23.5, 42, MT[6]); }
    }
    if (f % 24 < 5) spark(20, 30, 1.8, "#bcc4d6");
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
return electric_coffee_mill_hi;
},
function(){
const handy_fan_hi = (() => {
  // ハンディ扇風機　12fps・48コマ
  const size = 164, S = 72, DX = 0, DY = 1, N = 48;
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

  // くすみ桃色の梨地
  const matte = (lx, ly, x, y, nx, ny, nz) => pk(PK, lit(nx, ny, nz) * 0.82 + 0.06 + nb(x, y) * 0.1, x, y);
  function scene(f) {
    const cx = 27, cy = 25;
    keep("grip", () => {
      seg(27, 44, 27, 58, 4.6, matte, 5.2);
      line(24.6, 47, 24.2, 56, PK[12], 0.8);
      for (let y = 52.5; y < 56; y += 1.4) line(25, y, 29.6, y, PK[3], 0.7);
      line(23, 56.4, 31, 56.4, PK[3], 0.9);
      rect(22, 61, 11, 2, matte);
      line(22, 60.8, 32, 60.8, PK[9], 0.7);
    }, 0, 0);
    keep("button", () => {
      ell(27, 49, 2.2, 3, PK);
      ell(27, 49, 1.4, 2, PK[10]);
      path([[25.9, 48.4], [27, 47.6], [28.1, 48.4]], 0.1, PK[3]);
      line(27, 47.8, 27, 49.8, PK[3], 0.6);
      rect(24, 43, 7, 3, matte);
      line(24, 43.6, 30, 43.6, PK[10], 0.6);
    }, 0, 0);
    keep("rim", () => {
      ell(cx, cy, 20, 20, matte);
      ell(cx, cy, 17.6, 17.6, (lx, ly, x, y) => pk(PK, 0.3 + (lx - cx + ly - cy) / 60, x, y));
      ell(cx, cy, 16.5, 16.5, (lx, ly, x, y) => {
        const r = Math.hypot(lx - cx, ly - cy) / 16.5;
        return mix(ly + lx < cy + cx - 10 ? "#64729a" : "#414b72", "#232a48", Math.max(0, r - 0.55) * 1.5 + nb(x, y) * 0.12);
      });
    }, 0, 0);
    const ang = f * Math.PI / 4;
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      seg(cx, cy, cx + Math.cos(a0 - 0.55) * 11, cy + Math.sin(a0 - 0.55) * 11, 1.5, (lx, ly, x, y, nx, ny, nz, t) => ((x + y) % 2 ? "#7c94c0" : t > 0.5 ? "#5f74a2" : 0), 4);
    }
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      part(() => {
        seg(cx, cy, cx + Math.cos(a0) * 10, cy + Math.sin(a0) * 10, 2, (lx, ly, x, y, nx, ny, nz, t) => pk(CY, 0.2 + t * 0.55 + (nx * 0.3 + ny * 0.3) * -1, x, y), 5);
        path([0, 0.2, 0.34].map((d, i) => [cx + Math.cos(a0 + 0.28 - d * 0.2 + d) * (6 + i * 2.6), cy + Math.sin(a0 + 0.28 - d * 0.2 + d) * (6 + i * 2.6)]), 0.45, "#ffffff");
      }, "#2c3554", 0.6);
    }
    for (let k = 0; k < 16; k++) {
      const a1 = k * TAU / 16 + 0.2;
      line(cx + Math.cos(a1) * 6, cy + Math.sin(a1) * 6, cx + Math.cos(a1 + 0.12) * 17, cy + Math.sin(a1 + 0.12) * 17, k > 7 && k < 13 ? PK[11] : PK[7], 0.6);
    }
    for (const r of [11, 14.5]) {
      for (let k = 0; k < 40; k++) line(cx + Math.cos(k * TAU / 40) * r, cy + Math.sin(k * TAU / 40) * r, cx + Math.cos((k + 1) * TAU / 40) * r, cy + Math.sin((k + 1) * TAU / 40) * r, PK[k > 18 && k < 32 ? 9 : 5], 0.5);
    }
    keep("hub", () => {
      ell(cx, cy, 5.5, 5.5, matte);
      ell(cx, cy, 3.4, 3.4, (lx, ly, x, y, nx, ny, nz) => pk(PK, lit(nx, ny, nz), x, y));
      ell(cx - 1.6, cy - 1.8, 1.2, 1, "#ffffff");
    }, 0, 0);
    present();
    [[13, 0], [23, 9], [32, 3], [42, 13]].forEach((w, i) => {
      const o = (f * 2 + w[1]) % 16, x0 = 45 + o, y0 = w[0] + (i % 2);
      let px = 0, py = 0;
      for (let k = 0; k < 9; k++) {
        const x = x0 + k, y = y0 + Math.sin((k + o) * 0.6) * 1.1;
        if (k && x < 65) {
          ln(px, py + 0.7, x, y + 0.7, "#3b87bc", k < 2 ? 0.6 : 1);
          ln(px, py, x, y, k > 5 ? "#d9f6ff" : "#6fc4ec", k < 2 ? 0.6 : 1.2);
        }
        px = x; py = y;
      }
    });
    if (f % 16 < 5) spark(14, 12, 1.8, "#ffd6dc");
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
return handy_fan_hi;
},
function(){
const rice_polisher_hi = (() => {
  // 家庭用精米機　12fps・48コマ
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

  // 白い樹脂
  const enamel = (x0, w) => (lx, ly, x, y) => {
    const u = (lx - x0) / w;
    return pk(WH, (u < 0.08 ? 0.68 : u < 0.2 ? 0.98 : u < 0.66 ? 0.78 : u < 0.86 ? 0.56 : u < 0.95 ? 0.7 : 0.34) + nb(x, y) * 0.05 - (ly > 56 ? 0.1 : 0), x, y);
  };
  const RB = ramp("8a5a24 b9843a dcac54 f4d084");
  // 米粒の模様
  const grains = (R, b, shift) => (lx, ly, x, y) => {
    const row = ((y + shift) / 4) | 0, c = (x + row * 3) % 6, r = (y + shift) % 4;
    const v = r === 0 || c === 0 ? -0.34 : r === 1 && c < 4 ? 0.3 : r === 3 ? -0.08 : 0.08;
    return pk(R, b + v + hash(((x + row * 3) / 6) | 0, row) * 0.16, x, y);
  };
  function scene(f) {
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40;
    part(() => {
      poly([[19, 8], [49, 8], [45, 23], [23, 23]], (lx, ly, x, y) => {
        const u = (lx - 34) / (15 - (ly - 8) * 0.27);
        return pk(CY, u < -0.76 ? 0.88 : u > 0.78 ? 0.3 : 0.6 - u * 0.1 + na(x, y) * 0.08, x, y);
      });
    });
    const top = 11 + t * 8;
    poly([[21.5, top + 1], [28, top - 1], [34, top + t * 4], [40, top - 1], [46.5, top + 1], [44, 23], [24, 23]], grains(RB, 0.62, run ? (f >> 1) % 4 : 0));
    line(22.4, 9.5, 25.6, 21, "#ffffff", 1.5); line(24.6, 9.5, 26.4, 16, CY[11], 0.8); line(45.4, 10, 43.4, 21, CY[9], 0.9);
    keep("lid", () => {
      rect(17, 5, 34, 3, enamel(16.5, 34));
      rect(28, 2, 12, 3, enamel(27.5, 12));
      line(29, 2, 38, 2, WH[12], 0.6); line(17, 7.3, 50, 7.3, WH[1], 0.6);
    }, 0, 0);
    keep("body", () => {
      cyl(13, 23, 42, 38, enamel(12.5, 42));
      rect(13, 23, 42, 2, WH[11]);
      line(13, 25, 54, 25, WH[3], 0.7);
      rect(13, 37, 42, 1, WH[1]);
      line(13, 38.2, 54, 38.2, WH[12], 0.6);
      rect(18, 27, 22, 7, MT[2]);
      rect(19, 28, 20, 5, (lx, ly, x, y) => mix("#2c4462", "#152238", (ly - 28) / 5 + nb(x, y) * 0.2));
      line(19.5, 28.2, 26, 28.2, "#5a7a9a", 0.6);
      for (let y = 46; y < 56; y += 2.4) { line(14.5, y, 16, y, WH[2], 0.7); line(52, y, 53.5, y, WH[1], 0.7); }
    }, 0, 0);
    for (let i = 0; i < 5; i++) {
      const on = run && ((f >> 2) % 5) >= i;
      rect(21 + i * 3.5, 30, 2, 2, on ? "#7cf0ff" : "#3c5872");
      if (on) dot(21 + i * 3.5, 30, "#e8ffff", 1);
    }
    const lamp = run && f % 8 < 6;
    part(() => {
      ell(47, 30, 3.6, 3.6, MT);
      ell(47, 30, 2.6, 2.6, lamp ? ramp("1f9a4a 38d060 6cff8a d8ffd8") : GR);
      dot(46, 29, lamp ? "#ffffff" : GR[11], 1.3);
    });
    part(() => { rect(17, 40, 34, 18, (lx, ly, x, y) => pk(MT, 0.4 - (lx - 17) / 140 + nb(x, y) * 0.06, x, y)); });
    part(() => { rect(19, 42, 30, 15, (lx, ly, x, y) => mix(mix("#8aacc8", "#44607e", (lx - 19) / 24), "#2c4260", (ly - 50) / 12 + nb(x, y) * 0.1)); });
    const h = 2 + t * 10;
    poly([[19, 57], [49, 57], [49, 55 - h * 0.25], [34, 56 - h], [19, 55 - h * 0.25]], grains(WH, 0.72, 0));
    if (run) {
      for (let y = 40; y < 56 - h; y += 1.4) {
        if ((((y | 0) - f * 2) % 3 + 3) % 3 < 2) {
          const x = 33.5 + (hash((y * 7) | 0, f) - 0.5) * 2.6;
          line(x, y, x + 0.3, y + 0.7, "#ffffff", 1);
          dot(x + 1.4, y + 0.9, WH[5], 0.8);
        }
      }
    }
    line(20.2, 43, 20.2, 53, "#d2f0f8", 1.3); line(22.4, 43, 22.4, 47, "#a6c8e0", 0.7);
    keep("handle", () => {
      rect(28, 38, 12, 3, enamel(27.5, 12));
      line(29, 38, 38, 38, WH[12], 0.7); line(29, 40.2, 38, 40.2, WH[1], 0.6);
      rect(16, 60, 7, 2, MT[3]); rect(45, 60, 7, 2, MT[3]);
    }, 0, 0);
    present();
    if (lamp) { ln(50.6, 26.6, 52.2, 25, "#6cff8a"); ln(43.6, 26.6, 42.6, 25.6, "#6cff8a"); ln(51.6, 30, 53.2, 30, "#6cff8a"); }
    if (f % 24 < 5) spark(16, 26, 1.8, "#a5d2ff");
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
return rice_polisher_hi;
},
function(){
const yuzu_tea_hi = (() => {
  // ゆず茶　12fps・48コマ
  const size = 164, S = 70, DX = -1, DY = -3, N = 48;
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

  const YT = ramp("a85a06 d8860c f4ac18 ffca36 ffe680");
  const wood = (b) => (lx, ly, x, y, nx, ny, nz) => pk(WD, b + lit(nx, ny, nz) * 0.45 + Math.sin(lx * 1.1 + ly * 2.3 + na(x, y) * 7) * 0.09, x, y);
  function scene(f, p) {
    keep("handle", () => {
      ell(45, 39, 10, 11, (lx, ly, x, y, nx, ny) => {
        const hx = (lx - 45) / 6, hy = (ly - 39) / 7;
        if (hx * hx + hy * hy < 1) return 0;
        return pk(CY, 0.55 - (nx + ny) * 0.3 + (nx * nx + ny * ny > 0.78 && ny < 0 ? 0.35 : 0), x, y);
      });
      path([[46, 29.6], [50, 31], [53.4, 35]], 0.25, "#ffffff");
    }, 0, 0);
    keep("cup", () => {
      ell(27, 40, 21, 20, (lx, ly, x, y) => {
        if (ly < 27) return 0;
        const u = (lx - 27) / 21;
        return pk(CY, u < -0.82 ? 0.86 : u > 0.8 ? 0.28 : 0.56 - u * 0.1, x, y);
      });
      rect(10, 26, 35, 6, CY[6]);
    }, 0, 0);
    keep("tea", () => {
      const tea = (lx, ly, x, y) => {
        const c = Math.sin(lx * 0.55 + Math.sin(ly * 0.5) * 2) + Math.sin(ly * 0.7 - lx * 0.2);
        return pk(YT, 0.62 - (lx - 27) / 46 - (ly - 44) / 58 + (ly > 47 && c > 1.25 ? 0.22 : 0) + na(x, y) * 0.1, x, y);
      };
      ell(27, 40, 18, 17.5, (lx, ly, x, y) => (ly < 30 ? 0 : tea(lx, ly, x, y)));
      rect(11, 30, 33, 7, tea);
      path([[15, 50], [20, 55], [27, 57]], 0.3, YT[11]);
      path([[39, 52], [43, 46]], 0.3, YT[10]);
    }, 0, 0, false);
    part(() => {
      ell(27.5, 29, 17, 4.5, (lx, ly, x, y) => pk(YT, 0.76 + na(x, y) * 0.12, x, y));
      ell(25, 28.5, 10, 2.2, YT[12]);
      line(17, 28.2, 23, 27.2, "#fff6c0", 0.9);
    }, CY[0], 0.4);
    for (let i = 0; i < 6; i++) {
      const a = p + i * TAU / 6, inside = i % 2;
      const x = 27.5 + Math.cos(a) * (inside ? 9 : 11);
      const y = inside ? 41 + Math.sin(a) * 6 + i : 29 + Math.sin(a) * 2.6;
      const d = a * 2 + i, cx = Math.cos(d) * 2.8, cy = Math.sin(d) * 1.5;
      part(() => {
        path([[x - cx, y - cy], [x + cy * 0.45, y - cx * 0.3], [x + cx, y + cy]], 1.05, (lx, ly, px, py) => (nb(px, py) > 0.33 ? "#f0c010" : "#ffe23a"));
        path([[x - cx, y - cy + 0.7], [x + cy * 0.45, y - cx * 0.3 + 0.8], [x + cx, y + cy + 0.7]], 0.2, "#fff7c4");
        dot(x, y - 0.9, "#fffbe0", 0.9);
      }, "#b9690a", 0.4);
    }
    line(12, 33, 12, 46, "#ffffff", 1.6); line(14, 34, 14, 41, "#fff6d0", 0.8);
    path([[13.4, 48], [15, 51.4], [17.6, 54]], 0.3, "#ffffff");
    line(40.4, 35, 40.4, 42, CY[11], 1);
    keep("lip", () => {
      ell(27.5, 27, 19, 5, (lx, ly, x, y) => {
        const hx = (lx - 27.5) / 17, hy = (ly - 27) / 3.6;
        return hx * hx + hy * hy < 1 ? 0 : pk(CY, ly < 27 ? 0.76 : 0.96, x, y);
      });
      path([[11, 25.6], [16, 23], [23, 22.3]], 0.25, "#ffffff");
    }, 0, 0);
    keep("spoon", () => {
      seg(55, 57, 63, 38, 1.6, wood(0.3), 1.8);
      line(55.4, 55, 62.4, 39, WD[11], 0.7);
      ell(53, 58, 5.5, 4, wood(0.25));
      ell(53, 57.2, 3.4, 2.1, WD[2]);
      ell(53, 57.6, 2.3, 1.3, GD[6]);
      dot(52, 57, GD[12], 1);
    }, 0, 0);
    present();
    for (let k = 0; k < 3; k++) {
      const rise = ((f + k * 16) % 48) / 48;
      const top = 19 - rise * 9, len = Math.round(9 * Math.sin(rise * Math.PI)) + 1;
      let px = 0, py = 0, has = false;
      for (let j = 0; j < len; j++) {
        const y = top + 5 - j, x = 17 + k * 10 + Math.sin(j * 0.75 - p * 3 + k * 2) * 1.8;
        if (y > 23) continue;
        if (has) {
          ln(px + 0.8, py, x + 0.8, y, "#8f9cc2", 1.6);
          ln(px, py, x, y, j > len - 3 ? "#c3cce6" : "#ffffff", 1.4);
        }
        px = x; py = y; has = true;
      }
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
return yuzu_tea_hi;
}
]);
