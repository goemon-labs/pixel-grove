window.pixelBatch("5851-mono",[
function(){
const tombo_beads_mono = (() => {
  // 模様入りのとんぼ玉 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const beads = [
      { x: 34, y: 20, tone: [0, 0.42], kind: 'flower', off: 0 },
      { x: 20, y: 45, tone: [0.55, 1], kind: 'dots', off: 1.3 },
      { x: 48, y: 45, tone: [0.12, 0.66], kind: 'flower', off: 2.6 }
    ];
    beads.forEach((b, n) => {
      const x = b.x + 1.4 * Math.sin(ph + n * 2.1), y = b.y;
      part(() => {
        ell(x, y, 14, 14, b.tone);
        const list = b.kind === 'dots'
          ? [[0, -0.5], [1.05, 0.35], [2.1, -0.15], [3.15, 0.55], [4.2, -0.45], [5.25, 0.2], [0.55, 0.75], [3.7, 0.05]]
          : [[0, -0.1], [2.1, 0.4], [4.2, -0.35]];
        for (const [lon, lat] of list) {
          const a = lon + ph + b.off, c = Math.cos(a);
          if (c < 0.12) continue;
          const px = x + Math.sin(a) * Math.cos(lat) * 12.4, py = y + Math.sin(lat) * 12.4;
          if (b.kind === 'dots') {
            ell(px, py, 0.8 + 2.2 * c, 2.6, B);
            if (c > 0.6) ell(px, py, 1, 1, W);
          } else {
            for (let k = 0; k < 5; k++) {
              const t = k * TAU / 5 - TAU / 4;
              const qx = px + Math.cos(t) * 3.4 * c, qy = py + Math.sin(t) * 3.4;
              ell(qx, qy, 0.5 + 1.7 * c, 2.2, B);
              ell(qx, qy, 0.1 + 1.4 * c, 1.6, W);
            }
            ell(px, py, 0.6 + 1.3 * c, 1.8, B);
            if (c > 0.5) dot(px, py, W);
          }
        }
        // ガラスの艶
        ell(x - 6, y - 7, 2.8, 2.1, W);
        dot(x - 8.5, y - 3.5, W);
        for (let k = 0; k < 24; k++) {
          const t = 0.3 + k * 0.05;
          dot(x + Math.cos(t) * 11.8 - 0.5, y + Math.sin(t) * 11.8 - 0.5, W);
        }
      });
    });
    const tw = f % 16;
    if (tw < 6) sparkle(56, 14, tw < 3 ? tw + 1 : 6 - tw);
    if ((f + 8) % 16 < 4) sparkle(8, 23, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tombo_beads_mono;
},
function(){
const fishing_boat_flags_mono = (() => {
  // 大漁旗の漁船 1bit 12fps 48コマ
  const GRID = 70, ZOOM = 0.97, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = 1.4 * Math.sin(ph * 2);
    xf(0, 0, 0, 0, by);
    part(() => { rect(44, 5, 2, 39, 0.35); rect(24, 9, 2, 32, 0.35); });
    line(45, 7, 58, 37, B); line(24, 10, 9, 40, B);
    const flag = (x1, y0, w, h, style, seed) => {
      const wave = i => Math.sin(i * 0.55 - ph * 4 + seed) * Math.min(1.8, Math.max(0, i) * 0.2);
      part(() => {
        shape(x1 - w + 0.5, y0 - 2.5, x1 + 0.5, y0 + h + 2, (lx, ly) => {
          const i = x1 - lx, j = ly - y0 - wave(i);
          if (i < -0.5 || i > w - 0.5 || j < -0.5 || j > h - 0.5) return null;
          const fold = Math.cos(i * 0.55 - ph * 4 + seed) > 0.35 ? 0.2 : 0;
          const mx = i - w / 2, my = j - (h - 1) / 2;
          if (j < 0.6) return B;
          if (style === 'sun') {
            const r = Math.hypot(mx, my);
            if (r < 2) return B;
            if (r < 3.6) return W;
            const a = Math.atan2(my, mx);
            return ((a / TAU * 12 + 12) | 0) % 2 ? W - fold * 6 : 0.22;
          }
          if (style === 'wave') {
            const d = my - 2 * Math.sin(i * 0.8);
            if (Math.abs(d) < 1.3) return B;
            return 0.94 - fold * 1.4;
          }
          if (style === 'band') return Math.abs(my) < 1.6 ? W : 0.36 - fold;
          return ((i / 3 | 0) + (j / 3 | 0)) % 2 ? W : 0.12;
        });
      });
    };
    flag(43, 8, 16, 11, 'sun', 0);
    flag(23, 12, 16, 10, 'wave', 2);
    flag(43, 22, 13, 9, 'band', 4);
    flag(23, 25, 13, 8, 'check', 1);
    part(() => { poly([[45, 4], [57, 6 + Math.sin(ph * 4)], [45, 11]], W); });
    part(() => {
      rrect(11, 35, 17, 12, 2, W);
      rect(11, 35, 17, 3, 0.25);
      for (const x of [14, 21]) { rect(x, 40, 5, 4, B); rect(x, 40, 2, 2, W); }
    });
    part(() => {
      poly([[6, 43], [30, 46], [46, 44], [62, 37], [57, 50], [52, 56], [14, 56], [9, 50]], (x, y) =>
        y >= 52.5 ? 0.18 : y >= 50 ? B : y >= 48.6 ? 0.8 : W);
      line(7, 44, 30, 47, B); line(30, 47, 46, 45, B); line(46, 45, 61, 38, B);
      for (const x of [18, 27, 36]) { ell(x, 49, 1.6, 1.6, B); dot(x - 0.5, 48.3, W); }
    });
    xf();
    part(() => {
      shape(3.5, 50, 64, 62.5, (x, y) => {
        const t = 54 + 1.8 * Math.sin(x * 0.4 + ph * 4);
        const edge = x < 7 || x > 60 ? 60.5 : 62.5;
        if (y < t || y > edge) return null;
        if (y < t + 1.3) return W;
        if (y < t + 2.2) return B;
        const u = ((x + f) % 12 + 12) % 12;
        if (y > 58.5 && y < 59.7 && u < 4) return W;
        return 0.55 - (y - t) * 0.05;
      });
    });
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const x = 54 + t * (3 + (k % 4) * 2), y = 53 - Math.sin(t * Math.PI) * (6 + (k % 3) * 4);
      part(() => ell(Math.min(61, x), y, t < 0.5 ? 1.5 : 0.9, t < 0.5 ? 1.5 : 0.9, W), B, 2);
    }
  }

  // 48コマで一巡するので、描いたコマは使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    if (cache[f]) {
      px32.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(f);
    flush();
    cache[f] = px32.slice();
    return canvas;
  };
})();
return fishing_boat_flags_mono;
},
function(){
const newsstand_kiosk_mono = (() => {
  // 街角の新聞スタンド 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = f < 30 ? 1 : f < 36 ? 1 - (f - 30) / 6 : f < 42 ? 0 : (f - 42) / 6;
    const lit = open > 0.8;
    part(() => { cyl(11, 55, 46, 7, 0.05, 0.75, 2); });
    part(() => {
      rect(13, 22, 42, 34, 0.4);
      rect(13, 22, 3, 34, 0.75); rect(52, 22, 3, 34, 0.12);
      rect(17, 25, 34, 22, lit ? 0.97 : 0.1);
      rect(17, 25, 34, 2, B);
    });
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 6; k++) {
        const x = 18 + k * 5.4 + (row ? 0.8 : 0), y = 30 + row * 9;
        const s = (k + row * 3) % 4;
        part(() => {
          rect(x, y, 4, 7, s === 0 ? 0.15 : s === 1 ? W : s === 2 ? 0.55 : 0.78);
          rect(x + 0.8, y + 1, 2.4, 2, s === 1 ? B : W);
          rect(x, y + 4.6, 4, 1, s === 1 ? 0.4 : B);
        });
      }
      rect(17, 37 + row * 9, 34, 2, B);
    }
    part(() => {
      rect(13, 47, 42, 3, W); rect(13, 49, 42, 1, 0.5);
      rect(16, 50, 36, 6, 0.2);
    });
    for (const [x, y, w] of [[15, 52, 13], [17, 49, 10], [41, 52, 12], [31, 54, 8]]) {
      part(() => {
        rect(x, y, w, 5, W);
        line(x, y + 1.7, x + w - 1, y + 1.7, B, 1.5);
        line(x, y + 3.4, x + w - 1, y + 3.4, B, 1.5);
        rect(x + (w >> 1) - 1, y, 2, 5, 0.3);
      });
    }
    const h = 22 - 17 * open, spread = 5 * open;
    part(() => {
      poly([[15, 23], [52, 23], [52 + spread, 23 + h], [15 - spread, 23 + h]], (x, y) =>
        Math.floor((x - 15 + spread * (x - 34) / -40) / 5) % 2 === 0 ? 0.28 : W);
      for (let x = 16 - spread, k = 0; x < 52 + spread; x += 5, k++) ell(x + 2, 23 + h, 2.2, 1.7, k % 2 ? W : 0.28);
    });
    if (lit) {
      part(() => { rect(33, 28, 2, 3, B); ell(34, 32, 2.6, 2.6, W); });
      const r = f % 8 < 4 ? 0 : 1.2;
      for (const [dx, dy] of [[-5, 0], [5, 0], [-4, 3], [4, 3]]) {
        line(34 + dx + Math.sign(dx) * r * 0.5, 32 + dy + Math.sign(dy) * r * 0.5, 34 + dx * 1.35 + Math.sign(dx) * r, 32 + dy * 1.35 + Math.sign(dy) * r, B, 2);
      }
    }
    part(() => {
      poly([[7, 22], [14, 14], [25, 10], [43, 10], [54, 14], [61, 22], [52, 25], [16, 25]], (x, y) => {
        const u = (x - 34) / (8 + (y - 10) * 1.5);
        const t = u < -0.62 ? 0.8 : u < -0.2 ? 0.56 : u < 0.25 ? 0.34 : u < 0.65 ? 0.2 : 0.08;
        return (y + 100) % 3 < 0.6 ? t * 0.4 : t;
      });
      for (const [a, b] of [[14, 27], [25, 31], [37, 43], [48, 54]]) line(b, 11, a, 24, B, 2);
      rect(8, 22, 53, 2, W);
      rect(14, 24, 41, 1, B);
    });
    part(() => { ell(34, 9, 7, 2.6, [0.1, 0.8]); rect(33, 5, 3, 3, W); ell(34, 5, 2.4, 2.2, [0.3, 1]); });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return newsstand_kiosk_mono;
},
function(){
const scan_document_mono = (() => {
  // 書類のスキャン取り込み 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const sy = 34 + 20 * Math.sin(ph);
    const widths = [26, 22, 26, 18, 26, 24, 14];
    // 下側の未処理ページ(少しずれてぎざぎざ・くすみ)
    part(() => {
      shape(17.5, sy, 55, 57, (x, y) => {
        const off = 1.6 + ((Math.floor(y / 4)) % 2) * 1.4;
        const u = x - off;
        if (u < 16.5 || u > 50.5 || y < 10.5 || y > 56.5) return null;
        if (y >= 27 && y < 54 && (y - 27) % 4 < 1.6 && u > 21 && u < 21 + widths[Math.floor((y - 27) / 4)] - 2) return 0.18;
        if (y >= 15 && y < 23 && u > 20.5 && u < 32.5) return 0.3;
        return noise(u * 2, y * 2) > 0.93 ? 0.3 : 0.68;
      });
    });
    // 整った処理済みページ
    if (sy > 11) {
      part(() => {
        shape(16.5, 10.5, 50.5, Math.min(56.5, sy), (x, y) => {
          if (y > Math.min(56.5, sy)) return null;
          return x > 48.5 ? 0.75 : W;
        });
        if (sy > 16) {
          const clip = (y0, y1) => Math.min(y1, sy) - y0;
          rect(21, 15, 12, clip(15, 23), 0.55);
          poly([[21, 22.5], [25, 17], [28, 20], [30, 19], [33, 22.5]].map(p => [p[0], Math.min(p[1], sy)]), B);
          if (sy > 19) ell(30, 17, 1.2, 1.2, W);
        }
        for (const [y, w] of [[16, 11], [20, 8]]) if (sy > y + 2) rect(36, y, w, 2, B);
        widths.forEach((w, k) => { const y = 27 + k * 4; if (sy > y + 1.6) rect(21, y, w, k ? 1.6 : 2.4, B); });
      });
    }
    // 走査の光
    part(() => {
      rect(11, sy - 1.5, 46, 3.6, W);
      rect(12, sy, 44, 0.9, B);
    });
    for (let x = 14; x < 55; x += 4) {
      const y = sy + 3.4 + ((x + f) % 3);
      if (y < 56) glint(x, y, 2);
    }
    sparkle(11, sy, 2);
    sparkle(56, sy, 2);
    const pulse = f % 12 < 6 ? 0.08 : 0.5;
    for (const [x, y, dx, dy] of [[7, 6, 1, 1], [60, 6, -1, 1], [7, 61, 1, -1], [60, 61, -1, -1]]) {
      part(() => {
        rect(dx > 0 ? x : x - 11, dy > 0 ? y : y - 2, 12, 3, pulse);
        rect(dx > 0 ? x : x - 2, dy > 0 ? y : y - 11, 3, 12, pulse);
        rect(dx > 0 ? x + 1 : x - 10, dy > 0 ? y + 0.6 : y - 1, 10, 0.8, W);
      });
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return scan_document_mono;
},
function(){
const tortilla_press_mono = (() => {
  // トルティーヤ押し器 1bit 12fps 48コマ
  const GRID = 74, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    let a, dough;
    if (f < 10) { a = 0.7; dough = 'ball'; }
    else if (f < 18) { a = 0.7 * (1 - (f - 9) / 9); dough = 'ball'; }
    else if (f < 27) { a = 0; dough = 'none'; }
    else if (f < 34) { a = 0.7 * (f - 26) / 8; dough = 'flat'; }
    else if (f < 45) { a = 0.7; dough = 'flat'; }
    else { a = 0.7; dough = 'ball'; }
    const push = f >= 18 && f < 26 && f % 4 < 2 ? 1 : 0;
    part(() => { ell(16, 58, 4, 3, [0.05, 0.6]); ell(46, 59, 4, 3, [0.05, 0.6]); });
    part(() => {
      ell(31, 52, 23, 8, 0.14);
      cyl(8, 48, 47, 5, 0.05, 0.6);
      ell(31, 47, 23, 8, 0.72);
      ell(31, 47, 20, 6, [0.2, 0.62]);
      ell(31, 47, 17, 5, 0.3);
    });
    if (dough === 'ball') part(() => {
      ell(31, 43, 7.5, 6.5, [0.6, 1]);
      dot(28, 45, 0.35); dot(34, 46, 0.35); dot(32, 41, 0.6);
    });
    if (dough === 'flat') part(() => {
      ell(31, 47, 17, 5.4, 0.93);
      ell(27, 45.5, 9, 2.4, W);
      for (const [x, y] of [[21, 47], [28, 49], [36, 45], [41, 48], [33, 50], [25, 44]]) { ell(x + 1, y, 1.7, 0.8, 0.22); }
    });
    part(() => { rrect(3, 41, 8, 10, 2, [0.2, 0.75]); rect(4, 42, 2, 7, W); ell(7, 45, 1.6, 1.6, B); });
    xf(-a, 9, 44, 0, push);
    part(() => {
      ell(31, 43, 22, 6.5, 0.12);
      cyl(9, 39, 45, 5, 0.04, 0.55);
      ell(31, 39, 22, 6.5, [0.12, 0.85]);
      ell(31, 38.5, 13, 3.4, 0.7);
      ell(31, 38.8, 11, 2.6, 0.35);
      ell(31, 38, 4, 1.8, W);
    });
    part(() => {
      seg(46, 36, 57, 36, 2.6, 2.6, 0.55);
      line(47, 35, 57, 35, W);
      seg(53, 36, 59, 36, 3.4, 3.4, (x, y) => ((x + y * 0.3) % 2.4 < 0.7 ? 0.2 : 0.75));
      line(53, 34, 59, 34, W);
    });
    xf();
    if (f >= 18 && f < 23) {
      sparkle(59, 57, 2);
      sparkle(5, 57, 2);
      sparkle(34, 29, f - 17 > 3 ? 1 : 3);
    }
    if (f >= 34 && f < 46) {
      for (let k = 0; k < 3; k++) {
        const y = 40 - ((f + k * 4) % 12);
        const x = 22 + k * 10 + Math.sin((f + k * 3) * 0.8);
        part(() => { seg(x, y, x + 1, y + 1.4, 1, 1, W); seg(x + 1, y + 1.4, x, y + 3, 1, 1, W); });
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tortilla_press_mono;
},
function(){
const antibody_mono = (() => {
  // Y字の抗体 1bit 12fps 48コマ
  const GRID = 72, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = 1.8 * Math.sin(ph);
    const bx = 1.2 * Math.sin(ph * 2);
    xf(0, 0, 0, bx, by);
    const bead = (x0, y0, x1, y1, r, tone) => {
      seg(x0, y0, x1, y1, r + 0.4, r + 0.4, tone[0]);
      for (let k = 0; k <= 4; k++) ell(x0 + (x1 - x0) * k / 4, y0 + (y1 - y0) * k / 4, r, r, tone);
    };
    part(() => { bead(30, 56, 30, 41, 4.4, [0.02, 0.6]); bead(30, 41, 17, 25, 4.4, [0.02, 0.6]); });
    part(() => { bead(38, 56, 38, 41, 4.4, [0.02, 0.6]); bead(38, 41, 51, 25, 4.4, [0.02, 0.6]); });
    part(() => bead(10, 29, 21, 42, 3.4, [0.55, 1]));
    part(() => bead(58, 29, 47, 42, 3.4, [0.55, 1]));
    rect(30, 44, 9, 1.6, W); rect(30, 49, 9, 1.6, W);
    xf();
    for (const [dir, lag] of [[-1, 0], [1, 24]]) {
      const t = (f + lag) % 48;
      const tipx = 34 + dir * 19 + bx, tipy = 19 + by;
      let x = tipx, y = tipy - 5, r = 6, show = true;
      if (t >= 24 && t < 30) r = 6 - (t - 23) * 0.8;
      else if (t >= 30 && t < 34) show = false;
      else if (t >= 34) {
        const k = (48 - t) / 14;
        x = tipx + dir * 3 * k; y = tipy - 5 + 16 * k; r = 5;
      }
      if (show) {
        part(() => {
          for (let k = 0; k < 7; k++) {
            const a = k * TAU / 7 + ph * 2 * dir;
            const ex = x + Math.cos(a) * (r + 1.8), ey = y + Math.sin(a) * (r + 1.8);
            seg(x, y, ex, ey, 1.2, 0.9, 0.12);
            ell(ex, ey, 1, 1, 0.12);
          }
          ell(x, y, r, r, [0.15, 0.9]);
          if (r > 4) {
            ell(x - 2.2, y, 1.1, 1.3, B); ell(x + 2.2, y, 1.1, 1.3, B);
            rect(x - 1, y + 2.4, 3, 1, B);
          }
        });
      }
      part(() => {
        seg(tipx - 7, tipy + 5, tipx - 6.5, tipy - 2, 2.4, 1.4, W);
        seg(tipx + 7, tipy + 5, tipx + 6.5, tipy - 2, 2.4, 1.4, W);
      });
      if (t < 8) {
        const s = 4 + t;
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + 0.3;
          const px = clamp(x + Math.cos(a) * s * 1.2, 3, 64), py = Math.max(3, y + Math.sin(a) * s);
          if (t < 5) sparkle(px, py, 1); else glint(px, py, 2);
        }
      }
      if (t >= 30 && t < 34) sparkle(tipx, tipy - 5, t - 28);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return antibody_mono;
},
function(){
const space_suit_mono = (() => {
  // 白い船外活動服 1bit 12fps 48コマ
  const GRID = 72, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const a = 0.3 * Math.sin(ph);
    const by = 1.5 * Math.sin(ph * 2);
    const ca = Math.cos(a), sa = Math.sin(a);
    const R = (x, y) => [34 + (x - 34) * ca - (y - 34) * sa, 34 + by + (x - 34) * sa + (y - 34) * ca];
    // 丸い部品と背負い装置は位置だけ回し、回転なしの速い塗りを使う
    const rell = (x, y, rx, ry, t) => { const [X, Y] = R(x, y); xf(); ell(X, Y, rx, ry, t); xf(a, 34, 34, 0, by); };
    xf(a, 34, 34, 0, by);
    part(() => {
      xf();
      poly([[17, 25], [18.2, 22.2], [21, 21], [47, 21], [49.8, 22.2], [51, 25], [51, 43], [49.8, 45.8], [47, 47], [21, 47], [18.2, 45.8], [17, 43]].map(q => R(q[0], q[1])), 0.34);
      xf(a, 34, 34, 0, by);
      rect(19, 23, 4, 20, 0.75); rect(46, 23, 3, 22, 0.14);
    });
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 6, 44, 34 + s * 9, 54, 5.2, 4.6, s < 0 ? [0.75, 1] : [0.45, 0.96]);
        rect(34 + s * 8 - 4, 49, 9, 2, 0.3);
      });
      part(() => { rell(34 + s * 10, 56, 5.5, 4, [0.1, 0.75]); rect(34 + s * 10 - 5, 58, 11, 2, B); });
    }
    part(() => {
      rrect(23, 28, 22, 21, 6, [0.55, 1]);
      rect(40, 32, 4, 15, 0.68);
      rect(24, 44, 20, 3, 0.25); rect(32, 44, 4, 3, W);
    });
    for (const s of [-1, 1]) {
      const wave = s > 0 ? 3 * Math.sin(ph * 2) : -2 * Math.sin(ph * 2);
      part(() => {
        seg(34 + s * 11, 33, 34 + s * 18, 39, 5, 4.4, s < 0 ? [0.72, 1] : [0.48, 0.96]);
        seg(34 + s * 18, 39, 34 + s * 21, 33 + wave, 4.4, 3.8, s < 0 ? [0.72, 1] : [0.48, 0.96]);
        line(34 + s * 13, 38, 34 + s * 16, 33, B, 3);
        line(34 + s * 17.5, 42, 34 + s * 20, 37, 0.4, 2);
      });
      part(() => { rell(34 + s * 21.5, 30 + wave, 4.2, 4.4, [0.35, 1]); rect(34 + s * 21 - 3, 33 + wave, 7, 2, 0.15); });
    }
    const blink = (f >> 3) % 3;
    part(() => {
      rrect(27, 34, 14, 9, 2, 0.6);
      for (let k = 0; k < 3; k++) {
        rect(29 + k * 4, 36, 2.4, 2.4, blink === k ? W : B);
        if (blink === k) { line(28.6 + k * 4, 35.4, 31.4 + k * 4, 35.4, B, 1.5); line(28.6 + k * 4, 38.6, 31.4 + k * 4, 38.6, B, 1.5); }
      }
      rect(29, 40, 10, 1, B);
    });
    part(() => { cyl(26, 27, 16, 4, 0.1, 0.85, 1); });
    part(() => {
      const [vx, vy] = R(34, 18);
      rell(34, 17, 13, 12.5, [0.45, 1]);
      rell(34, 18, 10.4, 8.9, B);
      xf();
      ell(vx, vy, 9, 7.6, (x, y) => {
        const d = (x - vx) * 0.55 + (y - vy);
        return d < -4 ? 0.85 : d < 0 ? 0.55 : d < 3.5 ? 0.3 : 0.12;
      });
      xf(a, 34, 34, 0, by);
      rell(30.5, 15, 3, 2, W);
      line(36, 23.5, 41, 20, W, 2.5);
    });
    part(() => { rell(21.5, 17, 2.2, 4, [0.1, 0.7]); rell(46.5, 17, 2.2, 4, [0.1, 0.7]); });
    xf();
    for (const [x, y, o] of [[8, 10, 0], [58, 55, 12], [59, 9, 24], [9, 56, 36]]) {
      const t = (f + o) % 48;
      if (t < 8) sparkle(x, y, t < 4 ? 2 : 1);
      else if (t < 30) glint(x, y, 2);
    }
  }

  // 48コマで一巡するので、描いたコマは使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    if (cache[f]) {
      px32.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(f);
    flush();
    cache[f] = px32.slice();
    return canvas;
  };
})();
return space_suit_mono;
},
function(){
const flight_stick_mono = (() => {
  // 飛行操縦スティック 1bit 12fps 48コマ
  const GRID = 70, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.26 * Math.sin(ph);
    const fb = 3 * Math.sin(ph * 2);
    part(() => {
      ell(34, 57, 27, 6, 0.1);
      cyl(7, 50, 55, 7, 0.04, 0.6);
      ell(34, 50, 27, 8, [0.35, 0.95]);
      ell(34, 49, 19, 5.5, 0.3);
    });
    for (const x of [14, 21]) part(() => { ell(x, 56, 2.6, 2, x < 20 ? [0.1, 0.6] : [0.5, 1]); dot(x - 1, 55, W); });
    part(() => { rect(43, 55, 13, 3, B); rect(45 + ((f >> 2) % 9), 55.4, 2.4, 2.2, W); });
    const dir = Math.atan2(Math.cos(ph * 2) * 0.8, Math.sin(ph));
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      const d = Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir)));
      const c = d < 0.45 ? W : d < 1.2 ? 0.6 : B;
      part(() => ell(34 + Math.cos(a) * 16, 49 + Math.sin(a) * 4.5, 1.8, 1.2, c));
      if (d < 0.45) sparkle(34 + Math.cos(a) * 16, 49 + Math.sin(a) * 4.5, 2);
    }
    part(() => {
      ell(34, 48, 11, 4, [0.05, 0.55]);
      ell(34 + tilt * 8, 45, 8.5, 3.4, [0.05, 0.55]);
      ell(34 + tilt * 15, 42, 6.5, 2.8, [0.05, 0.55]);
    });
    xf(tilt, 34, 49, 0, fb);
    part(() => { cyl(31, 31, 7, 12, 0.1, 0.9, 1); });
    part(() => {
      poly([[27, 34], [42, 34], [40, 26], [43, 19], [44, 11], [38, 7], [29, 8], [25, 13], [27, 22], [28, 28]], (x, y) =>
        x < 29 ? 0.5 : x < 32 ? 0.28 : x < 39 ? 0.12 : 0);
      line(30, 11, 29, 20, W, 2.5); line(30, 24, 31, 31, W, 2);
      for (let y = 22; y <= 30; y += 3) line(34, y + 1, 40, y - 1, 0.6, 1.5);
    });
    part(() => {
      poly([[25, 17], [20, 19], [20, 24], [24, 28], [27, 26], [24, 22], [27, 20]], [0.55, 0.95]);
      line(21, 20, 24, 19, W);
    }, B, 2);
    part(() => { ell(36, 11, 4.6, 3.6, [0.4, 1]); ell(36, 9.5, 2.4, 1.9, B); dot(35, 9, W); });
    part(() => { ell(30, 12, 2.2, 2.2, [0.6, 1]); });
    part(() => { rect(29, 33, 13, 3, W); rect(29, 34.6, 13, 1.4, 0.45); });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return flight_stick_mono;
},
function(){
const morning_kitchen_mono = (() => {
  // 朝日の台所 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    // 動かない背景は一度だけ描いて使い回す
    if (!scene.bg) {
      part(() => {
        rrect(5, 6, 58, 56, 3, (x, y) => {
          if (y > 35 && y < 47) return (y % 4 < 0.8 || (x + 3) % 6 < 0.8) ? 0.4 : 0.92;
          return 0.8;
        });
      });
      part(() => {
        rect(17, 9, 30, 27, 0.35);
        rect(19, 11, 26, 23, (x, y) => (y < 18 ? 0.6 : y < 24 ? 0.78 : y < 28 ? 0.92 : W));
        ell(38, 21, 4.5, 4.5, W);
        ell(38, 21, 3, 3, 0.9);
        ell(24, 31, 8, 5, [0.05, 0.6]);
        ell(40, 33, 7, 4, [0.05, 0.6]);
        rect(31, 11, 2, 23, 0.2); rect(19, 22, 26, 2, 0.2);
        rect(16, 35, 32, 2, W);
      });
      part(() => {
        rect(6, 48, 56, 13, 0.3);
        rect(6, 48, 56, 4, 0.82); rect(6, 48, 56, 1, W); rect(6, 51.6, 56, 0.9, B);
        for (const x of [9, 26, 43]) {
          rect(x, 53, 16, 8, (lx, ly) => (((ly * 2.2 + Math.sin(lx * 0.6)) % 3 < 0.7 ? 0.3 : 0.62)));
          rect(x, 53, 16, 1, W); rect(x + 7, 55, 2, 3, B);
        }
      });
      part(() => { rect(11, 47, 18, 4, 0.2); rect(12, 48, 16, 2, 0.55); });
      part(() => { rect(17, 38, 3, 10, W); rect(17, 38, 9, 3, W); rect(24, 40, 2, 3, 0.6); line(19, 41, 19, 47, 0.45, 2); });
      part(() => { rect(34, 47, 23, 3, B); rect(38, 46, 15, 1, W); });
      scene.bg = main.slice();
    } else main.set(scene.bg);
    for (const s of [-1, 1]) {
      part(() => {
        shape(s < 0 ? 10 : 39, 9, s < 0 ? 26 : 54, 33.5, (x, y) => {
          const k = clamp((y - 9) / 24, 0, 1);
          const sway = 2.5 * k * Math.sin(ph * 2 - k * 2.5 + (s > 0 ? 0.8 : 0));
          const w = 9 - 3 * Math.sin(k * Math.PI);
          const i = x - (s < 0 ? 13.5 : 50.5 - w) - sway;
          if (i < 0 || i > w) return null;
          if (y > 30.5) return W;
          const m = i % 3;
          return m < 1 ? 0.75 : m < 2 ? 0.5 : 0.2;
        });
      });
    }
    part(() => { rect(10, 8, 48, 2, B); });
    part(() => { rect(48, 14, 14, 2, 0.4); });
    const sw = 1.4 * Math.sin(ph);
    line(55, 16, 55 + sw, 24, B, 2);
    part(() => {
      ell(55 + sw, 29, 5.5, 5.5, [0.1, 0.85]);
      rect(50 + sw, 24, 11, 3, 0.65); rect(50 + sw, 24, 11, 1, W);
    }, W, 1);
    const dr = f % 12;
    if (dr < 5) part(() => ell(24.5, 44 + dr, 1, 1.5, W));
    part(() => {
      for (let k = 0; k <= 14; k++) {
        const a = Math.PI + k * Math.PI / 14;
        ell(45 + Math.cos(a) * 7, 38 + Math.sin(a) * 6, 1.1, 1.1, B);
      }
    }, W, 1);
    part(() => {
      seg(39, 42, 33, 36, 2.4, 1.4, 0.3);
      ell(45, 42, 9.5, 6, [0.02, 0.62]);
      rect(37, 45, 17, 2, B);
      ell(41.5, 39.5, 2.2, 1.3, W);
    }, W, 2);
    part(() => { rect(42, 35, 7, 2, B); ell(45, 34, 1.8, 1.4, W); });
    lighten((x, y) => {
      const d = x * 0.75 - y * 0.66;
      return y > 9 && ((d > -20 && d < -12) || (d > -8 && d < -4));
    }, 0.14);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const x = 32 - t * 3 + Math.sin(t * TAU + k) * 2, y = 33 - t * 17;
      part(() => ell(x, y, 0.9 + t * 1.4, 0.9 + t * 1.1, 0.93), B, 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return morning_kitchen_mono;
},
function(){
const updraft_vent_mono = (() => {
  // 上昇気流の吹き出し口 1bit 12fps 48コマ
  const GRID = 68, ZOOM = 1, SX = 0, SY = 0;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 明るさ: B=黒ベタ 0..1=網点 W=白ベタ
  const B = -1, W = 2;
  const OFF = (GRID - 68) >> 1;
  const K = S / GRID * ZOOM;
  const EX = (S - GRID * K) / 2 + SX, EY = (S - GRID * K) / 2 + SY;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) TH[i] = Math.round((BM[(((i / S) | 0) & 7) * 8 + (i % S & 7)] + 0.5) / 64 * 254);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const code = v => (v <= 0 ? 1 : v >= 1 ? 255 : 1 + ((v * 254) | 0));
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const main = new Uint8Array(S * S), top = new Uint8Array(S * S);
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, CL = 3, CR = S - 4;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function clipX(l, r) {
    CL = Math.max(3, Math.round((l + OFF) * K + EX)); CR = Math.min(S - 4, Math.round((r + OFF + 1) * K + EX));
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + OFF + 0.5) * K + EX, Y = (OY + TY + cx * SA + cy * CA + OFF + 0.5) * K + EY;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(CL, Math.floor(a) - 1), xb = Math.min(CR, Math.ceil(e) + 1);
    const ya = Math.max(3, Math.floor(b) - 1), yb = Math.min(S - 4, Math.ceil(f) + 1);
    if (xa > xb || ya > yb) return;
    const ik = 1 / K;
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - EY) * ik - OFF - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - EX) * ik - OFF - 0.5 - OX - TX;
        const v = fn(OX + X * CA + Y * SA, OY - X * SA + Y * CA, x, y);
        if (v !== null) g[y * S + x] = code(v);
      }
    }
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
  }
  // 回転していない図形は横一列ずつまとめて塗る(高速化)
  const flat = () => SA === 0 && CA === 1;
  const lo = (v, off, E) => Math.ceil((v + off + OFF + 0.5) * K + E - 0.5);
  const hi = (v, off, E) => Math.floor((v + off + OFF + 0.5) * K + E - 0.5);
  const at = y => (y + 0.5 - EY) / K - OFF - 0.5 - TY;
  function run(y, l, r, c) {
    const a = Math.max(CL, lo(l, TX, EX)), b = Math.min(CR, hi(r, TX, EX));
    if (a > b) return;
    g.fill(c, y * S + a, y * S + b + 1);
    if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // t: 明るさ / [暗, 明] の斜め陰影 / 模様の式
  function paint(t, x0, y0, x1, y1) {
    if (typeof t === "function") return t;
    if (typeof t === "number") return () => t;
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    return (lx, ly) => t[1] + (t[0] - t[1]) * clamp((lx - x0) / w * 0.75 + (ly - y0) / h * 0.45 - 0.1, 0, 1);
  }
  function ell(cx, cy, rx, ry, t) {
    const ax = rx + 0.25, ay = ry + 0.25, fn = typeof t === "function" ? t : null;
    if (!fn && flat()) {
      const ya = Math.max(3, lo(cy - ay, TY, EY)), yb = Math.min(S - 4, hi(cy + ay, TY, EY));
      const one = typeof t === "number" ? code(t) : 0;
      for (let y = ya; y <= yb; y++) {
        const ny = (at(y) - cy) / ay, h = 1 - ny * ny;
        if (h < 0) continue;
        const hw = ax * Math.sqrt(h);
        if (one) { run(y, cx - hw, cx + hw, one); continue; }
        const a = Math.max(CL, lo(cx - hw, TX, EX)), b = Math.min(CR, hi(cx + hw, TX, EX));
        if (a > b) continue;
        for (let x = a, i = y * S + a; x <= b; x++, i++) {
          const nx = ((x + 0.5 - EX) / K - OFF - 0.5 - TX - cx) / ax, q = h - nx * nx;
          const v = -0.45 * nx - 0.55 * ny + (q > 0 ? 0.7 * Math.sqrt(q) : 0);
          g[i] = code(t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1));
        }
        if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
      return;
    }
    shape(cx - ax, cy - ay, cx + ax, cy + ay, (lx, ly, x, y) => {
      const nx = (lx - cx) / ax, ny = (ly - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (fn) return fn(lx, ly, x, y);
      if (typeof t === "number") return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    });
  }
  function rect(x, y, w, h, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) run(j, x - 0.5, x + w - 0.5, code(t));
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 ? null : p(lx, ly, a, b)));
  }
  function rrect(x, y, w, h, r, t) {
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(y - 0.5, TY, EY)), yb = Math.min(S - 4, hi(y + h - 0.5, TY, EY));
      for (let j = ya; j <= yb; j++) {
        const q = at(j), d = Math.max(y - 0.5 + r - q, q - (y + h - 0.5 - r), 0);
        const cut = d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
        run(j, x - 0.5 + cut, x + w - 0.5 - cut, code(t));
      }
      return;
    }
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5, p = paint(t, x0, y0, x1, y1);
    shape(x0, y0, x1, y1, (lx, ly, a, b) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return null;
      const dx = Math.max(x0 + r - lx, lx - (x1 - r), 0), dy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return dx * dx + dy * dy > r * r ? null : p(lx, ly, a, b);
    });
  }
  // 円柱の陰影
  function cyl(x, y, w, h, lo, hi, r) {
    rrect(x, y, w, h, r || 0, lx => lo + (hi - lo) * clamp(1.15 - Math.abs((lx - x + 0.5) / w - 0.32) * 1.9, 0, 1));
  }
  function poly(pts, t) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    if (typeof t === "number" && flat()) {
      const ya = Math.max(3, lo(b, TY, EY)), yb = Math.min(S - 4, hi(f, TY, EY)), c = code(t), cross = [];
      for (let y = ya; y <= yb; y++) {
        const q = at(y);
        cross.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > q) !== (yj > q)) {
            const v = (xj - xi) * (q - yi) / (yj - yi) + xi;
            let k = cross.push(v) - 1;
            while (k > 0 && cross[k - 1] > v) { cross[k] = cross[k - 1]; k--; }
            cross[k] = v;
          }
        }
        for (let k = 0; k + 1 < cross.length; k += 2) run(y, cross[k], cross[k + 1], c);
      }
      return;
    }
    const p = paint(t, a, b, e, f);
    const xs = new Float64Array(pts.length);
    let n = 0, row = NaN;
    shape(a, b, e, f, (lx, ly, x, y) => {
      if (ly !== row) {
        row = ly; n = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > ly) !== (yj > ly)) xs[n++] = (xj - xi) * (ly - yi) / (yj - yi) + xi;
        }
      }
      let inside = false;
      for (let i = 0; i < n; i++) if (lx < xs[i]) inside = !inside;
      return inside ? p(lx, ly, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const ax = Math.min(x0, x1) - R, ay = Math.min(y0, y1) - R, cx = Math.max(x0, x1) + R, cy = Math.max(y0, y1) + R;
    const p = paint(t, ax, ay, cx, cy);
    shape(ax, ay, cx, cy, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const qx = x0 + u * dx - lx, qy = y0 + u * dy - ly, r = r0 + (r1 - r0) * u + 0.15;
      return qx * qx + qy * qy > r * r ? null : p(lx, ly, x, y);
    });
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, t, w) {
    const r = (w || 2) / (2 * K) - 0.15;
    seg(x0, y0, x1, y1, r, r, t);
  }
  function dot(x, y, t) { rect(x, y, 1, 1, t); }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + r * 0.6) o.push(y * S + x);
    return o;
  });
  // 別の層に描き、下の絵との境目に線(ol)を入れて重ねる
  function part(fn, ol, w) {
    g = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    g = main;
    if (bx1 < 0) return;
    const ds = discs[(w || 2) - 1], c = code(ol === undefined ? B : ol);
    if (w !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < ds.length; k++) { const j = i + ds[k]; if (!top[j] && main[j]) main[j] = c; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  // 光の帯など: ベタ以外の網点を明るくする
  function lighten(test, amount) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3, i = y * S + 3; x < S - 3; x++, i++) {
        const v = main[i];
        if (v > 1 && v < 255 && test((x + 0.5 - EX) / K - OFF - 0.5, (y + 0.5 - EY) / K - OFF - 0.5)) main[i] = Math.min(255, v + amount * 254);
      }
    }
  }
  const DX = x => Math.round((x + OFF + 0.5) * K + EX), DY = y => Math.round((y + OFF + 0.5) * K + EY);
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) px32[y * S + x] = c; }
  // 輪郭の外に置くきらめき
  function sparkle(x, y, r) { post.push([0, clamp(DX(x), 8, S - 9), clamp(DY(y), 8, S - 9), Math.min(6, Math.round(r * 2) + 1)]); }
  // 輪郭の外に置く小さな粒(黒芯・白ふち)
  function glint(x, y, s) { post.push([1, clamp(DX(x), 4, S - 6), clamp(DY(y), 4, S - 6), s || 2]); }
  function drawPost() {
    for (const [kind, X, Y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        mark(X - r - 2, Y, BLACK); mark(X + r + 2, Y, BLACK); mark(X, Y - r - 2, BLACK); mark(X, Y + r + 2, BLACK);
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE);
      } else {
        for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) {
          mark(X + i, Y + j, i < 0 || j < 0 || i === r || j === r ? WHITE : BLACK);
        }
      }
    }
  }
  function flush() {
    const out = discs[1];
    for (let i = 0; i < S * S; i++) px32[i] = main[i] ? (main[i] - 1 > TH[i] ? WHITE : BLACK) : 0;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2, i = y * S + 2; x < S - 2; x++, i++) {
        if (!main[i] || (main[i - 1] && main[i + 1] && main[i - S] && main[i + S])) continue;
        for (let k = 0; k < out.length; k++) { const j = i + out[k]; if (!main[j]) px32[j] = BLACK; }
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    part(() => {
      ell(34, 55, 26, 7, 0.14);
      rect(8, 49, 53, 6, 0.14);
      ell(34, 49, 26, 9, 0.35);
    });
    for (let k = 0; k < 11; k++) {
      const a = k * TAU / 11 + 0.15;
      part(() => ell(34 + Math.cos(a) * 20, 49 + Math.sin(a) * 6.4, 6.2, 3.6, k % 3 === 0 ? [0.4, 1] : [0.18, 0.8]), B, 2);
    }
    part(() => { ell(34, 49, 15, 4.6, 0.1); ell(34, 50, 11, 3, B); });
    for (const [x, y] of [[13, 56], [30, 59], [49, 57]]) part(() => { rect(x, y, 3, 2, 0.6); dot(x + 1, y - 1, W); });
    for (let k = 0; k < 4; k++) {
      const bx = [24, 31, 38, 45][k];
      part(() => {
        const head = 48 - ((f * 2 + k * 13) % 48);
        for (let j = 0; j < 3; j++) {
          const h = head + j * 16 > 48 ? head + j * 16 - 48 : head + j * 16;
          for (let i = 0; i < 10; i += 2) {
            const y0 = clamp(h + i, 8, 49), y1 = clamp(h + i + 2, 8, 49);
            if (y1 <= y0) continue;
            const px = y => bx + Math.sin(y * 0.22 + k * 1.7) * 2.4 + (bx - 34) * (49 - y) / 80;
            const r = i < 3 ? 1.4 : 0.8;
            seg(px(y0), y0, px(y1), y1, r, r, W);
          }
        }
      }, B, 2);
    }
    const items = [[0, 'leaf', 0.45], [0.2, 'feather'], [0.4, 'leaf', 0.75], [0.6, 'leaf', 0.3], [0.8, 'feather']];
    items.forEach(([off, kind, tone], n) => {
      const t = (f / 48 + off) % 1;
      const y = 47 - t * 38;
      const x = 34 + Math.sin(t * TAU * 1.5 + n * 2) * (6 + t * 15);
      const a = t * TAU * 3 + n;
      const c = Math.cos(a), s = Math.sin(a), len = t < 0.08 || t > 0.93 ? 3 : 5.4;
      part(() => {
        if (kind === 'leaf') {
          poly([[x - c * len, y - s * len], [x - s * 3.4, y + c * 3.4], [x + c * len, y + s * len], [x + s * 3.4, y - c * 3.4]], tone);
          poly([[x - c * len, y - s * len], [x - s * 3.4, y + c * 3.4], [x + c * len, y + s * len]], tone + 0.22);
          line(x - c * (len + 1), y - s * (len + 1), x + c * (len - 1), y + s * (len - 1), B, 1.5);
        } else {
          seg(x - c * len * 0.6, y - s * len * 0.6, x + c * len, y + s * len, 2.5, 0.8, W);
          line(x - c * (len + 1), y - s * (len + 1), x + c * len, y + s * len, B, 1.5);
          for (const k of [-0.3, 0.2]) line(x + c * len * k, y + s * len * k, x + c * len * (k + 0.3) - s * 2, y + s * len * (k + 0.3) + c * 2, 0.4, 1.5);
        }
      });
    });
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    xf();
    CL = 3; CR = S - 4;
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return updraft_vent_mono;
}
]);
